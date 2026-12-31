from atlas import draw

draw(__file__, "tracks", "One clip, one or more states", [
    ("idle", [("file", "idle clip"), ("game", "idle, training")]),
    ("move", [("file", "move clip"), ("game", "move")]),
    ("attack, plays once", [("file", "attack clip"), ("game", "attack, support_attack")]),
    ("defend and retreat", [("file", "own clip each"), ("game", "defend, retreat")]),
    ("death, plays once", [("file", "death clip"), ("game", "death, infantry only")]),
], symbol="screen")
