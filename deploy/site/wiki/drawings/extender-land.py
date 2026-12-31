from _flow import flow

flow("extender-land", [
    [("you", "land.json", "name, owner, bounds, quiet,", "anchor, states in order")],
    "py -3 scripts/land.py --out",
    [("file", "common/ and hse/", "effects, triggers, daily action,", "hse/land.txt")],
    "hse_land_rise_<name> = yes",
    [("tool", "Check the step", "owner, control, divisions,", "population, buildings, resources")],
    [("game", "Passed", "hse_land_stage_<name>", "changes"), ("bad", "Refused", "hse_land_blocked_<name>", "is set")],
])
