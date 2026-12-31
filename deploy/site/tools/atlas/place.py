"""Lays out every name and sign once for all zoom levels and links names to the public wiki: data.json + wiki entries -> map.json.
A name keeps its screen size at every zoom, so one that is free at the level it first appears stays free further in."""
import os, re, json, glob, math, collections
from PIL import ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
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
K = [1.0, 2.0, 4.0, 8.0]   # screen pixels per map unit at the four levels
FONT = {n: os.path.join(HERE, 'fonts', n + '.ttf') for n in ('name', 'text')}
cache = {}
def width(font, size, text, track):
    f = cache.get((font, size)) or cache.setdefault((font, size), ImageFont.truetype(FONT[font], size))
    return f.getlength(text) + track * size * max(len(text) - 1, 0)
# kind: font, size, tracking, capitals
STYLE = dict(land=('name', 19, .42, 1), sea=('text', 17, .22, 0), wall=('name', 14, .2, 1), realm=('name', 13, .16, 1),
             seat=('name', 21, .03, 0), great=('name', 19, .3, 1), capital=('name', 14, .02, 0), city=('text', 13, 0, 0), town=('text', 12, 0, 0), area=('text', 12, .08, 0), famous=('name', 14, .04, 0))
FAMOUS = ['Parim', 'Golden Court', "Volgan's Vez", 'Bloody Forest', 'Tornado Isles', 'Gala', 'Selen', 'Great Lake', 'Castle of Yeldenne', 'Dragon Mountain', 'Field of Dardan']
boxes = [[] for _ in K]
def free(lv, bs, pad=2):
    return all(not (b[0] < o[2] + pad and b[2] > o[0] - pad and b[1] < o[3] + pad and b[3] > o[1] - pad) for b in bs for o in boxes[lv])
def area_boxes(x, y, ang, w, size, k):
    """a slanted word as a row of small boxes"""
    n = max(1, int(w / size))
    return [(x * k + math.cos(ang) * t - size * .55, y * k + math.sin(ang) * t - size * .55,
             x * k + math.cos(ang) * t + size * .55, y * k + math.sin(ang) * t + size * .55)
            for t in (-w / 2 + (i + .5) * w / n for i in range(n))]
labels, dots = [], []
def card(name, sentence='', slug=None):
    slug = slug or titles.get(name.lower())
    e = entries.get(slug)
    if not e: return dict(s=sentence) if sentence else {}
    c = dict(u='/wiki/zin/' + slug, s=sentence or e['summary'])
    if e.get('image'): c['i'] = e['image']
    return c
def area(kind, name, at, first, last, extra):
    font, size, track, caps = STYLE[kind]
    text = name.upper() if caps else name
    x, y, ang, span = at[:4]
    for lv in range(first, last + 1):
        w = width(font, size, text, track)
        for dy in (0, -1.4, 1.4, -2.8, 2.8):
            yy = y + dy * size / K[lv]
            bs = area_boxes(x, yy, ang, w, size, K[lv])
            if free(lv, bs):
                for up in range(lv, last + 1): boxes[up] += area_boxes(x, yy, ang, w, size, K[up])
                labels.append(dict(t=text, n=name, k=kind, x=round(x, 1), y=round(yy, 1), a=ang, bend=round(.05 if kind == 'sea' else .03, 2), z=lv, m=last, **extra))
                return True
    labels.append(dict(t=text, n=name, k=kind, x=x, y=y, a=ang, z=9, m=9, **extra))
    return False
def point(kind, name, x, y, first, sign, extra):
    font, size, track, caps = STYLE[kind]
    r = dict(seat=6, capital=5, city=3.5, town=2.5, famous=4.5, area=0)[kind]
    for lv in range(first, 4):
        k = K[lv]; X, Y = x * k, y * k
        w, h = width(font, size, name, track), size
        dot = (X - r, Y - r, X + r, Y + r)
        spots = dict(r=(X + r + 3, Y - h * .62), l=(X - r - 3 - w, Y - h * .62), t=(X - w / 2, Y - r - h - 2), b=(X - w / 2, Y + r + 1),
                     rt=(X + r, Y - r - h), rb=(X + r, Y + r - 2), lt=(X - r - w, Y - r - h), lb=(X - r - w, Y + r - 2)) if sign else dict(c=(X - w / 2, Y - h / 2))
        for side, (bx, by) in spots.items():
            b = (bx, by, bx + w, by + h * 1.15)
            if free(lv, [b] + ([dot] if sign else []), 1):
                for up in range(lv, 4):
                    f = K[up] / k
                    if sign: boxes[up].append((X * f - r, Y * f - r, X * f + r, Y * f + r))
                    ox, oy = bx - X, by - Y
                    boxes[up].append((X * f + ox, Y * f + oy, X * f + ox + w, Y * f + oy + h * 1.15))
                labels.append(dict(t=name, n=name, k=kind, x=x, y=y, z=lv, m=3, dx=round(bx - X, 1), dy=round(by - Y, 1), sign=sign, **extra))
                return True
    labels.append(dict(t=name, n=name, k=kind, x=x, y=y, z=9, m=9, sign=sign, **extra))
    return False

realm_by = {r['key']: r for r in D['realms']}
pretty = lambda s: s.replace('_', ' ')
def rank(p): return (p['name'] in FAMOUS, p.get('cap', False), p['v'])
for r in D['regions']:
    area('land', r['name'], r['at'], 0, 1, card(r['name'], 'One of the lands of Aoaz.'))
for s in sorted(D['seas'], key=lambda s: -s['at'][4]):
    area('sea', s['name'], s['at'], 0 if s['at'][4] > 9000 or s['name'] == 'Great Lake' else 1, 3, card(s['name'], 'A water of Aoaz.'))
if D['wall']: area('wall', D['wall']['name'], D['wall']['at'], 0, 3, card('Great Wall of Aenor', slug='lore-great-wall'))
places = sorted(D['places'], key=rank, reverse=True)
seen = {l['n'] for l in labels}
def place(p, first):
    if p['name'] in seen: return
    seen.add(p['name'])
    x, y = p['at']; rl = realm_by.get(p.get('realm')); of = rl and rl['name']
    if p.get('land'):
        kind, sign, s = ('famous' if p['name'] in FAMOUS else 'area'), False, 'A land' + (f' of {of}.' if of else ' of Aoaz.')
        if kind == 'famous': kind = 'area'
    else:
        kind = 'capital' if p.get('cap') else 'famous' if p['name'] in FAMOUS else 'city' if p['v'] >= 8 else 'town'
        sign, s = True, (f'The capital of {of}.' if p.get('cap') and of else f'A {"city" if p["v"] >= 8 else "town"}' + (f' in {of}.' if of else ' of Aoaz.'))
    point(kind, p['name'], x, y, first, sign, card(p['name'], '' if p['name'].lower() in titles else s))
for p in places:
    if p['name'] == 'Parim': seen.add('Parim'); point('seat', 'Parim', *p['at'], 0, True, card('Parim'))
for r in sorted(D['realms'], key=lambda r: -r['at'][4]):
    if not r['name']: continue
    slug = 'realm-' + r['key'].replace('_', '-')
    w = width('name', 13, r['name'].upper(), .16)
    first = next((i for i in (1, 2, 3) if w < r['at'][3] * K[i] * 1.25), 3)
    area('great' if r['at'][4] > 14000 else 'realm', r['name'], r['at'], first, 3, card(r['name'], slug=slug if slug in entries else None))
for p in places:
    if p['name'] in FAMOUS: place(p, 0 if p['name'] in ('Golden Court', 'Gala') else 1)
for p in places:
    if p.get('cap'): place(p, 1 if p['v'] >= 20 else 2)
for p in places:
    place(p, 1 if p['v'] >= 30 else 2 if p['v'] >= 8 else 3)
roads = [r for r in D['roads']]
M = dict(w=D['w'], h=D['h'], labels=labels, style=STYLE, k=K,
         realms=[dict(c=r['c'], p=r['people'], key=r['key'], rings=r['rings']) for r in D['realms']], roads=roads)
json.dump(M, open(os.path.join(HERE, 'map.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
c = collections.Counter((l['k'], l['z']) for l in labels); print(sorted(c.items()))
for n in FAMOUS: print(n, [(l['k'], l['z']) for l in labels if l['n'] == n], end='; ')
