from atlas import draw

draw(__file__, "tracks", "Choose a source for the question", [
    ("Can the native reader attach?", [
        ("game", "1.20.3.0.bb4c", "Check the executable as well as the menu checksum 9926."),
        ("tool", "Identify the build", "Use the Mac UUID or Windows CodeView id."),
        ("bad", "Unknown build", "Return unsupported_build before attaching.")
    ]),
    ("Which event is open on a supported build?", [
        ("file", "Build table", "The Mac runtime uses the table generated for this build."),
        ("tool", "Read a field", "If its location is unknown, return unsupported_field."),
        ("game", "Known fields", "An open event can supply its id, title and options.")
    ]),
    ("Where is the date on a Windows screen?", [
        ("tool", "hoi4_ocr", "At 1080p try the region [1620, 6, 170, 28]."),
        ("game", "white_text", "Keep white letters against the busy map."),
        ("file", "Text and boxes", "Positions are pixels inside the game window.")
    ]),
    ("Did the script write a new error?", [
        ("tool", "hoi4_logs", "Set a mark before the action."),
        ("file", "error.log", "Read lines added since the mark. Check for truncation."),
        ("agent", "Interpret the gap", "A clean search covers only the lines and terms checked.")
    ])
], symbol="screen")
