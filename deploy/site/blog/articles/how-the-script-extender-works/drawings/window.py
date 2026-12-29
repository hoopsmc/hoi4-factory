from atlas import draw

draw(__file__, "flow", "Two edits can share the same named element", [
    ("file", "hse/insertions/", "Each unpacked mod supplies a text file. The extender orders the mods by descriptor name and dependencies."),
    ("file", "file interface/alerts.gui", "Both edits use the same path through the window.\nof global_alerticon_window\nof red_alert_glow"),
    [("file", "Mod A", "move 4 3"),
     ("file", "Mod B", "set scale = 0.8")],
    [("tool", "Position", "Add 4 to x and 3 to y."),
     ("tool", "Scale", "Give the glow a scale of 0.8.")],
    ("game", "One read of alerts.gui", "Valid edits move and shrink the glow. Two other cases can leave a change out."),
    [("bad", "A later move differs", "Keep the first move and count the conflicting piece as missing."),
     ("bad", "A file has bad syntax", "Skip that insertion file and log the line number.")]
], symbol="screen")
