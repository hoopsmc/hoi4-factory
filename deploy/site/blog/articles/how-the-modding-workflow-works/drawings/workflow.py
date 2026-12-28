from atlas import draw

draw(__file__, "routes", [
    ("scope", "Set the size of the mod", "person", [
        ("you", "One sentence", "Make me a Hy-Brasil mod."),
        [("agent", "Read the folder", "new world or addition?"),
         ("tool", "Setup", "which tools can the client call?")],
        [("agent", "Ask about depth", "quick, live, solid or thorough"),
         ("you", "Choose live", "play a small country early")],
        ("file", "Planning", "research notes and a ledger")
    ]),
    ("plan", "Give the island a rule", "island", [
        ("agent", "Research", "four helpers"),
        [("file", "The legend", "an island seen every seven years"),
         ("agent", "Directions", "the Veil, a refuge or a fraud"),
         ("you", "Pick the Veil", "the island can fade")],
        [("tool", "Look up script", "base game examples"),
         ("agent", "Sketch the rule", "a number changes each month"),
         ("file", "Plan the view", "a bar and a button")],
        ("file", "Vision", "what can the player change?")
    ]),
    ("writing", "Agree on names before splitting the work", "page", [
        ("file", "Ledger", "features depend on other features"),
        ("tool", "Add land", "coast, provinces and states"),
        ("bad", "No owner yet", "state 1084 needs a country"),
        ("agent", "Country", "HYB, capital and history"),
        ("file", "Shared names", "ids and variables"),
        ("agent", "Assign files", "one writer per feature")
    ]),
    ("assets", "Build independent parts together", "robot", [
        ("file", "Common base", "names, style and state ids"),
        [("agent", "Focus tree", "branches and rewards"),
         ("agent", "Events", "choices call effects"),
         ("file", "Localisation", "keys become text")],
        [("agent", "Art brief", "the channel on the flag"),
         ("tool", "Imagegen", "three TGA sizes"),
         ("agent", "Blind review", "could it be any island?")],
        ("agent", "Join the files", "match every reference")
    ]),
    ("models", "Choose how a unit appears", "screen", [
        ("agent", "Unit art", "does it need a new model?"),
        [("file", "Hy-Brasil", "existing soldiers and ships"),
         ("game", "Base game", "use the usual models")],
        [("tool", "Blender Tools", "mesh and skeleton"),
         ("tool", "Preview", "import the exported copy")],
        ("file", "Mod folder", "the chosen unit graphics")
    ]),
    ("checks", "Find what the files can prove", "page", [
        ("file", "New files", "script and art"),
        [("tool", "Validate script", "commands and scopes"),
         ("tool", "Render", "tree and window layout"),
         ("agent", "Read the result", "fix a missing sprite")],
        [("tool", "Mechanic test", "start the Veil at 80"),
         ("bad", "Unresolved", "zero passed, zero failed"),
         ("file", "Open claim", "check 82 in the game")],
        ("agent", "Test plan", "state, action and expected change")
    ]),
    ("live", "Observe the game and repeat the same test", "screen", [
        ("game", "Load HYB", "start a new country"),
        [("game", "Monthly rule", "the Veil reaches 82"),
         ("game", "Lift on a later load", "82 becomes 70"),
         ("file", "Pictures", "compare value and bar")],
        [("file", "error.log", "oob inside an if"),
         ("agent", "Repair history", "write set_oob"),
         ("game", "Load again", "the army appears")],
        ("file", "Evidence", "match each result to a claim")
    ]),
    ("learn", "Turn the repair into a rule for every country", "robot", [
        ("bad", "One bad line", "oob inside a condition"),
        ("agent", "Reduce it", "keep the enclosing block"),
        ("file", "Test fixture", "also try a date block"),
        ("tool", "Start rules", "inspect the parent key"),
        ("bad", "Flag the if", "give the file and line"),
        ("game", "Next mod", "catch it before launch")
    ])
], destinations={f"assets.{key}": "writing" for key in ("in", "a0", "a1", "a2", "out")})
