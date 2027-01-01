"""Where the mountain signs stand. A named range is one chain along its line with its name running on it; the great
ranges of the Cold Lands and of the south-east are broader and higher than the Great Wall; other mountain ground holds
short ridges. Kinds: M a great snow peak, m a peak, h a foothill."""
import math
import numpy as np
from collections import deque
from scipy import ndimage as ndi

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

def wave(line, rng, sway):
    """a drawn line is never straight: push it sideways in two slow swells"""
    q = resample(line, 1.0, 21)
    v = np.gradient(q, axis=0); v /= np.hypot(*v.T)[:, None] + 1e-9
    t = np.arange(len(q)) / 60
    off = sway * (np.sin(t * 1.3 + rng.uniform(0, 6)) * .7 + np.sin(t * 2.9 + rng.uniform(0, 6)) * .35) * np.minimum(1, np.minimum(t, t[::-1]))
    return q + np.stack([-v[:, 1], v[:, 0]], 1) * off[:, None]

WALL = ((0, .36, .7, 1.6), (-.5, .5, .5, .95), (.5, .5, .5, .95))
GREAT = ((0, .4, .75, 1.6), (-.55, .55, .55, 1.0), (.55, .55, .55, 1.0), (-1.05, .8, .3, .6), (1.05, .8, .3, .6))
THIN = ((0, .5, .7, 1.4), (-.55, .9, .4, .7), (.55, .9, .4, .7))

def chain(line, rng, inner, base=14.0, rows=WALL, taper=.55, gaps=(), kind=None):
    """one range on a line: a crest of overlapping peaks of very unequal size, smaller ones close on both flanks.
    taper: size at the two ends. gaps: points where a pass cuts clean through. Returns signs [kind, x, y, height]."""
    q = resample(line, 1.0, 15)
    H, W = inner.shape
    out = []
    def normal(k):
        v = q[min(k + 8, len(q) - 1)] - q[max(k - 8, 0)]; v = v / (np.hypot(*v) or 1)
        n = np.array([-v[1], v[0]])
        return n if n[0] >= 0 else -n
    #   offset (in base heights), step (in units of the base), size, spread of size
    for off, step, lo, hi in rows:
        t = float(rng.random()) * 3
        while t < len(q):
            k = int(t)
            end = min(k, len(q) - 1 - k) / (len(q) - 1)
            h = base * min(1, taper + end * 4) * rng.uniform(lo, hi)
            p = q[k] + normal(k) * (off * base + rng.normal(0, base * .13))
            x, y = float(p[0]), float(p[1]) + h * .32
            t += base * step * rng.uniform(.8, 1.2)
            if not (0 <= x < W and 0 <= y < H) or not inner[int(min(y, H - 1)), int(x)]: continue
            if any(abs(x - a) < 48 and y - h * .85 < b + 8 and y > b - 8 for a, b in gaps): continue     # a notch, no wider
            out.append([kind or ('M' if h >= base * .72 else 'm'), round(x, 1), round(y, 1), round(float(h), 1)])
    return out

def ridges(mount, inner, rng, cell=150):
    """mountain ground without a name: short ridges which follow the lie of each massif, none like the next"""
    mount = mount.copy(); mount[:, :24] = mount[:, -24:] = False          # the rim of the chart is no range
    lab, n = ndi.label(ndi.binary_opening(mount, iterations=3))
    yy, xx = np.mgrid[0:mount.shape[0], 0:mount.shape[1]]
    part = np.where(lab > 0, lab * 1000 + (yy // cell) * 40 + (xx + (yy // cell % 2) * cell // 2) // cell, 0)
    ids, inv = np.unique(part, return_inverse=True)
    inv = inv.reshape(part.shape)
    out = []
    for i, sl in enumerate(ndi.find_objects(inv + 1)):
        if ids[i] == 0 or sl is None: continue
        ys, xs = np.nonzero(inv[sl] == i)
        area = len(ys)
        if area < 260: continue
        c = np.array([xs.mean() + sl[1].start, ys.mean() + sl[0].start])
        val, vec = np.linalg.eigh(np.cov(np.stack([xs, ys])))
        u, v = vec[:, 1], vec[:, 0]
        half = min(math.sqrt(val[1]) * 1.4, 60)
        bend = rng.uniform(-.35, .35) * half
        line = [c - u * half, c + v * bend, c + u * half]
        out += chain(line, rng, inner, base=8.5 + min(area / 2500, 3.5) * rng.uniform(.6, 1.15), rows=THIN, taper=.6)
    return out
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
    lean = v[0] / (np.hypot(*v) or 1)          # left to right; a line near upright reads upward
    if lean < -.3 or (abs(lean) <= .3 and v[1] > 0): q = q[::-1]
    n = len(q)
    # equal steps, a space between words counts as one step
    a, b = lo * (n - 1), hi * (n - 1)
    wide = [dict(I=.55, M=1.3, W=1.35, J=.7).get(c, 1.0) for c in text]     # letters keep even gaps, not even steps
    at = np.cumsum(wide) - np.array(wide) / 2
    step = min((b - a) / max(at[-1] - at[0], 1), size * 2.2 * fill)
    start = (a + b) / 2 - step * (at[0] + at[-1]) / 2
    out = []
    for i, c in enumerate(text):
        if c == ' ': continue
        k = int(min(max(start + at[i] * step, 0), n - 1))
        d = q[min(k + int(size), n - 1)] - q[max(k - int(size), 0)]
        out.append([c, round(float(q[k][0]), 1), round(float(q[k][1]), 1), round(float(np.arctan2(d[1], d[0])), 3)])
    return out

def reading(line, smooth):
    """a thing's line as its name runs on it: smoothed, left to right, a line near upright upward"""
    q = resample(line, 6.0, smooth)
    v = q[-1] - q[0]
    lean = v[0] / (np.hypot(*v) or 1)
    if lean < -.3 or (abs(lean) <= .3 and v[1] > 0): q = q[::-1]
    return q.round(1).tolist()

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

