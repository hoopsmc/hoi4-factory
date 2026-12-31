"""Where the mountain signs stand: a few great peaks, chains which follow the ridges, small foothills around them."""
import numpy as np
from scipy import ndimage as ndi

def mountains(mount, height, inner, rng):
    """mount: mountain ground, height: the heightmap, inner: land away from the coast. Returns [kind, x, y, size]"""
    g = lambda s: ndi.gaussian_filter(height, s)
    tpi = g(1.5) - g(8)                                   # how far a point stands above its surroundings
    edge = ndi.distance_transform_edt(mount).astype(np.float32)
    ridge = tpi / (float(tpi[mount].std()) or 1) + np.minimum(edge, 12) / 6
    crest = ndi.gaussian_filter(ridge, .8)
    ys, xs = np.nonzero(mount & inner)
    order = np.argsort(-(crest[ys, xs] + rng.normal(0, .12, len(ys))))
    cand = list(zip(xs[order].tolist(), ys[order].tolist()))
    signs, cell, grid = [], 24, {}
    def clear(x, y, h, gap):
        """signs are wider than tall, so are the gaps between them"""
        for i in range(x // cell - 2, x // cell + 3):
            for j in range(y // cell - 2, y // cell + 3):
                for a, b, o in grid.get((i, j), ()):
                    r = (h + o) * gap
                    if ((x - a) / (r * 1.15)) ** 2 + ((y - b) / (r * .78)) ** 2 < 1: return False
        return True
    def put(kind, x, y, h):
        grid.setdefault((x // cell, y // cell), []).append((x, y, h)); signs.append([kind, int(x), int(y), round(float(h), 1)])
    peaks = []
    for x, y in cand:                                     # great peaks, far from one another
        if edge[y, x] >= 6 and all((x - a) ** 2 + (y - b) ** 2 > 46 ** 2 for a, b in peaks):
            peaks.append((x, y)); put('m', x, y, 12 + rng.random() * 2.5)
    top = float(np.percentile(crest[mount], 62))
    for x, y in cand:                                     # the chain along each ridge
        if crest[y, x] < top: break
        h = 5.6 + min(1, (crest[y, x] - top) / 3) * 2.8 + rng.normal(0, .4)
        if clear(x, y, h, .46): put('m', x, y, h)
    rest = cand[:]; rng.shuffle(rest)
    for x, y in rest:                                     # foothills, small and loose
        h = 3 + rng.random() * 1.4
        if clear(x, y, h, .92): put('m' if edge[y, x] > 2.5 else 'h', x, y, h)
    return signs
