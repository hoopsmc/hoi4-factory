from atlas import draw

draw(__file__, "flow", "Checks, a fresh look, then the game", [
    ("tool", "File checks", "a named fault goes to repair_unit.py"),
    ("tool", "Render sheets", "6 views, a frame every half second"),
    ("agent", "Fresh reviewer", "pass needs no defect at all"),
    ("tool", "wire_unit.py", "writes the script blocks"),
    ("game", "Next launch", "idle, move, fight"),
], loop=("r2c0", "r0c0"), symbol="screen")
