from atlas import draw

draw(__file__, "flow", "From the design document to a review of play", [
    ("file", "docs/mod/brief.md", "goals, scarce resources, how systems affect each other"),
    ("file", "Feature spec in docs/specs/", "effects, timing, AI, exceptions, assets"),
    ("file", "Acceptance line in ledger.json", "a starting position, an action, a result the player can see"),
    [("file", "Mod wiki article", "changed pages, or why none change"),
     ("agent", "Feature builder", "gets the cue, the choice and the example")],
    ("agent", "Completion auditor", "traces the choice from the first cue to the outcome"),
    [("game", "Worth playing", "say what made it so"),
     ("bad", "Dull or a chore", "point, cause, responsible role, one repair")],
], loop=("r5c1", "r3c1"), symbol="person")
