from kit import Drawing, KINDS, SOFT

# The work is parallel. The check that needs all three pieces comes last.
jobs = [
    ("map", "Map", "Which states touch?"),
    ("rule", "Script", "Who can sell a seat?"),
    ("art", "Art", "Which sign means sell?")
]
d = Drawing("branches", 1000)
d.person(67, 29, 48)
d.robot(222, 29, 48)
d.line([(126, 54), (210, 54)], SOFT)
d.box("lead", 0, 98, 314, 106, "One plan", "Agree on names and on\nwhat each change must do", "agent", 24, 19)
d.box("git", 0, 252, 314, 78, "A shared revision", "Start each copy here", "file", 22, 18)
d.arrow("lead", "git")
for i, (k, title, body) in enumerate(jobs):
    d.box(k, 382, 14 + i * 139, 266, 96, title, body, "agent", 23, 18)
    d.arrow([(320, 267 + i * 24), (376, 62 + i * 139)], kind="agent")
    d.arrow([(654, 62 + i * 139), (719, 81 + i * 33)], kind="file")
d.box("build", 724, 54, 272, 122, "Join the sources", "Rebuild one mod\nfrom all the changes", "tool", 23, 19)
d.box("play", 724, 244, 272, 112, "One game", "Open a decision and\nlook at the targets", "game", 24, 19)
d.arrow("build", "play")
d.save()

p = Drawing("branches-phone", 370)
p.box("lead", 2, 0, 366, 80, "One plan", "Agree on names and on what to test", "agent", 21, 17)
p.box("git", 2, 116, 366, 78, "A shared revision", "Start each copy here", "file", 21, 17)
p.arrow("lead", "git")
for i, (k, title, body) in enumerate(jobs):
    x = 1 + 124 * i
    short = ["Which states\ntouch?", "Who can\nsell a seat?", "Which sign\nmeans sell?"][i]
    p.box(k, x, 246, 118, 100, title, short, "agent", 20, 16)
    p.arrow([(137 + i * 48, 199), (x + 59, 241)], kind="agent")
    p.arrow([(x + 59, 351), (137 + i * 48, 393)], kind="file")
p.box("build", 2, 398, 366, 80, "Join the sources", "Rebuild one mod from all the changes", "tool", 21, 17)
p.box("play", 2, 514, 366, 80, "One game", "Open a decision and look at the targets", "game", 21, 17)
p.arrow("build", "play")
p.save()
