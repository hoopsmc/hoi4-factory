"""Where the mountain signs stand. A named range is one narrow chain along its line with its
name running on it; other mountain ground holds small massifs. The Great Wall follows the border of the Middle and the
Magical Lands from coast to coast, open only at its passes.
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

def mountains(mount, height, inner, rng, tall=None):
    """candidate signs on all mountain ground, which massifs_of thins. height: heightmap, tall: a factor per pixel"""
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

def to_coast(line, inner):
    """a range which runs from coast to coast: carry both ends on in their own direction until the water"""
    q = resample(line, 2.0, 25).tolist()
    H, W = inner.shape
    for end, back in ((0, 8), (-1, -9)):
        p, v = np.array(q[end]), np.array(q[end]) - np.array(q[back]); v = v / (np.hypot(*v) or 1) * 2
        add = []
        for _ in range(60):
            p = p + v
            if not (0 <= p[0] < W and 0 <= p[1] < H) or not inner[int(p[1]), int(p[0])]: break
            add.append(p.tolist())
        q = add[::-1] + q if end == 0 else q + add
    return np.array(q)

def chain(line, rng, inner, base=14.0, open_at=()):
    """one narrow range on a line: a crest of overlapping peaks of very unequal size, smaller ones close on both
    flanks, lower toward both ends. Returns signs [kind, x, y, height]."""
    q = resample(line, 1.0, 15)
    H, W = inner.shape
    out = []
    def normal(k):
        v = q[min(k + 8, len(q) - 1)] - q[max(k - 8, 0)]; v = v / (np.hypot(*v) or 1)
        n = np.array([-v[1], v[0]])
        return n if n[0] >= 0 else -n
    #       offset (in base heights), step (in units of the base), size, spread of size
    for off, step, lo, hi in ((0, .36, .7, 1.6), (-.5, .5, .5, .95), (.5, .5, .5, .95)):
        t = float(rng.random()) * 3
        while t < len(q):
            k = int(t)
            end = min(k, len(q) - 1 - k) / (len(q) - 1)
            h = base * min(1, .55 + end * 4) * rng.uniform(lo, hi)
            p = q[k] + normal(k) * (off * base + rng.normal(0, base * .13))
            x, y = float(p[0]), float(p[1]) + h * .32
            t += base * step * rng.uniform(.8, 1.2)
            if not (0 <= x < W and 0 <= y < H) or not inner[int(min(y, H - 1)), int(x)]: continue
            if any((x - a) ** 2 + (y - b) ** 2 < (h * .6 + 4) ** 2 for a, b in open_at): continue
            out.append(['M' if h >= base * .72 else 'm', round(x, 1), round(y, 1), round(float(h), 1)])
    return out

def massifs_of(signs, rng, keep=lambda x, y: True, gap=58, tall=None):
    """mountain country without a named ridge: small massifs of three to seven peaks, or hills, with open land
    between them. No mountain stands alone."""
    peaks_ = [s for s in signs if s[0] in 'Mm' and keep(s[1], s[2])]
    out, taken = [s for s in signs if s[0] not in 'Mmh'], []
    if not peaks_: return out
    pts = np.array([[s[1], s[2]] for s in peaks_], float)
    dense = np.array([(((pts - p) ** 2).sum(1) < 30 ** 2).sum() for p in pts])
    for i in np.argsort(-dense):
        x, y = pts[i]
        if any((x - a) ** 2 + ((y - b) * 1.3) ** 2 < gap ** 2 for a, b in taken): continue
        taken.append((x, y))
        if dense[i] < 5:                                  # thin ground: a few hills
            for dx, dy in ((0, 0), (11, 6), (-8, 9))[:int(rng.integers(2, 4))]:
                out.append(['h', round(x + dx, 1), round(y + dy, 1), round(float(rng.uniform(4.5, 6.5)), 1)])
            continue
        n = int(min(7, 3 + dense[i] // 6))
        big = float(rng.uniform(11, 15)) * (1 if tall is None else float(tall[int(y), int(x)]))
        for j, (dx, dy, f) in enumerate(((0, 0, 1.0), (-.7, .24, .7), (.72, .3, .74), (.14, .55, .55), (-.3, -.42, .66), (1.25, .55, .5), (-1.25, .5, .48))[:n]):
            h = big * f * rng.uniform(.88, 1.12)
            out.append(['M' if h > 12.5 else 'm', round(x + dx * big, 1), round(y + dy * big, 1), round(float(h), 1)])
    return out
