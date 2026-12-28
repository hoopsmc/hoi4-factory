from atlas import draw

draw(__file__, "tracks", "Mac supervisor defaults and recovery", [
    ("Before each input", [
        ("tool", "Check geometry", "Windowed, 1920 × 1080, UI scale 1.0."),
        ("bad", "Wrong window", "Refuse input if the game is behind another window."),
        ("you", "Restore focus", "Bring the game forward and check the current state.")
    ]),
    ("A permission or password prompt appears", [
        ("bad", "Block input", "Leave the system dialog untouched."),
        ("you", "Resolve the prompt", "The supervisor reports it to the player."),
        ("bad", "Still open after 5 min", "End the run with system_dialog.")
    ]),
    ("No player call, measured in real time", [
        ("tool", "7 min 30 s", "Queue wake_player with reason idle."),
        ("tool", "15 minutes", "Stop the executor and pause a running game."),
        ("bad", "45 minutes", "End the run as player_silent if silence continues.")
    ]),
    ("A call arrives during the idle pause", [
        ("agent", "Reset the timer", "Turn the executor back on."),
        ("game", "Resume if allowed", "Lift only the supervisor's idle pause. Respect an explicit pause.")
    ]),
    ("Change the timers in settings.json", [
        ("file", "idle_pause_minutes", "Set 0 to disable the idle pause."),
        ("file", "player_silent_minutes", "The silence limit is independent. Set 0 to disable it.")
    ]),
    ("Stop by choice", [
        ("you", "hoi4-live stop", "Leave the game running."),
        ("tool", "Close the run", "Switch off the executor, release the lease and write the report.")
    ])
], symbol="person")
