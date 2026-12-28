from atlas import draw

draw(__file__, "tracks", "A saved request and a completed effect behave differently", [
    ("Save with a tint active, then reload with ground support", [
        ("file", "hse_ground_burned", "The state retains the flag and its value of 80."),
        ("game", "Load the save", "The state has the flag again."),
        ("tool", "Ground update", "The extender reads the flag and paints the ash again.")
    ]),
    ("Open the same save without the extender", [
        ("file", "Request remains", "Removing the loader leaves the saved flag in place."),
        ("game", "No ash", "There is no ground module to draw the tint."),
        ("tool", "Reinstall", "The tint can return if the flag is still present.")
    ]),
    ("Load a country after a battle reward", [
        ("file", "add_war_support = 0.01", "The mod already applied the effect."),
        ("game", "Country data", "The save carries the resulting war support."),
        ("game", "Reward remains", "Removing the extender does not subtract the point.")
    ]),
    ("Return to a campaign from before the change", [
        ("you", "Choose a backup", "Use a save from before the effect ran."),
        ("file", "Keep dependencies", "The save may still need the mod's map data and scripts.")
    ])
], symbol="page")
