"""Small locator maps cut from data.json. locate(what) takes a realm key, a land or place name, or a province number
and returns SVG text. Run without arguments to write one file per wiki entry to img/wiki/zin/locator/<slug>.svg."""
import os, json, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../src/img/wiki/zin/locator'))
D = json.load(open(os.path.join(HERE, 'data.json'), encoding='utf-8'))
M = json.load(open(os.path.join(HERE, 'map.json'), encoding='utf-8'))
realms = {r['key']: r for r in D['realms']}

def box(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)
def thin(p, step):
    out = [p[0]]
    for q in p[1:]:
        if abs(q[0] - out[-1][0]) + abs(q[1] - out[-1][1]) >= step: out.append(q)
    return out
def path(rings, step):
    s = []
    for _, p in rings:
        q = thin(p, step)
        if len(q) > 2:
            pen = [(round(x), round(y)) for x, y in q]
            s.append('M%d %d' % pen[0] + 'l' + ' '.join('%d %d' % (b[0] - a[0], b[1] - a[1]) for a, b in zip(pen, pen[1:])) + 'z')
    return ''.join(s)
WORLD = path([r for r in D['coast'] if r[0] and box(r[1])[2] - box(r[1])[0] > 60], 26)

def find(what):
    """-> (rings to fill, point to mark)"""
    if isinstance(what, int) or str(what).isdigit(): return [], D['provinces'][int(what)]
    if what in realms: return realms[what]['rings'], None
    for key, name in ((l['n'], l['n']) for l in M['labels']):
        if name != what: continue
        land = [ring for r in D['realms'] for ring in r['rings'] if name.lower().replace(' ', '_') == r['region']]
        if land: return land, None
        l = next(l for l in M['labels'] if l['n'] == what)
        return [], [l['x'], l['y']]
    raise KeyError(what)

def locate(what):
    fill, dot = find(what)
    if fill:
        main = max(fill, key=lambda r: len(r[1]))
        x0, y0, x1, y1 = box([p for _, r in fill for p in r])
        if x1 - x0 > D['w'] * .7: x0, y0, x1, y1 = box(main[1])
    else: x0, y0, x1, y1 = dot[0], dot[1], dot[0], dot[1]
    w = max((x1 - x0) * 1.5, (y1 - y0) * 2.0, 360); h = w * .75
    vx = min(max((x0 + x1) / 2 - w / 2, 0), D['w'] - w); vy = min(max((y0 + y1) / 2 - h / 2, 0), max(D['h'] - h, 0))
    near = lambda r: (b := box(r[1]))[2] > vx and b[0] < vx + w and b[3] > vy and b[1] < vy + h
    step = max(2, w / 160)
    land = [r for r in D['coast'] if r[0] and near(r)]; water = [r for r in D['coast'] if not r[0] and near(r)]
    u = w / 360
    mark = '' if dot is None else f'<circle cx="{dot[0]}" cy="{dot[1]}" r="{6 * u:.1f}" fill="#963022" stroke="#f6eed6" stroke-width="{2 * u:.1f}"/>'
    iw = w * .3; ik = iw / D['w']; ix, iy = vx + w - iw - 6 * u, vy + 6 * u
    cx, cy = ((x0 + x1) / 2, (y0 + y1) / 2)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.0f} {vy:.0f} {w:.0f} {h:.0f}" width="360" height="270">'
            f'<path fill="#b0c4be" d="M{vx:.0f} {vy:.0f}h{w:.0f}v{h:.0f}h-{w:.0f}z"/>'
            f'<path fill="#eee3c7" stroke="#403022" stroke-width="{1.2 * u:.1f}" stroke-linejoin="round" d="{path(land, step)}"/>'
            f'<path fill="#b0c4be" stroke="#403022" stroke-width="{u:.1f}" d="{path(water, step)}"/>'
            f'<path fill="#a84a38" fill-opacity=".72" stroke="#6e2e22" stroke-width="{1.6 * u:.1f}" d="{path(fill, step / 2)}"/>{mark}'
            f'<g transform="translate({ix:.0f} {iy:.0f}) scale({ik:.4f})"><path fill="#f6eed6" stroke="#403022" stroke-width="{u / ik:.0f}" d="M0 0h{D["w"]}v{D["h"]}H0z"/>'
            f'<path fill="#a89878" d="{WORLD}"/><circle cx="{cx:.0f}" cy="{cy:.0f}" r="{5 * u / ik:.0f}" fill="#963022"/></g></svg>')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    want = {}
    for r in D['realms']:
        want['realm-' + r['key'].replace('_', '-')] = r['key']
    named = [l for l in M['labels'] if l.get('u') and l['k'] not in ('realm', 'great')]
    for l in sorted(named, key=lambda l: l['n'].lower().replace(' ', '-') not in l['u']):
        want.setdefault(l['u'].rsplit('/', 1)[1], l['n'])
    entries = os.path.join(HERE, '../../wiki/entries/zin')
    slugs = {e['slug'] for f in os.listdir(entries) if f.endswith('.json') for e in (lambda d: d if isinstance(d, list) else [])(json.load(open(os.path.join(entries, f), encoding='utf-8')))}
    total = n = 0
    for slug, what in want.items():
        if slug not in slugs: continue
        fill, dot = find(what)
        if not fill and dot is None: continue
        svg = locate(what); total += len(svg); n += 1
        open(os.path.join(OUT, slug + '.svg'), 'w', encoding='utf-8').write(svg)
    print(n, 'locators', total // 1024, 'KB; realm entries without one:', sorted(s for s in slugs if s.startswith('realm-') and s not in want))
