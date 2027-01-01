"""Paints the map. usage: draw.py corner|tiles|still|all. One painter for the tiles, the still map and the close views."""
import os, sys, json, math, random, bisect
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageFilter
import peaks
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, '../../src/img/wiki/zin/map'))
load = lambda n: json.load(open(os.path.join(HERE, n), encoding='utf-8'))
D, M = load('data.json'), load('map.json')
W, H = D['w'], D['h']
PAPER, LAND, INK, WATER, DEEP = (236, 224, 196), (238, 227, 199), (64, 48, 34), (176, 196, 190), (138, 166, 170)
SEAINK, RIVER, ROAD = (44, 74, 92), (76, 116, 134), (140, 62, 40)
PIGMENT = [(168, 74, 56), (196, 138, 44), (108, 130, 62), (62, 120, 118), (84, 98, 148), (138, 82, 128), (150, 108, 70)]
PARCH = (249, 242, 222)
# rank or kind of a named thing: tracking, ribbon, ribbon edge
LOOK = dict(wall=(.07, True, (122, 38, 24)), great=(.06, True, (122, 38, 24)), mid=(.04, False, None), hills=(.03, False, None),
            wood=(.03, False, None), water=(.03, False, None), fen=(.03, False, None), desert=(.08, False, None))
FONT = {n: os.path.join(HERE, 'fonts', n + '.ttf') for n in ('name', 'text')}
fonts = {}
def font(n, s): return fonts.get((n, s)) or fonts.setdefault((n, s), ImageFont.truetype(FONT[n], s))

def chaikin(p, n=2, closed=True):
    fine = []                 # long straight runs are cut first, so that smoothing rounds a corner and no more
    for a, b in zip(p, p[1:] + p[:1] if closed else p[1:]):
        m = int(math.dist(a, b) // 24) + 1
        fine += [(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m) for i in range(m)]
    p = fine if closed else fine + [tuple(p[-1])]
    for _ in range(n):
        q = []
        for a, b in zip(p, p[1:] + p[:1] if closed else p[1:]):
            q += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        p = q if closed else [p[0], *q, p[-1]]
    return p
def bbox(p): return min(x for x, _ in p), min(y for _, y in p), max(x for x, _ in p), max(y for _, y in p)
def prep(rings): return [(bbox(p), e, chaikin([tuple(q) for q in p])) for e, p in rings]
COAST = prep(D['coast'])
DEPTH = [[(bbox(p), chaikin([tuple(q) for q in p])) for p in ring] for ring in D['depth']]
WASH = {k: [(bbox(p), chaikin([tuple(q) for q in p], 3)) for p in v] for k, v in D['wash'].items()}

def grain(size):
    """paper: two soft noises, the same every run"""
    r = random.Random(7)
    def layer(n, amp):
        im = Image.frombytes('L', (n, n), bytes(128 + int(r.gauss(0, amp)) for _ in range(n * n)))
        big = Image.new('L', (n * 3, n * 3))
        for i in range(9): big.paste(im, (i % 3 * n, i // 3 * n))
        return big.resize((size * 3, size * 3), Image.BICUBIC).crop((size, size, size * 2, size * 2))
    return Image.blend(layer(24, 40), layer(256, 30), .5)
GRAIN = None

class Sheet:
    def __init__(s, x0, y0, w, h, k, ss=2):
        """world window from x0,y0 painted as w x h pixels at k pixels per map unit"""
        s.x0, s.y0, s.k, s.ss, s.size = x0, y0, k * ss, ss, (w, h)
        s.im = Image.new('RGB', (w * ss, h * ss), WATER)
        s.view = (x0 - 12, y0 - 12, x0 + w / k + 12, y0 + h / k + 12)
    def seen(s, b): v = s.view; return b[0] < v[2] and b[2] > v[0] and b[1] < v[3] and b[3] > v[1]
    def P(s, pts): return [((x - s.x0) * s.k, (y - s.y0) * s.k) for x, y in pts]
    def land_mask(s):
        m = Image.new('L', s.im.size, 0); d = ImageDraw.Draw(m)
        for b, e, p in COAST:
            if s.seen(b): d.polygon(s.P(p), fill=255 if e else 0)
        return m

    def terrain(s):
        d = ImageDraw.Draw(s.im); k, ss = s.k, s.ss
        for ring, c in zip(DEPTH[::-1], [(166, 189, 186), (158, 182, 181), (148, 175, 176)]):
            for b, p in ring:
                if s.seen(b): d.line(s.P(p + p[:1]), fill=c, width=max(1, int(1.1 * ss)))
        for b, e, p in COAST:           # a soft light band hugging the coast
            if s.seen(b): d.line(s.P(p + p[:1]), fill=(208, 214, 195), width=int(min(7 * k / ss, 9) * ss), joint='curve')
        mask = s.land_mask()
        land = Image.new('RGB', s.im.size, LAND); ld = ImageDraw.Draw(land)
        for name, colour in [('cold', (233, 233, 226)), ('desert', (232, 209, 152)), ('wood', (214, 214, 170))]:
            wm = Image.new('L', s.im.size, 0); wd = ImageDraw.Draw(wm)
            for b, p in WASH[name]:
                if s.seen(b): wd.polygon(s.P(p), fill=215)
            wm = wm.resize((s.size[0] // 4 + 1, s.size[1] // 4 + 1)).filter(ImageFilter.GaussianBlur(min(2.2 * k / ss / 2, 8))).resize(s.im.size)
            land.paste(colour, (0, 0), wm)
        s.im.paste(land, (0, 0), mask)
        d = ImageDraw.Draw(s.im)
        for b, e, p in COAST:
            if s.seen(b): d.line(s.P(p + p[:1]), fill=INK, width=max(ss, int(min(.55 * k, 2.1 * ss))), joint='curve')
        for r in D['rivers']:
            pts = [(q[0], q[1]) for q in r]
            if not s.seen(bbox(pts)): continue
            sm = s.P(chaikin(pts, 2, False)); n = len(sm)
            left, right = [], []
            for i, c in enumerate(sm):
                t = i / max(n - 1, 1) * (len(r) - 1); a = int(t); b = min(a + 1, len(r) - 1)
                half = (r[a][2] + (r[b][2] - r[a][2]) * (t - a)) * min(k / ss, 3.2) * .5 * ss
                p, q = sm[max(i - 1, 0)], sm[min(i + 1, n - 1)]
                dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy) or 1
                left.append((c[0] - dy / L * half, c[1] + dx / L * half)); right.append((c[0] + dy / L * half, c[1] - dx / L * half))
            d.line(sm, fill=(104, 140, 150), width=1, joint='curve')
            d.polygon(left + right[::-1], fill=RIVER)

    def groves(s):
        """a wood is one closed mass with a ragged crown edge; single crowns only shade it"""
        k, ss = s.k, s.ss
        d = ImageDraw.Draw(s.im)
        tone = dict(t=(150, 163, 100), p=(120, 144, 120), j=(128, 150, 104))
        for tree, rs in D['groves']:
            for e, p in rs:
                if not s.seen(bbox(p)): continue
                q = chaikin([tuple(a) for a in p], 2)
                pts = s.P(q)
                if e:
                    run = 0
                    d.polygon(pts, fill=tone[tree])
                    for i in range(len(q)):
                        run += math.dist(q[i - 1], q[i])
                        if run < 3.2: continue
                        run = 0; X, Y = pts[i]; r = 2.5 * k
                        d.ellipse([X - r, Y - r, X + r, Y + r], fill=tone[tree], outline=(78, 82, 50), width=max(1, int(min(.25 * k, ss))))
                    d.polygon(pts, fill=tone[tree])
                else: d.polygon(pts, fill=(226, 218, 184))

    def mist(s):
        """the east is a misty forest: soft pale banks over its woods"""
        k = s.k / 4
        m = Image.new('L', (s.im.size[0] // 4 + 1, s.im.size[1] // 4 + 1), 0); d = ImageDraw.Draw(m)
        for x, y, r in D['mist']:
            if not s.seen((x - r * 2, y - r, x + r * 2, y + r)): continue
            X, Y = (x - s.x0) * k, (y - s.y0) * k
            d.ellipse([X - r * k, Y - r * k * .22, X + r * k, Y + r * k * .22], fill=120)
        s.im.paste((230, 234, 226), (0, 0), m.filter(ImageFilter.GaussianBlur(min(9 * k, 40))).resize(s.im.size))

    def signs(s):
        d = ImageDraw.Draw(s.im); k, ss = s.k, s.ss
        pen = max(ss, int(min(.3 * k, 1.5 * ss)))
        for kind, x, y, h in D['signs']:
            if not s.seen((x, y, x, y)): continue
            r = random.Random(x * 4099 + y)
            X, Y, u = (x - s.x0) * k, (y - s.y0) * k, h * k
            L = lambda pts, c=INK, w=pen: d.line([(X + a * u, Y + b * u) for a, b in pts], fill=c, width=w, joint='curve')
            F = lambda pts, c: d.polygon([(X + a * u, Y + b * u) for a, b in pts], fill=c)
            E = lambda a, b, rx, ry, **kw: d.ellipse([X + (a - rx) * u, Y + (b - ry) * u, X + (a + rx) * u, Y + (b + ry) * u], **kw)
            j = lambda v=.08: r.uniform(-v, v)
            if kind in 'Mm':      # a peak: opaque, lit from the west, hatched on its shaded side
                lit, dark, ridge = peaks.shape(x, y, h)
                F(lit + dark + [(.1, .07)], (241, 232, 210))
                F(dark + [(.1, .07)] + ridge[::-1], (158, 135, 108))
                for i, (hx, hy) in enumerate(((.26, -.36), (.34, -.26), (.42, -.16), (.2, -.2))):
                    L([(hx, hy), (hx + .12, hy + .15)], (92, 72, 54), max(1, pen // 2))
                if kind == 'M':
                    cap = peaks.snow(lit, dark, ridge)
                    F(cap, (253, 252, 248))
                L(lit + dark, w=max(ss, pen))
                L(ridge[:-1], (84, 66, 50), max(1, pen * 2 // 3))
                if k / ss >= 2:
                    for i in range(3): L([(-.34 + i * .09, -.2 + i * .06), (-.44 + i * .09, -.02 + i * .03)], (130, 110, 84), max(1, pen // 2))
            elif kind == 'h':     # a hill: two soft arcs
                for dx, dy, w_ in ((0, 0, 1), (.62, .24, .7)):
                    arc = [(dx + a * w_, dy + b * w_) for a, b in ((-.9, .1), (-.6, -.24), (-.2, -.42), (.2, -.4), (.55, -.22), (.85, .1))]
                    F(arc, (236, 224, 192)); L(arc, (112, 90, 62))
            elif kind == 't':
                E(0, 0, .55, .46, fill=(158, 171, 106))
                d.arc([X - .55 * u, Y - .46 * u, X + .55 * u, Y + .46 * u], 190, 350, fill=(70, 72, 44), width=max(1, pen * 2 // 3))
            elif kind == 'p':
                F([(-.5, .35), (0, -.65), (.5, .35)], (104, 130, 108)); L([(-.5, .35), (0, -.65), (.5, .35)], (46, 62, 50), max(1, pen * 2 // 3))
            elif kind == 'j':
                L([(0, .45), (0, -.1)], (60, 80, 50), max(1, pen * 2 // 3))
                for a, b in ((-.6, .05), (-.4, -.4), (0, -.55), (.4, -.4), (.6, .05)):
                    L([(0, -.12), (a, b)], (66, 98, 58), max(1, pen * 2 // 3))
            elif kind == 'd':
                if r.random() < .22: L([(-1, .1), (-.4, -.25), (.1, -.05), (.7, .1)], (166, 122, 60), max(1, pen * 2 // 3))
                else:
                    for i in range(3): E(r.uniform(-.8, .8), r.uniform(-.5, .5), .09, .09, fill=(160, 118, 62))
            elif kind == 'g':
                c, w = (150, 142, 96), max(1, pen // 2)
                if r.random() < .5: L([(-.5, -.2), (-.25, .2), (-.1, -.35)], c, w); L([(.15, .2), (.25, -.25), (.55, .1)], c, w)
                else: L([(-.8, .1), (-.2, -.05), (.4, .08)], c, w)
            elif kind == 's':
                L([(-.8, .25), (.8, .25)], (84, 108, 96), max(1, pen * 2 // 3))
                for a in (-.35, 0, .35): L([(a, .2), (a * 1.5, -.35 - (.15 if a == 0 else 0))], (84, 108, 96), max(1, pen * 2 // 3))
            elif kind == 'i':
                if r.random() < .5: L([(-.7, .1), (-.2, -.16), (.25, .02), (.75, -.1)], (146, 168, 180), max(1, pen * 2 // 3))
                else:
                    for i in range(3): E(r.uniform(-.7, .7), r.uniform(-.5, .5), .07, .07, fill=(150, 170, 182))

    def cliffs(s):
        d = ImageDraw.Draw(s.im)
        for x, y in D['cliffs']:
            if not s.seen((x, y, x, y)): continue
            r = random.Random(int(x * 13 + y * 7))
            for i in range(3):
                X, Y = (x + r.uniform(-2.5, 2.5) - s.x0) * s.k, (y + r.uniform(-1, 1) - s.y0) * s.k
                d.line([(X, Y), (X + r.uniform(-.6, .6) * s.k, Y + r.uniform(3, 7) * s.k)], fill=INK, width=max(1, int(min(.45 * s.k, 1.6 * s.ss))))

    def edge(s):
        """the neat line of the chart: land which the world's edge cuts ends under a paper margin"""
        d = ImageDraw.Draw(s.im)
        for a, b, c in ((0, 13, INK), (0, 11, PAPER), (0, 4, INK), (0, 2.6, PAPER)):
            (x0, y0), (x1, y1) = s.P([(0, 0), (W, H)])
            w = b * s.k
            for box in ((x0, y0, x1, y0 + w), (x0, y1 - w, x1, y1), (x0, y0, x0 + w, y1), (x1 - w, y0, x1, y1)): d.rectangle(box, fill=c)

    def finish(s):
        global GRAIN
        im = s.im.resize(s.size, Image.LANCZOS)
        if GRAIN is None: GRAIN = grain(1024)
        g = Image.new('L', s.size)
        ox, oy = int(s.x0 * s.k / s.ss) % 1024, int(s.y0 * s.k / s.ss) % 1024
        for x in range(-ox, s.size[0], 1024):
            for y in range(-oy, s.size[1], 1024): g.paste(GRAIN, (x, y))
        g = g.point(lambda v: 255 - max(0, 150 - v) // 3 - 2)
        from PIL import ImageChops
        return ImageChops.multiply(im, Image.merge('RGB', (g, g, g)))

    # --- the layers which the page draws itself, painted here for the still map ---
    def realms(s):
        k, ss = s.k, s.ss
        over = Image.new('RGBA', s.im.size, (0, 0, 0, 0))
        for r in M['realms']:
            rings = [(e, chaikin([tuple(q) for q in p], 1)) for e, p in r['rings']]
            rings = [(e, p) for e, p in rings if s.seen(bbox(p))]
            if not rings: continue
            pts = [q for _, p in rings for q in s.P(p)]
            x0, y0 = max(0, int(min(x for x, _ in pts))), max(0, int(min(y for _, y in pts)))
            x1, y1 = min(s.im.size[0], int(max(x for x, _ in pts)) + 2), min(s.im.size[1], int(max(y for _, y in pts)) + 2)
            if x1 <= x0 or y1 <= y0: continue
            m = Image.new('L', (x1 - x0, y1 - y0), 0); d = ImageDraw.Draw(m)
            band = Image.new('L', m.size, 0); bd = ImageDraw.Draw(band)
            for e, p in rings:
                q = [(x - x0, y - y0) for x, y in s.P(p)]
                d.polygon(q, fill=255 if e else 0); bd.line(q + q[:1], fill=255, width=int(min(7 * k / ss, 15) * ss), joint='curve')
            from PIL import ImageChops
            c = PIGMENT[r['c']]
            over.paste(c + (30,), (x0, y0), m)
            over.paste(c + (105,), (x0, y0), ImageChops.multiply(m, band))
        s.im = Image.alpha_composite(s.im.convert('RGBA'), over).convert('RGB')
        d = ImageDraw.Draw(s.im)
        for r in M['realms']:
            for e, p in r['rings']:
                if s.seen(bbox(p)):
                    q = s.P(chaikin([tuple(a) for a in p], 1)); q += q[:1]
                    for a, b in zip(q[::2], q[1::2]): d.line([a, b], fill=(92, 56, 44), width=ss)
    def roads(s, level):
        d = ImageDraw.Draw(s.im); ss = s.ss
        for lv, pts in M['roads']:
            if lv < [4, 3, 2, 1][level] or not s.seen(bbox(pts)): continue
            q = s.P(chaikin([tuple(a) for a in pts], 2, False))
            run, on, dash = 0, True, 5 * ss
            for a, b in zip(q, q[1:]):
                L = math.dist(a, b); t = 0
                while t < L:
                    step = min(L - t, dash - run)
                    if on: d.line([(a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L) for u in (t, t + step)], fill=ROAD, width=int(1.3 * ss))
                    t += step; run += step
                    if run >= dash - .01: run, on = 0, not on

    def names(s, labels, level, unit=1.0, grow=1.0):
        """unit: picture pixels per screen pixel of the level, grow: the type factor of the layout"""
        ss = s.ss
        def vis(l): return l['z'] <= level <= l['m'] and s.seen((l['x'], l['y'], l['x'], l['y']))
        d = ImageDraw.Draw(s.im)
        for l in labels:
            if not vis(l) or not l.get('sign'): continue
            X, Y = s.P([(l['x'], l['y'])])[0]; u = unit * ss * grow
            def dot(r, **kw): d.ellipse([X - r * u, Y - r * u, X + r * u, Y + r * u], **kw)
            if l['k'] in ('capital', 'seat'): dot(5, fill=(246, 238, 214), outline=INK, width=int(1.4 * u)); dot(2.2, fill=(150, 48, 34))
            elif l['k'] == 'famous':
                d.polygon([(X, Y - 6 * u), (X + 6 * u, Y), (X, Y + 6 * u), (X - 6 * u, Y)], fill=(150, 48, 34), outline=INK)
            elif l['k'] == 'city': dot(3.4, fill=(246, 238, 214), outline=INK, width=int(1.3 * u)); dot(1, fill=INK)
            else: dot(2.4, fill=INK)
        for l in labels:
            if 'path' in l:
                if l['z'] <= level: s.letters(l, unit)
                continue
            if not vis(l): continue
            fn, size, track, _ = M['style'][l['k']]
            f = font(fn, int(round(size * grow * l.get('f', 1)) * unit * ss))
            soft = l['k'] == 'land' and not l.get('solid')
            colour = SEAINK if l['k'] == 'sea' else (110, 46, 34) if l['k'] in ('realm', 'great', 'famous', 'wall') else (112, 88, 66) if soft else (92, 74, 56) if l['k'] == 'area' else INK
            halo = None if l['k'] == 'sea' or soft else (240, 231, 208)
            sw = 0 if halo is None else max(1, int((1.6 if l['k'] != 'land' else 1) * unit * ss))
            X, Y = s.P([(l['x'], l['y'])])[0]
            if 'dx' in l:
                d.text((X + l['dx'] * unit * ss, Y + l['dy'] * unit * ss), l['t'], font=f, fill=colour, stroke_width=sw, stroke_fill=halo)
                continue
            adv = [f.getlength(c) + track * f.size for c in l['t']]; total = sum(adv) - track * f.size
            ca, sa = math.cos(l['a']), math.sin(l['a']); run = -total / 2
            for c, w in zip(l['t'], adv):
                t = run + (w - track * f.size) / 2; run += w
                if c == ' ': continue
                n = t / (total / 2 or 1); lift = -l.get('bend', 0) * total * (1 - n * n)
                slope = math.atan(l.get('bend', 0) * 4 * n)
                side = int(f.size * 2)
                g = Image.new('L', (side, side), 0); e = Image.new('L', (side, side), 0)
                ImageDraw.Draw(g).text((side / 2, side / 2), c, font=f, fill=255, anchor='mm')
                ImageDraw.Draw(e).text((side / 2, side / 2), c, font=f, fill=255, anchor='mm', stroke_width=sw, stroke_fill=255)
                if l['k'] == 'sea': g = g.transform(g.size, Image.AFFINE, (1, .22, -.22 * side / 2, 0, 1, 0), Image.BICUBIC)
                rot = -math.degrees(l['a'] + slope)
                pos = (int(X + ca * t - sa * lift - side / 2), int(Y + sa * t + ca * lift - side / 2))
                if halo: s.im.paste(halo, pos, e.rotate(rot, Image.BICUBIC))
                ink = g.rotate(rot, Image.BICUBIC)
                if soft:
                    s.im.paste((244, 236, 214), pos, e.filter(ImageFilter.GaussianBlur(ss * 1.5)).rotate(rot, Image.BICUBIC).point(lambda v: v // 4))
                    ink = ink.point(lambda v: v * 62 // 100)
                s.im.paste(colour, pos, ink)
            d = ImageDraw.Draw(s.im)

def _letters(s, l, unit):
    """a name on a range, wood or water: bold letters along it; a range's name lies on a parchment ribbon"""
    px = max(l['size'] * s.k, 9 * s.ss)
    f = font('text', int(round(px)))
    p = [((x - s.x0) * s.k, (y - s.y0) * s.k) for x, y in l['path']]
    adv = [f.getlength(c) + LOOK[l['r']][0] * px for c in l['t']]
    total = sum(adv) - LOOK[l['r']][0] * px
    at = along(p, total)
    ribbon, edge = LOOK[l['r']][1], LOOK[l['r']][2]
    pts = [at(t)[:2] for t in [i * total / 40 for i in range(41)]]
    xs, ys = [x for x, _ in pts], [y for _, y in pts]
    pad = int(px * 3)
    box = (int(min(xs)) - pad, int(min(ys)) - pad, int(max(xs)) + pad, int(max(ys)) + pad)
    if box[2] < 0 or box[3] < 0 or box[0] > s.im.size[0] or box[1] > s.im.size[1]: return
    size = (box[2] - box[0], box[3] - box[1])
    q = [(x - box[0], y - box[1]) for x, y in pts]
    def band(width, fill=255):
        m = Image.new('L', size, 0); d = ImageDraw.Draw(m); r = width / 2
        d.line(q, fill=fill, width=int(width), joint='curve')
        for x, y in (q[0], q[-1]): d.ellipse([x - r, y - r, x + r, y + r], fill=fill)
        return m
    s.im.paste(PARCH, box, band(px * 2.2, 95 if ribbon else 190).filter(ImageFilter.GaussianBlur(px * .35)))
    if ribbon:
        # thin enough to let the ridge show through, closed by a fine rim
        body = band(px * 1.24)
        if edge: s.im.paste(edge, box, ImageChops.subtract(band(px * 1.24 + 2.2 * s.ss), body))
        s.im.paste(PARCH, box, body.point(lambda v: v * 72 // 100))
    colour = tuple(l.get('ink', (74, 20, 12)))
    inks = []
    if l.get('lead'):
        d = ImageDraw.Draw(s.im)
        a = s.P([l['lead']])[0]; b = s.P([(l['x'], l['y'])])[0]
        b = (b[0], b[1] - px * .7 if a[1] < b[1] else b[1] + px * .7)
        d.line([a, b], fill=colour, width=max(s.ss, int(px * .08)))
        r = max(2 * s.ss, px * .18); d.ellipse([a[0] - r, a[1] - r, a[0] + r, a[1] + r], fill=colour)
    run, side = 0, int(px * 3)
    for c, w in zip(l['t'], adv):
        x, y, a = at(run + (w - LOOK[l['r']][0] * px) / 2); run += w
        if c == ' ': continue
        bold = max(1, int(round(px * .026)))
        ink = Image.new('L', (side, side), 0)
        ImageDraw.Draw(ink).text((side / 2, side / 2), c, font=f, fill=255, anchor='mm', stroke_width=bold, stroke_fill=255)
        pos, rot = (int(x - side / 2), int(y - side / 2)), -math.degrees(a)
        if not ribbon:
            rim = Image.new('L', (side, side), 0)
            ImageDraw.Draw(rim).text((side / 2, side / 2), c, font=f, fill=255, anchor='mm', stroke_width=int(px * .2) + 1, stroke_fill=255)
            s.im.paste(PARCH, pos, rim.rotate(rot, Image.BICUBIC))
        inks.append((pos, ink.rotate(rot, Image.BICUBIC)))
    for pos, ink in inks: s.im.paste(colour, pos, ink)

def along(p, total):
    """arc position 0..total -> (x, y, angle) on the line p, the word centred on it, ends carried straight on"""
    run = [0]
    for a, b in zip(p, p[1:]): run.append(run[-1] + math.dist(a, b))
    off = (run[-1] - total) / 2
    def point(t):
        i = min(max(bisect.bisect_right(run, t) - 1, 0), len(p) - 2)
        u = (t - run[i]) / ((run[i + 1] - run[i]) or 1)
        return p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u
    def at(t):
        t += off; h = max(total / 14, 2)
        (ax, ay), (bx, by) = point(t - h), point(t + h)
        return (*point(t), math.atan2(by - ay, bx - ax))
    return at
Sheet.letters = _letters

def view(x0, y0, w, h, k, level, unit=1.0, layers=True):
    s = Sheet(x0, y0, w, h, k)
    s.terrain(); s.groves()
    if layers: s.realms(); s.roads(level)
    s.mist(); s.cliffs(); s.signs(); s.edge()
    if layers: s.names(M['labels'], level, unit)
    return s.finish()

def furniture(im, u):
    """frame, title, compass, scale and legend on the still map"""
    d = ImageDraw.Draw(im); w, h = im.size
    for off, wd in ((10, 5), (22, 2)): d.rectangle([off * u, off * u, w - off * u, h - off * u], outline=INK, width=int(wd * u))
    def box(x, y, bw, bh):
        d.rectangle([x, y, x + bw, y + bh], fill=(240, 231, 206), outline=INK, width=int(2.5 * u))
        d.rectangle([x + 6 * u, y + 6 * u, x + bw - 6 * u, y + bh - 6 * u], outline=(120, 92, 62), width=max(1, int(u)))
    def text(x, y, t, fn, size, c=INK, a='mm'): d.text((x, y), t, font=font(fn, int(size * u)), fill=c, anchor=a)
    bx, by = 40 * u, h - 250 * u
    box(bx, by, 470 * u, 210 * u)
    text(bx + 235 * u, by + 62 * u, 'AOAZ', 'name', 82)
    text(bx + 235 * u, by + 122 * u, 'the world of ZIN', 'text', 27, (110, 46, 34))
    text(bx + 235 * u, by + 158 * u, 'as it stands on 1 Lumae, 4A 1748', 'text', 18)
    cx, cy = w - 130 * u, h - 150 * u
    d.ellipse([cx - 62 * u, cy - 62 * u, cx + 62 * u, cy + 62 * u], outline=INK, width=int(2 * u))
    for i in range(8):
        a = i * math.pi / 4; R = (84 if i % 2 == 0 else 48) * u
        tip = (cx + math.sin(a) * R, cy - math.cos(a) * R)
        for side, c in ((-.32, INK), (.32, (240, 231, 206))):
            b = a + side * 3.2
            d.polygon([(cx, cy), (cx + math.sin(b) * 13 * u, cy - math.cos(b) * 13 * u), tip], fill=c, outline=INK)
    text(cx, cy - 104 * u, 'N', 'name', 30)
    lx, ly = w - 620 * u, h - 112 * u
    box(lx - 20 * u, ly - 56 * u, 390 * u, 132 * u)
    text(lx, ly - 34 * u, 'Scale in map units', 'text', 17, a='lm')
    for i in range(4):
        d.rectangle([lx + i * 80 * u, ly - 10 * u, lx + (i + 1) * 80 * u, ly + 2 * u], fill=INK if i % 2 == 0 else (240, 231, 206), outline=INK, width=max(1, int(u)))
    for i in range(0, 5, 2): text(lx + i * 80 * u, ly + 22 * u, str(int(i * 80 * u / (w / W))), 'text', 15)
    d.ellipse([lx, ly + 44 * u, lx + 10 * u, ly + 54 * u], fill=(246, 238, 214), outline=INK, width=int(2 * u)); text(lx + 18 * u, ly + 49 * u, 'capital', 'text', 15, a='lm')
    d.line([lx + 100 * u, ly + 49 * u, lx + 130 * u, ly + 49 * u], fill=ROAD, width=int(2 * u)); text(lx + 138 * u, ly + 49 * u, 'road', 'text', 15, a='lm')
    d.line([lx + 200 * u, ly + 49 * u, lx + 230 * u, ly + 49 * u], fill=RIVER, width=int(3 * u)); text(lx + 238 * u, ly + 49 * u, 'river', 'text', 15, a='lm')
    return im

def save(im, path, q=80):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6); print(os.path.basename(path), os.path.getsize(path) // 1024, 'KB')

def wide():
    """the whole world at 2000 pixels, with only the names which can be read at that size"""
    s = Sheet(0, 0, 2000, 1000, 2000 / W, 3)
    s.terrain(); s.groves(); s.realms(); s.mist(); s.cliffs(); s.signs(); s.edge(); s.names(M['wide'], 0, 1.0, 1.0)
    save(s.finish(), OUT + '/aoaz-web.webp', 86)

if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'corner':
        out = sys.argv[2]
        p = next(l for l in M['labels'] if l['n'] == 'Parim')
        view(p['x'] - 140, p['y'] - 90, 1120, 720, 4, 2).save(out + '/corner-close.png')
        view(p['x'] - 280, p['y'] - 180, 1120, 720, 2, 1).save(out + '/corner-mid.png')
        print(p['x'], p['y'])
    if what == 'wide': wide()
    if what in ('tiles', 'all'):
        save(view(0, 0, 2048, 1024, 2048 / W, 0, layers=False), OUT + '/base.webp', 82)
        for z, k in ((1, 2), (2, 4)):
            for tx in range(W * k // 512):
                for ty in range(H * k // 512):
                    # painted with a margin so that neighbouring tiles meet
                    im = view((tx * 512 - 16) / k, (ty * 512 - 16) / k, 544, 544, k, z, layers=False).crop((16, 16, 528, 528))
                    im.save(os.path.join(OUT, f't{z}_{tx}_{ty}.webp'), 'WEBP', quality=72, method=5)
            print('level', z)
    if what in ('still', 'all'):
        full = Image.new('RGB', (8192, 4096))
        for tx in range(8):
            for ty in range(4):
                s = Sheet((tx * 1024 - 96) / 3.2, (ty * 1024 - 96) / 3.2, 1216, 1216, 3.2)
                s.terrain(); s.groves(); s.realms(); s.roads(1); s.mist(); s.cliffs(); s.signs(); s.edge(); s.names(M['poster'], 0, 1.0, M['grow'])
                full.paste(s.finish().crop((96, 96, 1120, 1120)), (tx * 1024, ty * 1024))
        full = furniture(full, 3.6)
        save(full, OUT + '/aoaz.webp', 84)
        wide()
