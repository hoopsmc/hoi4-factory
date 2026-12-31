from kit import Drawing

S = [("idea", "1  First sentence", "a new idea, or a mod\nyou already have", "you"),
     ("plan", "2  Ask and plan", "brief, canon and\ntestable features", "agent"),
     ("setup", "3  Setup", "prepares the mod\nafter you approve", "tool"),
     ("task", "4  A task", "the agent builds on\nits own branch", "agent"),
     ("review", "5  Checks, review", "you approve, change\nor reject", "you"),
     ("game", "6  Running game", "the feature is tried\non your own PC", "game"),
     ("shop", "7  Workshop", "a release with text\nand pictures", "game")]

d = Drawing("factory-way", 640)
W, H = 192, 116
at = [(0, 0), (224, 0), (448, 0), (448, 164), (224, 164), (0, 164), (0, 328)]
for (k, t, b, c), (x, y) in zip(S, at):
    d.box(k, x, y, W, H, t, b, c, z=20)
for a, b in zip(S, S[1:]):
    d.arrow(a[0], b[0])
d.box("back", 224, 328, W, H, "Upkeep", "player reports, new\ngame versions", "you", z=20)
d.arrow("shop", "back")
d.arrow([(422, 386), (520, 380), (544, 340), (544, 286)], kind="agent", dash=True)
d.text(556, 340, "new tasks", 18, "#b79bff")
d.save()

p = Drawing("factory-way-phone", 370)
for i, (k, t, b, c) in enumerate(S + [("back", "Upkeep", "player reports and new\ngame versions", "you")]):
    p.box(k, 0, i * 126, 300, 92, t, b, c, z=20)
for a, b in zip(S, S[1:] + [("back",)]):
    p.arrow(a[0], b[0], sides=("bottom", "top"))
p.arrow([(306, 928), (350, 900), (356, 660), (350, 440), (307, 424)], kind="agent", dash=True)
p.save()
