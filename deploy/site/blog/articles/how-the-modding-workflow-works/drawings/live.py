from atlas import draw

draw(__file__, "sequence", "What the island test actually observed", [
    ("agent", "Script"), ("game", "HOI4"), ("file", "Record")
], [
    (0, 1, "Load the country with tag HYB", "agent"),
    (1, 2, "The history file reports an unknown effect", "bad"),
    (0, 1, "Run the monthly rule with the Veil at 80", "agent"),
    (1, 2, "First change to 82", "game"),
    (2, 0, "Return the log lines to the writer for repair", "file"),
    (0, 1, "Start again with the revised country history", "agent"),
    (1, 2, "The army is present on the second load", "game"),
    (0, 1, "In a later test call the action behind Lift", "agent"),
    (1, 2, "The window shows 70 and a shorter bar", "game")
])
