from atlas import draw

draw(__file__, "flow", "One queue of the batch graph", [
    ("file", "Input folder", "rescanned on every queue"),
    ("tool", "List", "by name, EXIF rotation applied"),
    ("agent", "Each photo", "crop, restore, style"),
    ("file", "batch_N", "both size folders, DDS"),
], symbol="page")
