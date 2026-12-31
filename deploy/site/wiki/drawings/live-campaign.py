from _flow import flow

flow("live-campaign", [
    [("you", "hoi4-live play ITA \"goal\"", "new campaign, paused on day one")],
    [("file", "Run folder", "BRIEF.txt, plan in force")],
    "its line to the client",
    [("agent", "Agent", "plays the plan,", "answers updates"), ("tool", "Supervisor", "pauses at 15 min,", "ends at 45 min silent")],
    "goal, date or stop",
    [("game", "Game saved", "by its own Save"), ("file", "report.md", "reason, save,", "actions")],
    "play --continue",
    [("tool", "Next segment", "same plan and memory,", "older save refused")],
])
