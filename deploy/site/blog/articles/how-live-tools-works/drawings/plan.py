from atlas import draw

draw(__file__, "tracks", "Plan Sample fixture for GER, 1 January 1936", [
    ("Read the plan before running it", [
        ("file", "plan.json", "20 real minutes, 30 game days, one step into neighbouring content."),
        ("tool", "hoi4_test", "validate checks ids, tools and keyboard input. run takes the input lease."),
        ("file", "Mark the log", "Keep the earlier errors separate from new ones.")
    ]),
    ("C1 is a blocker. A failure here stops the run.", [
        ("tool", "Fire pls.1", "Send the event to GER."),
        ("game", "Read the window", "Check its id, translated title and two options."),
        ("game", "PASS", "Choose option a to close the event.")
    ]),
    ("C2 measures a change in political power", [
        ("tool", "Clear the flag", "Clear pls_rearm_chosen for GER and take a baseline."),
        ("game", "Fire pls.1 again", "Choose option a. Check the flag and read hoi4_economy."),
        ("game", "PASS", "Power rose by 50 within a tolerance of 1. Clear the flag again.")
    ]),
    ("C3 checks both earlier claims", [
        ("file", "error.log", "Read since the plan mark and look for lines from the mod's files."),
        ("game", "PASS", "No new line matched those files.")
    ]),
    ("C4 keeps the fixture report open", [
        ("file", "Screenshot", "Does the top of the event window show a picture?"),
        ("bad", "PENDING_LOOK", "The fixture ends with three passes and one image to judge."),
        ("agent", "Next step", "Inspect the image. Send verdict with claim, check, ok and note.")
    ])
])
