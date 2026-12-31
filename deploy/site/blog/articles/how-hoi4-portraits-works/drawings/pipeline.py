from atlas import Sheet


def gear(self, x, y, s=25):
    self.oval(x + s * .2, y + s * .2, s * .6, s * .6, "#7fa2ff", "#1c3470", 3)
    self.oval(x + s * .39, y + s * .39, s * .22, s * .22, "#7fa2ff", "#7fa2ff")
    for a, b, c, d in ((.5, .2, .5, 0), (.5, .8, .5, 1), (.2, .5, 0, .5), (.8, .5, 1, .5), (.29, .29, .15, .15), (.71, .71, .85, .85), (.71, .29, .85, .15), (.29, .71, .15, .85)):
        self.line([(x + s * a, y + s * b), (x + s * c, y + s * d)], "#7fa2ff", 3)


Sheet.gear = gear

for phone in (False, True):
    s = Sheet(__file__, phone, True)
    s.save = lambda: None
    s.routes([
    ("workflows", "Choose a graph", "person", [
        ("you", "Photo or prompt", "one, a folder, or text"),
        ("file", "Workflow", "four graphs")]),
    ("models", "Load the weights", "page", [
        ("file", "FLUX.2 Klein 9B", "full, FP8 or GGUF"),
        ("file", "LoRAs and helpers", "style, restore, detect")]),
    ("crop", "Frame the head", "gear", [
        ("tool", "Find the face", "two detectors"),
        ("tool", "Crop 3:4", "keeps headwear"),
        ("tool", "Upscale", "1024 x 1365")]),
    ("restore", "Restore the photo", "robot", [
        ("agent", "Adonis Base", "6 steps"),
        ("agent", "Adonis Post", "6 steps"),
        ("file", "Cached result", "reused if unchanged")]),
    ("style", "Paint it", "robot", [
        ("file", "Reference image", "keeps the face"),
        ("agent", "Style sampling", "4 steps, HOI4 LoRA"),
        ("file", "Three candidates", "three seeds")]),
    ("export", "Save", "page", [
        ("tool", "Background", "optional replace"),
        ("tool", "Resize", "to 156 x 210"),
        ("game", "PNGs and DDS", "in output folder")]),
])
    del s.save
    # The batch graph is its own run, so no arrow leads into it.
    s.y += 62
    s.page(2, s.y, 25)
    s.text(45, s.y, "7   Batch: a folder" if phone else "7   Batch: a folder through the same stages", 20 if phone else 25, "#d4ddff")
    s.y += 43
    nodes = [("file", "Input folder", "sorted by name"), ("tool", "One at a time", "same stages"), ("file", "batch_1, batch_2", "one folder a queue")]
    if phone:
        s.row(["batch.0", "batch.1"], nodes[:2], 32, False, True)
        s.y += 34
        s.row(["batch.2"], nodes[2:])
        s.arrow("batch.1", "batch.2", sides=("bottom", "top"))
    else:
        s.row(["batch.0", "batch.1", "batch.2"], nodes, 37, False, True)
    s.save()
