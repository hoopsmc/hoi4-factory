from atlas import draw

draw(__file__, "sequence", "One flag at three game sizes", [
    ("agent", "Writer"), ("tool", "Imagegen"), ("agent", "Reader")
], [
    (0, 1, "Flag for HYB, with a channel through a bronze disc", "agent"),
    (1, 0, "Large image and the resized flag", "tool"),
    (0, 2, "Show the flag as X without its brief", "file"),
    (2, 0, "The emblem could belong to another country", "bad"),
    (0, 1, "Revise the design and render it again", "agent"),
    (1, 0, "TGA files at 82 × 52, 41 × 26 and 10 × 7", "tool"),
    (0, 2, "Show the revision as X without the brief", "file"),
    (2, 0, "Still too generic. Keep the art task open", "bad")
])
