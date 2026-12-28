from atlas import draw

draw(__file__, "routes", [
    ("startup", "The loader checks the game build", "screen", [
        ("game", "Local winmm.dll", "forward calls to Windows"),
        [("tool", "Known build", "the digest matches"),
         ("tool", "Check support", "test each module"),
         ("game", "Startup", "read edits in memory")],
        [("bad", "Unknown build", "the digest differs"),
         ("tool", "Modules off", "skip all extensions"),
         ("file", "Startup", "read original files")],
        ("game", "Mod scripts", "read the feature answers")
    ]),
    ("switches", "Each ability has its own switch", "page", [
        ("file", "Trigger file", "the mod supplies a default"),
        [("tool", "Installed", "answer yes on read"),
         ("game", "Feature branch", "ask for a map tint")],
        [("file", "Unavailable", "keep always = no"),
         ("game", "Else branch", "run the mod's fallback")],
        ("game", "Campaign", "battle support has its own check")
    ]),
    ("battle", "A land battle reports each side separately", "person", [
        ("tool", "Battles active", "time advances in solo play"),
        ("game", "Battle starts", "report each country once"),
        ("file", "ROOT", "the country receiving the action"),
        ("file", "FROM", "its first enemy"),
        ("file", "FROM.FROM", "the state under attack"),
        ("game", "Battle ends", "send won or lost by side"),
        ("file", "Winner's effect", "the mod chooses a reward"),
        ("game", "State effect", "script can also mark the ground")
    ]),
    ("ground", "A state flag requests a coat of ash", "island", [
        ("file", "Burned flag", "value = 80"),
        ("game", "Next hour", "read the state's flags"),
        ("tool", "Check for glow", "a glow takes priority"),
        ("tool", "Tint order", "burned wins over frost"),
        ("game", "Ash", "80% tint without a glow"),
        ("game", "Terrain", "the land type stays the same"),
        ("file", "Clear the flag", "remove the request"),
        ("tool", "Refresh", "show any remaining tint")
    ]),
    ("window", "Two mods change one alert window", "screen", [
        ("file", "alerts.gui", "both mods name this file"),
        [("file", "First mod", "select the red glow"),
         ("tool", "move 4 3", "shift its position"),
         ("game", "New position", "keep the first move")],
        [("file", "Second mod", "select the same glow"),
         ("tool", "set scale = 0.8", "shrink the glow"),
         ("game", "New size", "keep the new scale")],
        ("game", "One window", "read both changes together")
    ]),
    ("saves", "The save keeps requests and results", "page", [
        ("you", "Save the game", "after the battle"),
        [("file", "State flag", "keep the ash request"),
         ("game", "Reload", "restore the flag"),
         ("tool", "Ground active", "paint the state again")],
        [("file", "War support", "keep the reward"),
         ("game", "Reload", "restore the country"),
         ("game", "Reward stays", "even without the extender")],
        ("you", "Change playset", "keep the required map and mods")
    ]),
    ("shared", "Shared games turn off rules", "person", [
        ("you", "Before joining", "restart after solo play"),
        [("tool", "Normal launch", "read startup answers"),
         ("file", "A rule says yes", "the module installed"),
         ("bad", "Shared game", "the rule stays idle")],
        [("file", "Visual mode", "hse-shared.txt"),
         ("file", "Triggers", "keep fallback answers"),
         ("game", "Local colour", "read existing flags")],
        ("bad", "Unverified", "matching checksums cannot prove sync")
    ])
])
