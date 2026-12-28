from atlas import draw

draw(__file__, "routes", [
    ("sources", "Reading the running game", "screen", [
        ("you", "Ask a question", "What is open in my game?"),
        [("tool", "Native reader", "identify the running build"),
         ("game", "Build 9926", "use its own field table"),
         ("tool", "Read the event", "id, title and choices")],
        [("tool", "Other sources", "check the visible window"),
         ("game", "Screen", "capture the event panel"),
         ("file", "Logs", "look for new script errors")],
        ("agent", "Compare", "which facts are current?")
    ]),
    ("action", "Start a national focus on macOS", "robot", [
        ("agent", "Choose a goal", "which focus comes next?"),
        ("tool", "Eligibility", "can it start now?"),
        ("tool", "Input lease", "one controller at a time"),
        ("file", "Record intent", "give the order a fresh id"),
        ("game", "Politics", "open the focus tree"),
        ("tool", "Find the node", "pan until it is visible"),
        ("game", "Start", "select the node and confirm"),
        ("tool", "Read back", "which focus is active?")
    ]),
    ("receipt", "Checking the result of an order", "page", [
        ("tool", "Compare", "check the requested effect"),
        [("game", "Clear result", "the right focus is active"),
         ("file", "Verified", "record the match")],
        [("bad", "Still unclear", "read again for up to 3 s"),
         ("bad", "Unconfirmed", "if doubt remains")],
        ("file", "Journal", "keep the result with its id")
    ]),
    ("plan", "Test a mod using the sample fixture", "page", [
        ("you", "Test mode", "start with tests enabled"),
        [("file", "Written plan", "claims C1 to C4"),
         ("tool", "Check ids", "find event pls.1"),
         ("game", "Try option a", "read the flag and power")],
        [("file", "Changed files", "derive claims from a diff"),
         ("tool", "Check tools", "can the server test them?"),
         ("game", "Open the event", "check title and choices")],
        ("file", "Report", "verdict and gaps in coverage")
    ]),
    ("campaign", "Steer a campaign in play mode", "robot", [
        ("you", "Pick a country", "give the agent a goal"),
        ("file", "Standing plan", "queues and priorities"),
        ("tool", "Reconcile", "match names to the game"),
        ("game", "One game hour", "read a snapshot"),
        ("tool", "Executor", "find work that is due"),
        ("game", "Fill a slot", "start available research"),
        ("agent", "Watch changes", "is the queue running low?"),
        ("file", "Revise", "check the patch for the next turn")
    ]),
    ("platforms", "Windows and Mac commands", "screen", [
        ("you", "Load a mod", "choose the host"),
        [("tool", "Windows", "Python desktop server"),
         ("tool", "Read a date", "hoi4_memory"),
         ("game", "Advance", "hoi4_advance")],
        [("tool", "macOS", "native runtime"),
         ("tool", "Read a date", "hoi4_overview"),
         ("game", "Wait for a date", "hoi4_wait_for")],
        ("agent", "Check results", "compare the new game date")
    ]),
    ("limits", "When the Mac supervisor intervenes", "person", [
        ("tool", "Watch the run", "track time and focus"),
        [("bad", "Agent silent", "send a wake signal"),
         ("tool", "15 minutes", "pause a running game"),
         ("agent", "Agent returns", "lift the idle pause")],
        [("bad", "Focus lost", "refuse input"),
         ("you", "Return to play", "bring the game forward"),
         ("tool", "Check again", "verify the target window")],
        ("game", "Resume work", "read the current state")
    ])
])
