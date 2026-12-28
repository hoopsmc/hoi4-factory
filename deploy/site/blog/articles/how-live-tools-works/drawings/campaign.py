from atlas import draw

draw(__file__, "flow", "A Mac campaign with executor.core enabled", [
    ("you", "hoi4-live play", "Choose a country and goal. Supply a plan with --plan or use a matching shipped one."),
    [("file", "plan.json", "Match names to the live game. Keep reconciliation notes in reconcile.json."),
     ("agent", "BRIEF.txt", "The player agent reads the instructions and handles the opening.")],
    ("tool", "hoi4_snapshot", "Read the clock, queues, armies and alerts from one game hour."),
    [("tool", "Routine work", "An empty research slot needs an available technology."),
     ("agent", "Plan update", "The rolling planner checks how many research days remain per slot.")],
    [("game", "Assign work", "Try the next eligible technology in the plan."),
     ("file", "Below 60 days", "Propose more entries for research_path, subject to cooldown.")],
    [("tool", "Check the slot", "Confirm which technology actually started."),
     ("tool", "Check the patch", "Test the merged plan before replacing the old version.")],
    ("tool", "Set the pace", "Compare cycle time with the length of a game hour. Stay at or below speed.max, default 5."),
    ("game", "Keep playing?", "Go back for another snapshot while work continues. End at the goal or deadline by default.")
], loop=("r7c0", "r2c0"))
