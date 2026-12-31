from _flow import flow

flow("extender-land", [
    [("you", "Recipe .json", "name, owner, bounds, quiet,", "anchor, states in order")],
    [("tool", "py -3 scripts/land.py", "<recipe.json> --out <folder>")],
    [("file", "common/ and hse/", "effects, triggers, daily action,", "hse/land.txt")],
    "hse_land_sink_<name> = yes",
    [("tool", "Check the step to sink", "owner, control, divisions,", "population, buildings, resources")],
    [("game", "Passed", "hse_land_stage_<name>", "changes"), ("bad", "Refused", "hse_land_blocked_<name>", "is set")],
])
