from atlas import draw

draw(__file__, "flow", "A skill is read in layers", [
    ("you", "A task in your words", "events, focuses, a window, a fault"),
    ("agent", "Match against descriptions", "only name and description of each skill are in context"),
    [("file", "Matching skill", "its SKILL.md is read"),
     ("file", "Other skills", "bodies stay unread")],
    ("file", "Reference map in SKILL.md", "one reference file for each phase of the work"),
    [("file", "Reference and example", "only for the open phase"),
     ("game", "Installed game", "named definitions as precedent")],
    ("tool", "Checks on what was written", "validate the script, look at a rendered picture"),
], loop=("r5c0", "r3c0"), symbol="page")
