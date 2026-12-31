"""Where the mountain signs stand. Ranges are chains on their ridge lines which grow with the height of the land;
the Great Wall is one unbroken chain along the border of the Middle and the Magical Lands, open only at its passes.
Kinds: M a great snow peak with a long shadow, m a peak, h a foothill."""
import numpy as np
from collections import deque
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

# the ranges which the men of Aoaz know to be higher than their Wall are drawn higher, whatever the game's heights say
TALLER = dict(cold_lands=1.35, south_lands=1.45)

def spine(middle, magical, gap=11):
    """the line which parts the two lands, one path from its northern to its southern end"""
    edge = ndi.binary_dilation(middle, iterations=gap) & ndi.binary_dilation(magical, iterations=gap)
    lab, _ = ndi.label(edge)
    edge = lab == np.bincount(lab.ravel())[1:].argmax() + 1
    ys, xs = np.nonzero(edge)
    start, end = (ys[ys.argmin()], xs[ys.argmin()]), (ys[ys.argmax()], xs[ys.argmax()])
    par, q = {start: None}, deque([start])
    while q:
        c = q.popleft()
        for d in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            n = (c[0] + d[0], c[1] + d[1])
            if n not in par and edge[n]: par[n] = c; q.append(n)
    path, c = [], end
    while c: path.append((float(c[1]), float(c[0]))); c = par.get(c)
    p = np.array(path[::-1])
    return ndi.uniform_filter1d(p, 31, axis=0, mode='nearest')

def mountains(mount, height, inner, rng, tall=None, wall=None, passes=()):
    """mount: mountain ground, height: heightmap, tall: a factor per pixel, wall: spine of the Great Wall"""
    H, W = mount.shape
    g = ndi.gaussian_filter(height, 3)
    lo, hi = np.percentile(g[mount], [8, 99]) if mount.any() else (0, 1)
    rank = np.clip((g - lo) / (hi - lo + 1e-6), 0, 1)
    tall = np.ones((H, W), np.float32) if tall is None else tall
    signs, grid, cell = [], {}, 24
    def near(x, y, h, gap):
        for i in range(int(x) // cell - 2, int(x) // cell + 3):
            for j in range(int(y) // cell - 2, int(y) // cell + 3):
                for a, b, o in grid.get((i, j), ()):
                    r = (h + o) * gap
                    if ((x - a) / (r * 1.1)) ** 2 + ((y - b) / (r * .7)) ** 2 < 1: return True
        return False
    def put(kind, x, y, h):
        x, y = int(round(x)), int(round(y))
        if not (0 <= x < W and 0 <= y < H) or not inner[y, x]: return
        grid.setdefault((x // cell, y // cell), []).append((x, y, h)); signs.append([kind, x, y, round(float(h), 1)])

    if wall is not None:
        d = np.hypot(*np.diff(wall, axis=0).T); run = np.r_[0, np.cumsum(d)]
        def at(t):
            i = min(int(np.searchsorted(run, t)), len(wall) - 1); j = max(i - 3, 0); k = min(i + 3, len(wall) - 1)
            v = wall[k] - wall[j]; v = v / (np.hypot(*v) or 1)
            return wall[i], np.array([-v[1], v[0]])
        open_at = lambda p: any((p[0] - a) ** 2 + (p[1] - b) ** 2 < 13 ** 2 for a, b in passes)
        # the crest, then a row on either flank, then foothills: offset, step, size, spread of size
        for off, step, size, var, kind in ((0, 8, 21, 3, 'M'), (-9, 9, 13, 2, 'M'), (9, 9, 13, 2, 'M'),
                                           (-16, 7, 7, 1.5, 'm'), (16, 7, 7, 1.5, 'm'), (-22, 8, 3.8, 1, 'h'), (22, 8, 3.8, 1, 'h')):
            t = float(rng.random()) * step
            while t < run[-1]:
                p, n = at(t); q = p + n * (off + rng.normal(0, 1.2))
                if not open_at(q): put(kind, q[0], q[1], size + rng.uniform(-var, var))
                t += step * (.85 + .3 * rng.random())

    # beside the Wall the other heights stay low and leave it a clear margin, so that its chain reads as one
    fall = np.ones((H, W), np.float32)
    if wall is not None:
        on = np.ones((H, W), bool); on[np.clip(wall[:, 1].astype(int), 0, H - 1), np.clip(wall[:, 0].astype(int), 0, W - 1)] = False
        far = ndi.distance_transform_edt(on).astype(np.float32)
        fall = np.clip(.4 + (far - 34) / 180, .4, 1).astype(np.float32)
        mount = mount & (far > 34)
    tall = tall * fall
    ys, xs = np.nonzero(skeletonize(ndi.binary_closing(mount, iterations=3)) & inner)   # the ridge lines
    order = np.argsort(-(rank[ys, xs] + rng.normal(0, .06, len(ys))))
    wide = ndi.distance_transform_edt(mount).astype(np.float32)
    def size(x, y):                                      # by height, by the breadth of the massif, and by land
        return (5 + 9 * rank[y, x] ** 1.6 + min(float(wide[y, x]), 14) * .3) * tall[y, x]
    for i in order:                                      # large peaks first, smaller ones between them
        x, y = int(xs[i]), int(ys[i]); h = size(x, y) * (.9 + .2 * rng.random())
        if not near(x, y, h, .52): put('M' if h >= 11 else 'm', x, y, h)
    cys, cxs = np.nonzero(mount & inner)
    rest = rng.permutation(len(cys))
    for share, gap, kind in ((.62, .72, 'm'), (.34, 1.0, 'h')):   # flanks, then foothills
        for i in rest:
            x, y = int(cxs[i]), int(cys[i]); h = max(2.6, size(x, y) * share * (.85 + .3 * rng.random()))
            if not near(x, y, h, gap): put(kind if wide[y, x] > 2 else 'h', x, y, h)
    return signs


# --- a named range: its name runs on the chain itself, and the peaks make room for every letter ---
def resample(line, step=1.0, smooth=61):
    p = np.asarray(line, float)
    run = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    t = np.arange(0, run[-1], step)
    q = np.stack([np.interp(t, run, p[:, 0]), np.interp(t, run, p[:, 1])], 1)
    return ndi.uniform_filter1d(q, max(int(smooth / step), 1), axis=0, mode='nearest')

def letters(line, text, size, fill=.9, lo=.04, hi=.96):
    """[[char, x, y, angle]] spread over the whole length of a line, reading left to right or upward"""
    q = resample(line, 1.0, max(int(size * 5), 31))
    v = q[-1] - q[0]
    if (abs(v[0]) >= abs(v[1]) and v[0] < 0) or (abs(v[1]) > abs(v[0]) and v[1] > 0): q = q[::-1]
    n = len(q)
    # equal steps, a space between words counts as one step
    a, b = lo * (n - 1), hi * (n - 1)
    step = min((b - a) / max(len(text) - 1, 1), size * 2.6 * fill)
    start = (a + b) / 2 - step * (len(text) - 1) / 2
    out = []
    for i, c in enumerate(text):
        if c == ' ': continue
        k = int(min(max(start + i * step, 0), n - 1))
        d = q[min(k + int(size), n - 1)] - q[max(k - int(size), 0)]
        out.append([c, round(float(q[k][0]), 1), round(float(q[k][1]), 1), round(float(np.arctan2(d[1], d[0])), 3)])
    return out

def room(x, y, h, lets, size, pad=1.5):
    """the height at which a peak standing at x,y leaves every letter free, or 0"""
    for f in (1, .72, .52):
        H = h * f
        if not any(abs(x - a) < H * .62 + size * .42 + pad and y - H * 1.05 - pad < b + size * .46 and y + H * .2 + pad > b - size * .46
                   for _, a, b, _ in lets):
            return H
    return 0

def chain(line, rng, inner, lets=(), size=0, big=22.0, width=20.0, open_at=(), wild=0.0):
    """one connected range on a line: great peaks on the crest and beside the name, lower ones on the flanks,
    a few foothills. Returns signs [kind, x, y, height]."""
    q = resample(line, 1.0, 25)
    H, W = inner.shape
    out = []
    def normal(k):
        v = q[min(k + 8, len(q) - 1)] - q[max(k - 8, 0)]; v = v / (np.hypot(*v) or 1)
        n = np.array([-v[1], v[0]])
        return n if n[0] >= 0 else -n
    #       offset (in widths), step (in heights), height, chance
    rows = ((0, .4, .9, 1), (-1.05, .42, 1.0, 1), (1.05, .42, 1.0, 1), (-1.75, .62, .66, 1), (1.75, .62, .66, 1), (-2.35, 1.2, .36, .7), (2.35, 1.2, .36, .7))
    for off, step, share, chance in rows:
        t = float(rng.random()) * 4
        while t < len(q):
            k = int(t)
            end = min(k, len(q) - 1 - k) / (len(q) - 1)                       # the chain rises from its ends
            h = big * share * min(1, .68 + end * 4) * (1 + rng.uniform(-.16, .2) + wild * rng.random())
            p = q[k] + normal(k) * (off * width + rng.normal(0, width * .06))
            x, y = float(p[0]), float(p[1]) + h * .3
            t += max(big * share * step * (1 + rng.uniform(-.12, .12)), 3)
            if rng.random() > chance or not (0 <= x < W and 0 <= y < H) or not inner[int(y), int(x)]: continue
            if any((x - a) ** 2 + (y - b) ** 2 < (h * .7 + 6) ** 2 for a, b in open_at): continue
            h = room(x, y, h, lets, size) if size else h
            if h < 4: continue
            out.append(['M' if h >= big * .8 else 'm' if h >= big * .36 else 'h', round(x, 1), round(y, 1), round(float(h), 1)])
    return out

def sparse(signs, gap=2.5, keep=lambda x, y: True):
    """mountain country without a ridge: a few single peaks with room between them, the largest first"""
    taken, out = [], [s for s in signs if s[0] not in 'Mmh']
    for s in sorted((s for s in signs if s[0] in 'Mm'), key=lambda s: -s[3]):
        x, y, h = s[1], s[2], min(max(s[3] * 1.2, 8), 15)
        if keep(x, y) and all((x - a) ** 2 + ((y - b) * 1.35) ** 2 > (gap * max(h, o)) ** 2 for a, b, o in taken):
            taken.append((x, y, h)); out.append(['m', x, y, round(h, 1)])
    return out
