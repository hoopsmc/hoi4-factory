"""Lays out every name and sign and links names to the public wiki: data.json + wiki entries -> map.json.
Two layouts from one rule set: the four zoom levels of the atlas and the still poster. A name keeps its screen size
at every zoom, so one that is free at the level it first appears stays free further in. Names never touch each
other, and realm, place and water names never lie on a border or a coast while there is room for them elsewhere."""
import os, re, json, glob, math, collections
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
from relief import letters
D = json.load(open(os.path.join(HERE, 'data.json'), encoding='utf-8'))
entries = {}
for f in glob.glob(os.path.join(HERE, '../../wiki/entries/zin/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    for e in d if isinstance(d, list) else []:
        if 'slug' in e: entries[e['slug']] = e
titles = {}
for s, e in entries.items():
    for n in [e['title'], *e.get('aliases', [])]:
        for k in (n, n.replace('The ', ''), n.split(',')[0], n.split(' and ')[0]): titles.setdefault(k.lower(), s)
FONT = {n: os.path.join(HERE, 'fonts', n + '.ttf') for n in ('name', 'text')}
cache = {}
def width(font, size, text, track):
    f = cache.get((font, size)) or cache.setdefault((font, size), ImageFont.truetype(FONT[font], int(size)))
    return f.getlength(text) + track * size * max(len(text) - 1, 0)
# kind: font, size, tracking, capitals
STYLE = dict(land=('name', 19, .8, 1), sea=('text', 17, .22, 0), wall=('name', 19, .5, 1), realm=('name', 13, .16, 1),
             seat=('name', 21, .03, 0), great=('name', 18, .24, 1), capital=('name', 14, .02, 0), city=('text', 13, 0, 0), town=('text', 12, 0, 0), area=('text', 12, .08, 0), famous=('name', 14, .04, 0))
FAMOUS = ['Parim', 'Golden Court', "Volgan's Vez", 'Bloody Forest', 'Tornado Isles', 'Gala', 'Selen', 'Great Lake', 'Castle of Yeldenne', 'Dragon Mountain', 'Dardan']

class Grid:
    """things by the cells they cover, so that a test only looks at its neighbours"""
    def __init__(s, c): s.c, s.g = c, collections.defaultdict(list)
    def cells(s, b):
        for i in range(int(b[0] // s.c), int(b[2] // s.c) + 1):
            for j in range(int(b[1] // s.c), int(b[3] // s.c) + 1): yield i, j
    def add(s, b):
        for c in s.cells(b): s.g[c].append(b)
    def hit(s, b, pad):
        return any(b[0] < o[2] + pad and b[2] > o[0] - pad and b[1] < o[3] + pad and b[3] > o[1] - pad
                   for c in s.cells((b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad)) for o in s.g.get(c, ()))

lines = Grid(6)          # every border and coast as points one map unit apart
for ring in [p for _, p in D['coast']] + [p for r in D['realms'] for _, p in r['rings']]:
    for (ax, ay), (bx, by) in zip(ring, ring[1:] + ring[:1]):
        for i in range(max(1, int(math.hypot(bx - ax, by - ay)))):
            t = i / max(1, int(math.hypot(bx - ax, by - ay)))
            x, y = ax + (bx - ax) * t, ay + (by - ay) * t
            lines.add((x, y, x, y))
crag = Image.new('L', (D['w'], D['h']), 0); _c = ImageDraw.Draw(crag)
for kind, x, y, h in D['signs']:           # no name lies on a mountain
    if kind in 'Mm': _c.polygon([(x - h * .65, y), (x, y - h), (x + h * .75, y)], fill=1)
crag = np.asarray(crag).astype(np.int32).cumsum(0).cumsum(1)
def on_crag(bs, k, most=.04):
    H, W = crag.shape
    for b in bs:
        x0, x1 = (int(min(max(v / k, 0), W - 1)) for v in (b[0], b[2]))
        y0, y1 = (int(min(max(v / k, 0), H - 1)) for v in (b[1], b[3]))
        n = crag[y1, x1] - crag[y0, x1] - crag[y1, x0] + crag[y0, x0]
        if n > most * max((x1 - x0) * (y1 - y0), 1): return True
    return False
def raster(rings):
    im = Image.new('L', (D['w'], D['h']), 0); d = ImageDraw.Draw(im)
    for e, p in rings: d.polygon([tuple(q) for q in p], fill=1 if e else 0)
    return np.asarray(im)
LAND = raster(D['coast'])
def clear_ground(bs, k, own):
    """is the whole word on its own land, or the whole word on open water"""
    H, W = LAND.shape
    mine = sea = True
    for b in bs:
        x0, x1 = (int(min(max(v / k, 0), W - 1)) for v in (b[0], b[2]))
        y0, y1 = (int(min(max(v / k, 0), H - 1)) for v in (b[1], b[3]))
        land = LAND[y0:y1 + 1, x0:x1 + 1]
        mine = mine and (own[y0:y1 + 1, x0:x1 + 1] & land).mean() >= .88
        sea = sea and land.mean() <= .04
    return mine or sea
def on_line(bs, k, cut):
    """does a box (screen pixels at k) cover a border; cut shrinks the box to the letters themselves"""
    for b in bs:
        w, h = b[2] - b[0], b[3] - b[1]
        q = ((b[0] + w * cut) / k, (b[1] + h * cut) / k, (b[2] - w * cut) / k, (b[3] - h * cut) / k)
        for c in lines.cells(q):
            for p in lines.g.get(c, ()):
                if q[0] <= p[0] <= q[2] and q[1] <= p[1] <= q[3]: return True
    return False

def inside(rings, centre, step):
    """points well inside a shape, the roomiest and most central first"""
    pts = [q for _, p in rings for q in p]
    if not pts: return []
    x0, y0 = int(min(p[0] for p in pts)) - 2, int(min(p[1] for p in pts)) - 2
    w, h = int(max(p[0] for p in pts)) - x0 + 4, int(max(p[1] for p in pts)) - y0 + 4
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    for e, p in rings: d.polygon([(x - x0, y - y0) for x, y in p], fill=1 if e else 0)
    dist = ndi.distance_transform_edt(np.asarray(im))
    ys, xs = np.mgrid[0:h:step, 0:w:step]; ys, xs = ys.ravel(), xs.ravel()
    ok = dist[ys, xs] > 2; ys, xs = ys[ok], xs[ok]
    far = np.hypot(xs + x0 - centre[0], ys + y0 - centre[1])
    score = np.minimum(dist[ys, xs], 14) * 3 - far * .25
    return [(int(xs[i] + x0), int(ys[i] + y0)) for i in np.argsort(-score)]

realm_by = {r['key']: r for r in D['realms']}
realm_rings = {r['key']: r['rings'] for r in D['realms']}
region_rings = {}
for r in D['realms']: region_rings.setdefault(r['region'], []).extend(r['rings'])

SLUGS = {'Dardan': 'lore-field-of-dardan'}
def card(name, sentence='', slug=None):
    slug = slug or SLUGS.get(name) or titles.get(name.lower())
    e = entries.get(slug)
    if not e: return dict(s=sentence) if sentence else {}
    c = dict(u='/wiki/zin/' + slug, s=sentence or e['summary'])
    if e.get('image'): c['i'] = e['image']
    return c

def lay(K, grow=1.0, poster=False, wide=False):
    """K: screen pixels per map unit at each level; grow: factor on every type size"""
    N = len(K); top = N - 1
    taken = [Grid(64) for _ in K]
    things = [Grid(64) for _ in K]      # names written along a range, wood or water
    labels = []
    lv_of = lambda v: 0 if poster else v
    def free(lv, bs, pad): return not any(taken[lv].hit(b, pad) for b in bs)
    def take(lv, bs_at):
        for up in range(lv, N):
            for b in bs_at(K[up]): taken[up].add(b)
    def style(kind):
        font, size, track, caps = STYLE[kind]
        return font, round(size * grow), track, caps
    def area(kind, name, spots, angles, first, last, extra, strict=True, pad=3, own=None, size_at=1.0):
        font, size, track, caps = style(kind)
        if wide and kind == 'land': track = .25
        size = round(size * size_at)
        text = name.upper() if caps else name
        bend = .05 if kind == 'sea' else .03
        w = width(font, size, text, track)
        n = max(2, int(w / (size * .7)))
        def boxes(x, y, a, k):
            out = []
            for i in range(n):
                t = -w / 2 + (i + .5) * w / n; u = t / (w / 2); lift = -bend * w * (1 - u * u)
                cx, cy = x * k + math.cos(a) * t - math.sin(a) * lift, y * k + math.sin(a) * t + math.cos(a) * lift
                r = max(w / n / 2, size * .42)
                out.append((cx - r, cy - size * .45, cx + r, cy + size * .45))
            return out
        for lv in range(first, last + 1):
            for x, y in spots:
                for a in angles:
                    bs = boxes(x, y, a, K[lv])
                    if free(lv, bs, pad) and (pad == 0 or not on_crag(bs, K[lv], .005 if kind == 'land' else .04)) and (own is None or clear_ground(bs, K[lv], own)) and not (strict and on_line(bs, K[lv], .12)):
                        take(lv, lambda k: boxes(x, y, a, k))
                        labels.append(dict(t=text, n=name, k=kind, x=x, y=y, a=round(a, 2), bend=bend, z=lv, m=last, **extra, **(dict(f=size_at) if size_at != 1 else {})))
                        return True
        return False
    def point(kind, name, x, y, first, sign, extra, cross=True):
        font, size, track, caps = style(kind)
        r = dict(seat=6, capital=5, city=3.5, town=2.5, famous=4.5, area=0)[kind] * grow
        w, h = width(font, size, name, track), size
        for lv in range(first, N):
            k = K[lv]; X, Y = x * k, y * k
            spots = [(r + 3, -h * .62), (-r - 3 - w, -h * .62), (-w / 2, -r - h - 2), (-w / 2, r + 1),
                     (r, -r - h), (r, r - 2), (-r - w, -r - h), (-r - w, r - 2)] if sign else \
                    [(-w / 2, -h / 2), (-w / 2, -h * 1.9), (-w / 2, h * .9), (-w * .9, -h / 2), (-w * .1, -h / 2)]
            for strict in (True, False):
                if not strict and (lv < top or not cross): break
                for ox, oy in spots:
                    b = (X + ox, Y + oy + h * .08, X + ox + w, Y + oy + h * 1.08)
                    if free(lv, [b], 2) and not on_crag([b], k) and not (strict and on_line([b], k, .1)):
                        take(lv, lambda kk: [(x * kk + ox, y * kk + oy + h * .08, x * kk + ox + w, y * kk + oy + h * 1.08)])
                        labels.append(dict(t=name, n=name, k=kind, x=x, y=y, z=lv, m=top, dx=round(ox, 1), dy=round(oy, 1), sign=sign, **extra))
                        return True
        return False
    pretty = lambda n: n.lower().replace(' ', '_')
    places = sorted(D['places'], key=lambda p: (p['name'] in FAMOUS, p.get('cap', False), p['v']), reverse=True)
    def first_of(p):
        n = p['name']
        if n == 'Parim': return 0
        if n == 'Golden Court': return lv_of(2)
        if n in FAMOUS: return lv_of(0 if n == 'Gala' else 1)
        if p.get('mark') == 'pass': return lv_of(1)
        if p.get('cap'): return lv_of(1 if p['v'] >= 20 else 2)
        return lv_of(1 if p['v'] >= 30 else 2 if p['v'] >= 8 else 3)
    # the marks of the greater places are reserved first, so that no name is set on top of one
    for p in places:
        if not wide and not p.get('land') and not p.get('game') and (p.get('cap') or p['name'] in FAMOUS):
            x, y = p['at']; r = 4 * grow
            take(first_of(p), lambda k: [(x * k - r, y * k - r, x * k + r, y * k + r)])
    for p in places:                     # a pass is named level with its notch, clear of the range
        if p.get('mark') != 'pass': continue
        _, size, track, _ = style('city')
        lv, x, y = lv_of(1), p['at'][0] + 34, p['at'][1]
        w = width('text', size, p['name'], track)
        take(lv, lambda k: [(x * k, y * k - size * .6, x * k + w, y * k + size * .6)])
        labels.append(dict(t=p['name'], n=p['name'], k='city', x=x, y=y, z=lv, m=top, dx=0, dy=round(-size * .62, 1), sign=False, **card(p['name'], 'A pass through the Great Wall of Aenor.')))
    # names which run on the thing itself are set first, so that every other name keeps clear of them
    def on_thing(name, line, size, ink=None, kind='wall', slug=None):
        length = sum(math.dist(a, b) for a, b in zip(line, line[1:]))
        z = 0
        # a name is never longer than the thing: it grows smaller, then waits for a closer level or is left out
        fit = length * .92 / (width('name', 100, name.upper(), .06) / 100)
        if fit < size:
            if (wide or poster) and fit * K[0] < (11 if ink else 9.5): return
            size = round(fit, 1)
            z = next((i for i in range(N) if size * K[i] >= 9.5), top)
        def set_at(off):
            moved = [(x, y + off * size) for x, y in line]
            lets = letters(moved, name.upper(), size, fill=.62 if len(name) < 14 else .7, lo=.03, hi=.97)
            return lets, lambda k: [((x - size * .45) * k, (y - size * .45) * k, (x + size * .45) * k, (y + size * .45) * k) for c, x, y, _ in lets]
        lets, boxes = set_at(0)
        if kind == 'wall' and slug != 'lore-great-wall':      # two things' names never run into each other
            # beside its own line first, then from a closer level
            found = next(((lv, o) for lv in range(z, N) for o in (0, 1.3, -1.3, 2.6, -2.6)
                          if not any(things[lv].hit(b, 0) for b in set_at(o)[1](K[lv]))), None)
            if not found: print('name without room:', name, 'wide' if wide else 'poster' if poster else 'atlas'); return
            z = found[0]; lets, boxes = set_at(found[1])
        take(z, boxes)
        for lv in range(z, N):
            for b in boxes(K[lv]): things[lv].add(b)
        mid = lets[len(lets) // 2]
        labels.append(dict(t=name.upper(), n=name, k=kind, x=mid[1], y=mid[2], z=z, m=top, on=lets, size=size,
                           **({'ink': ink} if ink else {}), **card(name, 'A part of the world of Aoaz.', slug)))
    for r in ([D['wall']] if D['wall'] else []) + D['ranges']:
        big = r['rank'] in ('great', 'wall')
        if wide: size = 24 if r['rank'] == 'wall' else 25 if big else 17
        elif poster: size = 17 if big else 11
        else: size = 14 if big else 10
        if wide and r['rank'] in ('hills',): continue
        if wide and not big and r['name'] in ('Boldor Mountains', 'Drak Mountains', 'Herrodon Mountains', 'Dusty Mountains', 'Neridor Mountains'): continue
        line = r['line']
        on_thing(r['name'], line, size, slug='lore-great-wall' if r['rank'] == 'wall' else None)
    for g in D['ground']:
        on_thing(g['name'], g['line'], 22 if wide else 13 if poster else 11,
                 ink=dict(wood=(34, 58, 26), water=(44, 74, 92), fen=(44, 74, 92)).get(g['kind'], (112, 66, 24)))
    for reg in D['regions']:
        spots = inside(region_rings.get(pretty(reg['name']), []), reg['at'], 14) if pretty(reg['name']) in region_rings else []
        if wide:                          # more places to try, all within the land or close beside it
            x, y = reg['at'][:2]
            spots = spots[:400] + sorted(((x + dx, y + dy) for dx in range(-150, 151, 25) for dy in range(-120, 121, 20)), key=lambda q: math.dist(q, (x, y)))
        own = raster(region_rings.get(pretty(reg['name']), []))
        x, y = reg['at'][:2]
        ys, xs = np.nonzero(own[::8, ::8])
        near = [(x + dx, y + dy) for dx in range(-260, 261, 20) for dy in range(-200, 201, 16)]
        if len(xs): near.sort(key=lambda q: float(np.hypot(xs * 8 - q[0], ys * 8 - q[1]).min()) + math.dist(q, (x, y)) * .15)
        for size_at in (1.0, .85, .72):
            if area('land', reg['name'], spots[:500] + near, [0, reg['at'][2] / 2, -.3, .3, reg['at'][2], -.6, .6], 0, 0 if poster else 1,
                    card(reg['name'], 'One of the lands of Aoaz.'), strict=False, pad=6 if wide else 12, own=own, size_at=size_at): break
        else: print('land without room:', reg['name'], 'wide' if wide else 'poster' if poster else 'atlas')
    for s in sorted(D['seas'], key=lambda s: -s['at'][4]):
        x, y, a = s['at'][:3]
        if wide and not (s['at'][4] > 30000 or s['name'] == 'Great Lake'): continue
        spots = [(x + dx, y + dy) for dy in (0, -14, 14, -30, 30) for dx in (0, -30, 30, -60, 60)]
        first = lv_of(0 if s['at'][4] > 9000 or s['name'] == 'Great Lake' else 1)
        if not area('sea', s['name'], spots, [a, 0, a / 2], first, top, card(s['name'], 'A water of Aoaz.')):
            area('sea', s['name'], spots, [a, 0, a / 2], first, top, card(s['name'], 'A water of Aoaz.'), strict=False)
    if wide:
        for l in labels: l['solid'] = 1
        for p in places:
            if p['name'] == 'Parim': point('seat', 'Parim', *p['at'], 0, True, card('Parim'))
        return labels, []
    seen = {l['n'] for l in labels}
    def place(p, first):
        if p['name'] in seen: return
        x, y = p['at']; rl = realm_by.get(p.get('realm')); of = rl and rl['name']
        if p.get('land'):
            kind, sign, s = 'area', False, 'A land' + (f' of {of}.' if of else ' of Aoaz.')
        else:
            kind = 'city' if p.get('mark') == 'pass' else 'seat' if p['name'] == 'Parim' else 'capital' if p.get('cap') else 'famous' if p['name'] in FAMOUS else 'city' if p['v'] >= 8 else 'town'
            sign, s = True, (f'The capital of {of}.' if p.get('cap') and of else f'A {"city" if p["v"] >= 8 else "town"}' + (f' in {of}.' if of else ' of Aoaz.'))
        if point(kind, p['name'], x, y, first, sign, card(p['name'], '' if p['name'].lower() in titles else s),
                 cross=not poster or kind in ('seat', 'capital', 'famous')): seen.add(p['name'])
    for p in places:
        if p['name'] in FAMOUS: place(p, first_of(p))
    left = []
    for r in sorted(D['realms'], key=lambda r: -r['at'][4]):
        if not r['name']: continue
        slug = 'realm-' + r['key'].replace('_', '-')
        kind = 'great' if r['at'][4] > 14000 else 'realm'
        font, size, track, _ = style(kind)
        w = width(font, size, r['name'].upper(), track)
        first = lv_of(next((i for i in (1, 2, 3) if i < N and w < r['at'][3] * K[i] * 1.2), 3))
        spots = inside(r['rings'], r['at'], 3)[:60] or [r['at'][:2]]
        angles = [r['at'][2], 0, r['at'][2] / 2, -.45, .45]
        c = card(r['name'], slug=slug if slug in entries else None)
        if not area(kind, r['name'], spots, angles, first, top, c):
            # a narrow land: its name may then lie over its own border, but still over no other name
            if area(kind, r['name'], spots[:20], angles, top, top, c, strict=False, pad=2): continue
            # every realm is named somewhere: in smaller letters, anywhere on its land
            wider = inside(r['rings'], r['at'], 2)[:400] or [r['at'][:2]]
            if not any(area('realm', r['name'], wider, angles + [-1.1, 1.1, 1.57], top, top, c, strict=False, pad=0, size_at=q)
                       for q in (.85, .7)): left.append(r['name'])
    for p in places:
        if p.get('cap'): place(p, first_of(p))
    for p in places: place(p, first_of(p))
    return labels, left

K = [1.0, 2.0, 4.0, 8.0]   # screen pixels per map unit at the four levels of the atlas
POSTER_K, POSTER_GROW = 3.2, 1.3
if __name__ == '__main__':
    labels, left = lay(K)
    poster, pleft = lay([POSTER_K], POSTER_GROW, True)
    def realm_card(r):
        slug = 'realm-' + r['key'].replace('_', '-')
        return card(r['name'], f'A realm of the {r["region"].replace("_", " ").title()}.', slug if slug in entries else None) if r['name'] else {}
    realms = [dict(n=r['name'], c=r['c'], p=r['people'], g=r['region'], key=r['key'], rings=r['rings'], **realm_card(r)) for r in D['realms']]
    wide, _ = lay([2000 / D['w']], 1.3, True, True)
    cuts = [[round(v) for pt in ((x - h * .72, y), (x - h * .34, y - h * .55), (x, y - h), (x + h * .36, y - h * .6), (x + h * .76, y)) for v in pt]
            for kind, x, y, h in D['signs'] if kind in 'Mm']
    M = dict(w=D['w'], h=D['h'], wide=wide, peaks=cuts, labels=labels, poster=poster, style=STYLE, k=K, grow=POSTER_GROW, realms=realms, roads=D['roads'])
    json.dump(M, open(os.path.join(HERE, 'map.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    for name, ls, lf in (('atlas', labels, left), ('poster', poster, pleft)):
        c = collections.Counter(l['k'] for l in ls)
        print(name, len(ls), dict(sorted(c.items())), 'realms without room:', lf)
    print({n: [(l['k'], l['z']) for l in labels if l['n'] == n] for n in FAMOUS})
