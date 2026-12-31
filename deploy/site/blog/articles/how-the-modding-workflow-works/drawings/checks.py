from atlas import draw

draw(__file__, "tracks", "Five different answers from the same folder", [
    ("Script validity", [("file", "Effect body", "a command with a target"),
                         ("tool", "script_validate", "look up the command and its scope"),
                         ("bad", "Wrong scope", "move the effect or change the target")]),
    ("What a player can read", [("file", "Focus positions", "coordinates and icons"),
                              ("tool", "focus_render", "draw the branches"),
                              ("agent", "Inspect the image", "find an overlap or clipped name")]),
    ("A number the simulator can evaluate", [("file", "Start and steps", "state plus an effect"),
                                            ("tool", "mechanic_test", "compare the assertion with the result"),
                                            ("game", "Decided", "passed or failed, with a report")]),
    ("The Veil in the island run", [("file", "Starting value 80", "expect 82 after one month"),
                                 ("bad", "Unresolved", "no assertion passed or failed"),
                                 ("agent", "Try it in HOI4", "read the value after the same rule")]),
    ("Before anyone hears it is ready", [("file", "Ledger and files", "as they are now"),
                                        ("tool", "gate --ready", "every open row and check"),
                                        ("agent", "A fresh stamp", "stale after the next edit")])
])
