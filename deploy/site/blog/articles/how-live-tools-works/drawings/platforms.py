from atlas import draw

draw(__file__, "tracks", "Two routes to a running game on build 9926", [
    ("Windows  /  hoi4-live", [
        ("you", "Load a playset", "Start a single-player game with the mod enabled."),
        ("tool", "Python server", "Ask hoi4_memory for overview. The native reader checks the build."),
        ("game", "Player and date", "Read both without moving the mouse.")
    ]),
    ("Windows  /  when native reads are unavailable", [
        ("file", "Other sources", "hoi4_state can use daily telemetry and a plain-text save."),
        ("tool", "Optional top bar", "Read the visible screen for current values."),
        ("agent", "Compare dates", "A save may be older than today's figures. Check each section.")
    ]),
    ("macOS  /  hoi4-live-play", [
        ("you", "Start or load", "Choose the country the plan expects."),
        ("tool", "Attach", "Verify the process owner, executable and build. Save the identity in session.json."),
        ("game", "Check again", "Each read checks the identity so a reused process id cannot select another game.")
    ]),
    ("What an open event lets the agent do", [
        ("tool", "Windows", "hoi4_memory with query events lists open events."),
        ("agent", "Compare with Mac", "The Mac runtime can also list open events."),
        ("bad", "Mac limit on 9926", "event_choose cannot locate the option buttons.")
    ])
], symbol="screen")
