"""Reads the ZIN map data and writes data.json: coasts, rivers, relief signs, realms, roads and places as vectors.
Usage: python extract.py <ZIN checkout> [--crop x0,y0,x1,y1]. Coordinates are half the bitmap size (2560 x 1280).
Towns, seas and small lands carry every name the game shows; other names only when the public wiki uses them.
The rest go to names-left-out.txt."""
import sys, os, re, glob, json, math, collections
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.measure import find_contours, approximate_polygon
from relief import spine, to_coast, chain, ridges, wave, resample, letters, GREAT as GREAT_ROWS, THIN
from ranges import RANGES, PASSES, GROUND, FULL, LEAD
Image.MAX_IMAGE_PIXELS = None
HERE = os.path.dirname(os.path.abspath(__file__)); ZIN = sys.argv[1]
ENTRIES = os.path.join(HERE, '../../wiki/entries/zin')
SECRET = ('Deliverer', 'Afrit')
rng = np.random.default_rng(1748)
z = lambda *p: os.path.join(ZIN, *p)
read = lambda p: open(p, encoding='utf-8-sig').read()
pages = ''.join(read(f) for f in glob.glob(os.path.join(ENTRIES, '*.*')))
left = set()
def public(n, shown=False):
    """shown: the game itself writes the name on its map"""
    ok = bool(n) and (shown or n in pages) and not any(s in n for s in SECRET)
    if n and not ok: left.add(n)
    return ok

loc = dict(re.findall(r'^ (\w+):\d* "(.*)"', read(z('localisation/replace/world_l_english.yml')), re.M))
rows = [l.split(';') for l in read(z('map/definition.csv')).splitlines() if l]
NP = max(int(r[0]) for r in rows) + 1
kind = np.zeros(NP, np.uint8); terr = np.zeros(NP, np.uint8)
T = ['plains', 'forest', 'mountain', 'hills', 'desert', 'urban', 'marsh', 'jungle']
lut = np.zeros(1 << 24, np.uint16)
for r in rows:
    i = int(r[0]); lut[(int(r[1]) << 16) | (int(r[2]) << 8) | int(r[3])] = i
    kind[i] = {'land': 1, 'sea': 0, 'lake': 2}.get(r[4], 0)
    terr[i] = T.index(r[6]) if r[6] in T else 0
a = np.asarray(Image.open(z('map/provinces.bmp')))[::2, ::2]
pid = lut[(a[..., 0].astype(np.uint32) << 16) | (a[..., 1].astype(np.uint32) << 8) | a[..., 2]]; del a, lut
H, W = pid.shape
height = np.asarray(Image.open(z('map/heightmap.bmp')))[::2, ::2].astype(np.float32)
trees = np.asarray(Image.open(z('map/trees.bmp')).resize((W, H), Image.NEAREST))
land = kind[pid] == 1
tmap = terr[pid]; tmap[~land] = 255

# states, owners, realms
states, powner, pstate = {}, np.zeros(NP, np.int16), np.zeros(NP, np.int32)
tags = {}
for f in glob.glob(z('history/states/*.txt')):
    t = read(f)
    i = int(re.search(r'\bid\s*=\s*(\d+)', t)[1])
    own = re.search(r'\bowner\s*=\s*(\w+)', t)
    provs = [int(x) for x in re.search(r'\bprovinces\s*=\s*\{([^}]*)\}', t)[1].split()]
    vps = [(int(p), float(v)) for p, v in re.findall(r'victory_points\s*=\s*\{\s*(\d+)\s+([\d.]+)', t)]
    states[i] = dict(owner=own and own[1], provs=provs, vps=vps, marks=re.findall(r'zin_landmark_(\w+)', t))
    pstate[provs] = i
    if own: powner[provs] = tags.setdefault(own[1], len(tags) + 1)
roster = json.loads(read(z('tools/content/data/world/roster.json')))
bytag = {r['tag']: r for r in roster['realms']}
capital = {}
for f in glob.glob(z('history/countries/*.txt')):
    m = re.search(r'\bcapital\s*=\s*(\d+)', read(f))
    if m: capital[os.path.basename(f)[:3]] = int(m[1])
omap = powner[pid]; omap[~land] = 0

noise = lambda s: ndi.gaussian_filter(rng.standard_normal((H // 1, W)).astype(np.float32), s)
def rings(mask, off=(0, 0), tol=.6, sigma=.7, minarea=2.0):
    m = ndi.gaussian_filter(np.pad(mask.astype(np.float32), 3), sigma)
    out = []
    for c in find_contours(m, .5):
        y, x = c[:, 0], c[:, 1]
        area = .5 * float(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1)))
        if abs(area) < minarea: continue
        c = approximate_polygon(c, tol)
        out.append((area, [[round(float(px - 3 + off[0]), 1), round(float(py - 3 + off[1]), 1)] for py, px in c]))
    out.sort(key=lambda r: -abs(r[0]))
    return out
probe = np.zeros((9, 9), bool); probe[2:7, 2:7] = 1
SIGN = np.sign(rings(probe)[0][0])
shape = lambda rs: [[int(np.sign(a) == SIGN), p] for a, p in rs]

print('coast')
coast = shape(rings(land, tol=.5, sigma=.8))
dist = ndi.distance_transform_edt(~land).astype(np.float32)
depth = [[p for _, p in rings(dist < d, tol=1.2, sigma=2, minarea=30)] for d in (4, 9, 16)]; del dist

print('rivers')
rv = np.asarray(Image.open(z('map/rivers.bmp')))
ry, rx = np.nonzero(rv < 254); cells = set(zip(ry.tolist(), rx.tolist()))
sea_full = ~land
rivers, seen = [], set()
N8 = [(0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)]
def near_sea(c):
    y, x = c[0] // 2, c[1] // 2
    return int(sea_full[max(y - 2, 0):y + 3, max(x - 2, 0):x + 3].sum())
for start in sorted(cells):
    if start in seen: continue
    comp, q = [start], [start]; seen.add(start)
    for c in q:
        for dy, dx in N8:
            n = (c[0] + dy, c[1] + dx)
            if n in cells and n not in seen: seen.add(n); q.append(n)
    if len(q) < 14: continue
    mouth = max(q, key=near_sea)
    par, order = {mouth: None}, [mouth]
    for c in order:
        for dy, dx in N8:
            n = (c[0] + dy, c[1] + dx)
            if n in cells and n not in par: par[n] = c; order.append(n)
    up, best = {}, {}
    for c in reversed(order):
        up[c] = up.get(c, 0) + 1
        p = par[c]
        if p:
            up[p] = up.get(p, 0) + up[c]
            if p not in best or up[c] > up[best[p]]: best[p] = c
    heads = [c for c in order if par[c] is None or best.get(par[c]) != c]
    # does the river reach water at all, and where
    my, mx = mouth[0] // 2, mouth[1] // 2
    y0, x0 = max(my - 6, 0), max(mx - 6, 0)
    wy, wx = np.nonzero(sea_full[y0:my + 7, x0:mx + 7])
    near = None
    if len(wy) and near_sea(mouth):
        k = int(np.argmin((wy + y0 - mouth[0] / 2) ** 2 + (wx + x0 - mouth[1] / 2) ** 2))
        near = (float(wx[k] + x0), float(wy[k] + y0))
    for h in heads:
        path = [par[h]] if par[h] else []
        c = h
        while c: path.append(c); c = best.get(c)
        if len(path) < 8: continue
        keep = path[::5] + ([path[-1]] if (len(path) - 1) % 5 else [])
        n = len(keep)
        pts = []
        for i, p in enumerate(keep):
            wid = min(1.5, .22 + math.sqrt(up[p]) * .038)
            wid *= min(1, .06 + (n - 1 - i) / max(1, .7 * (n - 1)))          # thin where it rises
            if par[h] is None and near is None: wid *= min(1, .25 + i / max(1, .3 * n))   # and where it sinks away inland
            pts.append([round(p[1] / 2 + float(rng.normal(0, .3)), 1), round(p[0] / 2 + float(rng.normal(0, .3)), 1), round(wid, 2)])
        if par[h] is None and near: pts.insert(0, [near[0], near[1], pts[0][2]])
        rivers.append(pts)

print('signs')
cold = np.zeros(NP, bool)
for s in states.values():
    r = bytag.get(s['owner'])
    if r and r['region'] == 'cold_lands': cold[s['provs']] = True
coldmap = cold[pid] & land
inner = ndi.binary_erosion(land, iterations=2)
def scatter(mask, step, jit=.38):
    ys, xs = np.mgrid[step // 2:H:step, step // 2:W:step]
    ys = ys + (xs // step % 2) * (step // 2)
    ys = np.clip(ys + rng.normal(0, step * jit / 2, ys.shape), 0, H - 1).astype(int)
    xs = np.clip(xs + rng.normal(0, step * jit / 2, xs.shape), 0, W - 1).astype(int)
    k = mask[ys, xs] & inner[ys, xs]
    return list(zip(xs[k].tolist(), ys[k].tolist()))
blur = lambda m: ndi.gaussian_filter(m.astype(np.float32), 2.5) > .5
signs = []  # kind, x, y, size
mount = blur(tmap == 2)
side = np.zeros(NP, np.uint8)
for s in states.values():
    r = bytag.get(s['owner'])
    if r: side[s['provs']] = {'middle_lands': 1, 'magical_lands': 2}.get(r['region'], 0)
great_wall = to_coast(spine(side[pid] == 1, side[pid] == 2), inner)
# the passes: where the Wall's two named passes lie, and where the greatest roads cross it
def state_at(name):
    return next((np.array([[float(np.mean(np.nonzero(pid == p)[1])), float(np.mean(np.nonzero(pid == p)[0]))] for p in s['provs'][:3]]).mean(0)
                 for i, s in states.items() if loc.get(f'STATE_{i}') == name), None)
passes = []
for name, shown in PASSES:
    at = state_at(name)
    if at is None: continue
    passes.append((shown, at))
# each notch lies where the Wall's name has a space, the one nearest its land: two passes, never one hole
lets = letters(resample(great_wall, 6, 30), 'GREAT WALL OF AENOR', 14, fill=.7, lo=.03, hi=.97)
spaces = [((np.array(lets[i][1:3]) + lets[i + 1][1:3]) / 2) for i in (4, 8, 10)]
for i, (shown, at) in enumerate(sorted(passes, key=lambda p: p[1][1])):
    k = min(range(len(spaces)), key=lambda k: abs(spaces[k][1] - at[1]))
    s = spaces.pop(k)
    cross = great_wall[np.argmin(((great_wall - s) ** 2).sum(1))]
    passes[[n for n, _ in passes].index(shown)] = (shown, [int(cross[0]), int(cross[1])])
passes_at = [p for _, p in passes]
def dist_to(line):
    q = resample(line, 4, 8)
    return lambda x, y: float((((q - (x, y)) ** 2).sum(1)).min()) ** .5
taken = [(dist_to(great_wall), 46)]
peaks_, ranges, cores = [], [], np.zeros((H, W), bool)
for name, rank, base, line in RANGES:
    r = np.random.default_rng(int(line[0][0]) * 31 + int(line[0][1]))
    q = wave(line, r, base * .45)
    rows = GREAT_ROWS if rank == 'great' else THIN
    peaks_ += chain(q, r, inner, base=base, rows=rows, taper=.6, kind='h' if rank == 'hills' else None)
    taken.append((dist_to(q), base * (2.0 if rank == 'great' else 1.5)))
    if name and public(name, name in FULL): ranges.append(dict(name=name, rank=rank, base=base, line=resample(q, 6, 40).round(1).tolist()))
free = lambda x, y: all(d(x, y) > w for d, w in taken)
peaks_ += [s for s in ridges(mount, inner, rng) if free(s[1], s[2])]
wall_signs = chain(great_wall, np.random.default_rng(1748), inner, base=23, rows=GREAT_ROWS, taper=1.0, gaps=passes_at)
peaks_ += wall_signs
for x, y in scatter(blur(tmap == 3) & ~mount, 26): signs.append(['h', x, y, round(4 + float(rng.random()) * 1.5, 1)])
woods = blur((tmap == 1) | (tmap == 7) | ((trees > 0) & (trees < 16) & land)) & ~mount
east = np.zeros(NP, bool)
for s in states.values():
    r = bytag.get(s['owner'])
    if r and r['region'] in ('magical_lands', 'east_lands'): east[s['provs']] = True
jungle = land & ((tmap == 7) | (trees >= 28))
groves = []
for tree, m in (('p', woods & coldmap), ('j', woods & jungle & ~coldmap), ('t', woods & ~jungle & ~coldmap)):
    m = ndi.binary_closing(m, iterations=2) & land
    groves.append([tree, shape(rings(m, tol=.8, sigma=1.4, minarea=45))])
    for x, y in scatter(ndi.binary_erosion(m, iterations=2), 6, .55): signs.append([tree, x, y, round(3 + float(rng.random()) * .9, 1)])
mist = [[x, y, int(rng.integers(30, 75))] for x, y in scatter(woods & east[pid], 90, .8)]
for x, y in scatter(blur(tmap == 4) & ~mount, 6): signs.append(['d', x, y, round(2 + float(rng.random()) * 2, 1)])
for x, y in scatter(blur(tmap == 6), 7): signs.append(['s', x, y, 3])
for x, y in scatter(coldmap & ~mount & ~woods, 13): signs.append(['i', x, y, round(3 + float(rng.random()) * 2, 1)])
for x, y in scatter((tmap == 0) & ~woods & ~mount & ~coldmap, 11, .7):
    if rng.random() < .55: signs.append(['g', x, y, round(2 + float(rng.random()), 1)])
# nothing else stands in the mountains
cover = Image.new('L', (W, H), 0); cd = ImageDraw.Draw(cover)
for _, x, y, h in peaks_: cd.polygon([(x - h * .7, y), (x, y - h), (x + h * .8, y)], fill=1)
cover = ndi.binary_dilation(np.asarray(cover) > 0, iterations=3)
signs = [s for s in signs if not cover[int(min(s[2], H - 1)), int(min(s[1], W - 1))]] + peaks_
wash = {k: [p for a, p in rings(m & land, tol=1.5, sigma=3, minarea=40) if np.sign(a) == SIGN]
        for k, m in dict(cold=coldmap, desert=tmap == 4, wood=woods).items()}

print('realms')
def centre(mask, off):
    """the point furthest inside a shape, and the slant of its long axis"""
    m = np.pad(mask, 1); d = ndi.distance_transform_edt(m)
    ys, xs = np.nonzero(m); my, mx = ys.mean(), xs.mean()
    score = d - .12 * np.hypot(ys.max() * 0 + np.arange(m.shape[0])[:, None] - my, np.arange(m.shape[1])[None, :] - mx)
    y, x = np.unravel_index(np.argmax(np.where(m, score, -1e9)), m.shape)
    cov = np.cov(np.stack([xs - mx, ys - my])) if len(xs) > 2 else np.eye(2)
    ang = .5 * math.atan2(2 * cov[0, 1], cov[0, 0] - cov[1, 1])
    span = float(((xs - mx) * math.cos(ang) + (ys - my) * math.sin(ang)).std() * 3.2) if len(xs) > 2 else 4
    return [int(x + off[0] - 1), int(y + off[1] - 1), round(max(-.6, min(.6, ang)), 2), round(span), int(len(xs))]
def boxed(m, pad=4):
    ys, xs = np.nonzero(m)
    if not len(ys): return None
    y0, x0 = max(ys.min() - pad, 0), max(xs.min() - pad, 0)
    return m[y0:ys.max() + pad, x0:xs.max() + pad], (int(x0), int(y0))
realms = []
boxes = ndi.find_objects(omap, max_label=len(tags))
inv = {v: k for k, v in tags.items()}
adj = collections.defaultdict(set)
for a_, b_ in ((omap[:, :-3], omap[:, 3:]), (omap[:-3], omap[3:])):
    k = (a_ != b_) & (a_ > 0) & (b_ > 0)
    for u, v in set(zip(a_[k].tolist(), b_[k].tolist())): adj[u].add(v); adj[v].add(u)
col = {}
for i in sorted(range(1, len(tags) + 1), key=lambda i: -len(adj[i])):
    used = {col.get(j) for j in adj[i]}
    col[i] = next(c for c in range(20) if c not in used) % 7
for i, sl in enumerate(boxes, 1):
    r = bytag.get(inv[i])
    if not sl or not r: continue
    y0, x0 = sl[0].start, sl[1].start
    m = omap[sl] == i
    big = ndi.label(m)[0]; main = big == np.bincount(big.ravel())[1:].argmax() + 1
    realms.append(dict(key=r['key'], name=r['name'] if public(r['name']) else None, region=r['region'], people=r['people'],
                       c=col[i], at=centre(main, (x0, y0)), rings=shape(rings(m, (x0, y0), tol=.8, sigma=1))))
regions = []
for key, name in roster['regions'].items():
    ids = [tags[r['tag']] for r in roster['realms'] if r['region'] == key and r['tag'] in tags]
    b = boxed(np.isin(omap, ids))
    if not b or not public(name): continue
    lab = ndi.label(b[0])[0]; big = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    regions.append(dict(name=name, at=centre(big, b[1])))

print('seas')
lakes, seas = [], []
sr = {}
for f in glob.glob(z('map/strategicregions/*.txt')):
    t = read(f)
    i = re.search(r'\bid\s*=\s*(\d+)', t)[1]
    n = loc.get('STRATEGICREGION_' + i)
    sr.setdefault(n, []).extend(int(x) for x in re.search(r'provinces\s*=\s*\{([^}]*)\}', t)[1].split())
for n, provs in sr.items():
    sea = [p for p in provs if p < NP and kind[p] != 1]
    if not sea or not n or not public(n, True): continue
    flag = np.zeros(NP, bool); flag[sea] = True
    b = boxed(flag[pid])
    if b: seas.append(dict(name=n, at=centre(b[0], b[1])))
if public('Great Lake'):
    lab, n = ndi.label(kind[pid] == 2)
    m = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    b = boxed(m); seas.append(dict(name='Great Lake', at=centre(b[0], b[1])))

print('places and roads')
def where(p):
    sl = ndi.find_objects((pid == p).astype(np.uint8))
    if not sl: return None
    ys, xs = np.nonzero(pid[sl[0]] == p)
    k = np.argmin((ys - ys.mean()) ** 2 + (xs - xs.mean()) ** 2)
    return [int(xs[k] + sl[0][1].start), int(ys[k] + sl[0][0].start)]
# mean point of every province, used by places and roads
idx = np.arange(NP)
cy, cx = (np.array(ndi.mean(g, pid, idx), np.float32) for g in np.mgrid[0:H, 0:W].astype(np.float32))
cx, cy = np.nan_to_num(cx), np.nan_to_num(cy)
pt = lambda p: [int(round(float(cx[p]))), int(round(float(cy[p])))]
places, have = [], set()
for i, s in states.items():
    owner = bytag.get(s['owner'])
    cap = owner and capital.get(s['owner']) == i
    top = max(s['vps'], key=lambda v: v[1], default=None)
    for p, v in s['vps']:
        n = loc.get(f'VICTORY_POINTS_{p}')
        if not n or n in have or not public(n, True): continue
        have.add(n)
        places.append(dict(name=n, at=pt(p), v=v, cap=bool(cap and (p, v) == top), realm=owner and owner['key'],
                           **({} if n in pages else {'game': True})))
    sn = loc.get(f'STATE_{i}')
    if sn and sn not in have and s['provs'] and public(sn, True):
        have.add(sn)
        xy = np.array([pt(p) for p in s['provs']]).mean(0)
        places.append(dict(name=sn, at=[int(xy[0]), int(xy[1])], v=0, land=True, realm=owner and owner['key'],
                           **({} if sn in pages else {'game': True})))
    for m in s['marks']:
        if m == 'castle_yeldenne' and public('Castle of Yeldenne'): places.append(dict(name='Castle of Yeldenne', at=pt(s['provs'][0]), v=25, mark='castle', realm=owner and owner['key']))
# places which the mod map does not name, set by hand from what the wiki says of them
def add(name, at, v):
    if public(name) and name not in have: have.add(name); places.append(dict(name=name, at=[int(at[0]), int(at[1])], v=v, realm=None))
byname = {p['name']: p['at'] for p in places}
if 'Delbiz Grasslands' not in have: add('Delbiz Grasslands', (2105, 736), 0); places[-1]['land'] = True      # the wiki's name of Fosoco's land
add('Golden Court', (byname['Parim'][0] + 6, byname['Parim'][1] + 5), 25)          # the palace district of Parim
yav = next((i for i, k in inv.items() if bytag.get(k, {}).get('name') == 'Yavieth'), None)
if yav:                                                                              # the highest ground of Yavieth
    my, mx = np.unravel_index(np.argmax(np.where(omap == yav, height, -1)), height.shape)
    add('Dragon Mountain', (mx, my), 25)
    signs = [s for s in signs if not (abs(s[1] - mx) < 16 and abs(s[2] - my) < 12)] + [['M', int(mx), int(my) + 4, 26.0]]

roads = []
for l in read(z('map/railways.txt')).splitlines():
    n = [int(x) for x in l.split()]
    if len(n) < 4: continue
    pts = [pt(p) for p in n[2:]]
    roads.append([n[0], [[x + int(rng.integers(-1, 2)), y + int(rng.integers(-1, 2))] for x, y in pts]])
for shown, at in passes:          # a pass the wiki names, marked in its gap
    if shown.lower() in pages.lower():
        places.append(dict(name=shown, at=at, v=9, realm=None, mark='pass'))
        roads.append([5, [[at[0] - 34, at[1] + 3], [at[0], at[1]], [at[0] + 34, at[1] - 2]]])
    else: left.add(shown)
wall = dict(name='Great Wall of Aenor', rank='wall', base=15, line=resample(great_wall, 6, 30).round(1).tolist()) if public('Great Wall of Aenor') else None
ground = [dict(name=n, kind=k, line=l, **({'lead': LEAD[n]} if n in LEAD else {})) for n, k, l in GROUND if public(n)]
# the two ends of the Wall fall to the sea in cliffs
cliffs = []
for end in (great_wall[0], great_wall[-1]):
    for area, ring in coast:
        for x, y in ring:
            if (x - end[0]) ** 2 + (y - end[1]) ** 2 < 26 ** 2: cliffs.append([x, y])
signs.sort(key=lambda s: s[2])

json.dump(dict(w=W, h=H, coast=coast, depth=depth, rivers=rivers, signs=signs, wash=wash, realms=realms,
               regions=regions, seas=seas, places=places, roads=roads, wall=wall, passes=passes, ranges=ranges, ground=ground, cliffs=cliffs,
               groves=groves, mist=mist, provinces=[pt(p) for p in range(NP)]),
          open(os.path.join(HERE, 'data.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False, default=float)
open(os.path.join(HERE, '../../../../../zin-atlas-names-left-out.txt'), 'w', encoding='utf-8').write('\n'.join(sorted(left)))
print('signs', len(signs), 'realms', len(realms), 'places', len(places), 'ranges', [r['name'] for r in ranges], 'passes', passes, 'left', len(left))
