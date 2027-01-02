"""Close views of the world map as pictures for wiki articles about a place, a land, a people or a war.
near.json: slug -> names on the map. A land is tinted, a town or realm gets a ring and its name.
A range, forest or sea gets its name alone.
Run after draw.py: writes img/wiki/zin/near/<slug>.webp and sets image, alt and caption of entries without a picture."""
import glob, json, os, re, sys
from PIL import Image, ImageDraw
import draw, locate
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '../..'))
OUT = os.path.join(SITE, 'src/img/wiki/zin/near')
W, H = 1080, 720
at = {}
for l in draw.M['labels']: at.setdefault(l['n'], l)
# a place which found no room for its name is still on the map
for p in draw.D['places']: at.setdefault(p['name'], dict(k='area' if p.get('land') else 'city', x=p['at'][0], y=p['at'][1]))
RED, PAPER = (142, 34, 24), (248, 240, 218)

def words(names): return names[0] if len(names) == 1 else ', '.join(names[:-1]) + ' and ' + names[-1]

def near(names):
    lands = [n for n in names if at[n]['k'] == 'land']; marks = [n for n in names if n not in lands]
    fill = [r for n in lands for r in locate.find(n)[0] if len(r[1]) > 8]
    pts = [(at[n]['x'], at[n]['y']) for n in marks] + [p for _, r in fill for p in r]
    written = [n for n in marks if at[n]['k'] in ('wall', 'sea')]
    for n in written:
        on = at[n].get('on') or []; pts += [(q[1], q[2]) for q in on]
    x0, y0, x1, y1 = locate.box(pts)
    w = max((x1 - x0) * (1.08 if fill else 1.6), (y1 - y0) * (1.62 if fill else 2.4), 460 if written else 180); w = min(w, 1900); h = w * H / W
    X = min(max((x0 + x1 - w) / 2, 0), 2560 - w); Y = min(max((y0 + y1 - h) / 2, 0), 1280 - h)
    k = W / w; im = draw.view(X, Y, W, H, k, 3 if w < 200 else 2 if w < 330 else 1 if w < 800 else 0).convert('RGB')
    big = im.resize((W * 2, H * 2), Image.LANCZOS); P = lambda p: ((p[0] - X) * k * 2, (p[1] - Y) * k * 2)
    if fill:
        veil = Image.new('L', big.size, 0); d = ImageDraw.Draw(veil)
        for e, r in fill: d.polygon([P(p) for p in r], fill=70)
        big.paste(Image.new('RGB', big.size, (176, 52, 34)), (0, 0), veil); d = ImageDraw.Draw(big)
        for e, r in fill: d.line([P(p) for p in r + r[:1]], fill=RED, width=7, joint='curve')
    d = ImageDraw.Draw(big); used = []
    f = draw.font('name', 92)
    for n in marks:
        x, y = P((at[n]['x'], at[n]['y']))
        for r, c, wd in () if n in written else ((44, PAPER, 16), (40, RED, 9)): d.ellipse([x - r, y - r, x + r, y + r], outline=c, width=wd)
        l, t, rr, b = d.textbbox((0, 0), n, font=f); tw, th = rr - l, b - t
        for dy in (-66 - th, 66, -160 - th, 160):
            tx = min(max(x - tw / 2, 24), W * 2 - tw - 24); ty = y + dy
            q = (tx - 14, ty - 10, tx + tw + 14, ty + th + 10)
            if 14 < ty < H * 2 - th - 14 and all(q[2] < u[0] or q[0] > u[2] or q[3] < u[1] or q[1] > u[3] for u in used): break
        used.append(q); d.text((tx - l, ty - t), n, font=f, fill=RED, stroke_width=11, stroke_fill=PAPER)
    return big.resize((W, H), Image.LANCZOS)

if __name__ == '__main__':
    want = json.load(open(os.path.join(HERE, 'near.json'), encoding='utf-8')); os.makedirs(OUT, exist_ok=True); done = set()
    only = sys.argv[1:]
    for f in sorted(glob.glob(SITE + '/wiki/entries/zin/*.json')):
        raw = open(f, encoding='utf-8', newline='').read(); d = json.loads(raw)
        if not isinstance(d, list): continue
        hit = False
        for e in d:
            names = want.get(e['slug']); mine = f"/img/wiki/zin/near/{e['slug']}.webp"
            if not names or e.get('image') not in (None, mine) or only and e['slug'] not in only: continue
            im = near(names); done.add(e['slug']); hit = True
            im.save(f"{OUT}/{e['slug']}.webp", quality=80, method=6); s = im.resize((480, 320), Image.LANCZOS); s.save(f"{OUT}/{e['slug']}-s.webp", quality=80, method=6)
            the = [('the ' if re.search(r'Lands|Islands|Hills|Mountains|Wall|Forest|Lake|Sea|Teeth', n) and not n.startswith('The') else '') + n for n in names]
            t = words(the); e.update(image=mine, alt=f'Map of {t}', caption=f'{t[0].upper() + t[1:]} on the map of Aoaz.')
        if hit:
            m = re.match(r'\[\s*\n( *)', raw)
            open(f, 'w', encoding='utf-8', newline='').write(json.dumps(d, ensure_ascii=False, indent=len(m[1]) if m else None) + ('\n' if raw.endswith('\n') else ''))
    print(len(done), 'pictures; not used:', sorted(set(want) - done))
