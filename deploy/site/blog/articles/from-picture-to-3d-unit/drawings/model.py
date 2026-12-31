from atlas import draw

draw(__file__, "flow", "Two measurements before the rig", [
    ("file", "Reviewed picture", "one PNG"),
    ("tool", "Generate model", "textured"),
    [("tool", "Span", "width over height, limit 1/10"), ("tool", "Proportions", "four legs only, limit 3/10")],
    ("agent", "Result", "pass, or make the model again"),
    ("tool", "Rig", "auto rig, Blender for four legs"),
], loop=("r3c0", "r1c0"))
