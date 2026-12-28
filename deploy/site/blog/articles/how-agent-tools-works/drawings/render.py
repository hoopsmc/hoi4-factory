from atlas import draw

draw(__file__, "tracks", "How the focus pictures are drawn", [
    ("The default inline view explains the layout without icons.", [
        ("tool", "Draw the grid", "Show coordinates and dot the links between alternatives and their child."),
        ("tool", "Outline defects", "Red marks hard defects. Amber marks other findings."),
        ("file", "Inline review", "An overview up to 1,500 pixels and up to five close-ups.")
    ]),
    ('With view set to "game", the engine draws the window from files.', [
        ("game", "Window layout", "Read nationalfocusview.gui and the bitmap font."),
        ("tool", "Sprite and texture", "Find GFX_synthetic_focus in the active .gfx files. Read synthetic_focus.png."),
        ("file", "Game view", "Draw the PNG and record each focus box in JSON.")
    ]),
    ("A missing label and a missing picture leave different evidence.", [
        ("file", "No translation", "The title key has no localised text."),
        ("tool", "Draw the key", "Keep the original name visible.")
    ]),
    ("", [
        ("bad", "Missing texture", "The engine cannot draw the sprite."),
        ("file", "Asset report", "Name the affected focuses in the diagnostic.")
    ]),
    ("For crops, use the default national tree render with PNG enabled.", [
        ("agent", "cropFocusIds", "Name up to 16 focuses."),
        ("tool", "Cut out the pixels", "Report an unknown ID explicitly."),
        ("file", "Crop manifest", "Keep the ID, bounds, image hash and diagnostics.")
    ])
], symbol="screen")
