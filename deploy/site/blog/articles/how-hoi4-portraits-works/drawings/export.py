from atlas import draw

draw(__file__, "flow", "One portrait, three files", [
    ("tool", "Optional background", "BiRefNet composite"),
    ("file", "Master PNG", "1024 x 1365"),
    ("tool", "Centre crop and resize", "Lanczos to 156 x 210"),
    [("file", "Game PNG", "156 x 210"), ("game", "DDS", "A8R8G8B8, no mips")],
], symbol="page")
