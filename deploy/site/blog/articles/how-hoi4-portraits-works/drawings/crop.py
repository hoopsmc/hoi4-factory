from atlas import Sheet


def gear(self, x, y, s=25):
    self.oval(x + s * .2, y + s * .2, s * .6, s * .6, "#7fa2ff", "#1c3470", 3)
    self.oval(x + s * .39, y + s * .39, s * .22, s * .22, "#7fa2ff", "#7fa2ff")
    for a, b, c, d in ((.5, .2, .5, 0), (.5, .8, .5, 1), (.2, .5, 0, .5), (.8, .5, 1, .5), (.29, .29, .15, .15), (.71, .71, .85, .85), (.71, .29, .85, .15), (.29, .71, .15, .85)):
        self.line([(x + s * a, y + s * b), (x + s * c, y + s * d)], "#7fa2ff", 3)


Sheet.gear = gear

for phone in (False, True):
    s = Sheet(__file__, phone)
    s.label("How the crop box is found", "gear")
    nodes = [("tool", "MediaPipe face", "0.45 or more skips YuNet"),
             ("tool", "YuNet fallback", "only below 0.45"),
             ("tool", "Face box", "the best scoring face"),
             ("tool", "3:4 box, 512 x 683", "mask keeps hat, zoom sets body"),
             ("tool", "RealESRGAN x2", "then 1024 x 1365")]
    for i, node in enumerate(nodes):
        s.y += 35 if i else 0
        s.row([f"n{i}"], [node], margin=18 if phone else 164)
        if i:
            s.arrow(f"n{i - 1}", f"n{i}", sides=("bottom", "top"))
    x, y, w, h = s.spots["n0"]
    ex, ey, ew, eh = s.spots["n2"]
    edge = x + w + (16 if phone else 50)
    s.arrow([(x + w + 4, y + h / 2), (edge, y + h / 2), (edge, ey + eh / 2), (ex + ew + 4, ey + eh / 2)], kind="tool", dash=True)
    s.e[-1]["roundness"] = None
    s.save()
