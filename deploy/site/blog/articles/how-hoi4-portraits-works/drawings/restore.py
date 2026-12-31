from atlas import Sheet

for phone in (False, True):
    s = Sheet(__file__, phone)
    s.label("Two passes, a cache and a switch", "robot")
    nodes = [("file", "Prepared portrait", "1024 x 1365"),
             ("you", "Switch", "off takes the bypass"),
             ("agent", "Adonis Base", "reads it at 1.7 MP, eta 0.8"),
             ("agent", "Adonis Post", "reference: Base output, eta 0.5"),
             ("tool", "Cache", "SHA-256 of graph and photo"),
             ("file", "To the style stage", "restored or prepared")]
    for i, node in enumerate(nodes):
        s.y += 35 if i else 0
        s.row([f"n{i}"], [node], margin=14 if phone else 164)
        if i:
            s.arrow(f"n{i - 1}", f"n{i}", sides=("bottom", "top"))
    x, y, w, h = s.spots["n1"]
    ex, ey, ew, eh = s.spots["n5"]
    edge = x + w + (12 if phone else 50)
    s.arrow([(x + w + 4, y + h / 2), (edge, y + h / 2), (edge, ey + eh / 2), (ex + ew + 4, ey + eh / 2)], kind="you", dash=True)
    s.e[-1]["roundness"] = None
    s.save()
