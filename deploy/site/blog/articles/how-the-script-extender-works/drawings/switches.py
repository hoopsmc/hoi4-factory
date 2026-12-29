from atlas import draw

draw(__file__, "flow", "The mod ships a working answer for an absent module", [
    ("file", "common/scripted_triggers", "Ship hse_feature_ground.txt unchanged in the unpacked mod."),
    ("file", "hse_feature_ground", "The file contains hidden_trigger = { always = no }."),
    [("tool", "Ground installed", "On a normal launch the extender changes the answer as the game reads it."),
     ("bad", "Ground absent", "A failed module check leaves the original answer in place.")],
    [("game", "Yes", "The mod can set a colour flag in state scope."),
     ("game", "No", "The mod's else block can give an ordinary event effect.")],
    ("file", "hse_feature_battles", "The separate battle trigger reports its own installation. Ground support tells you nothing about it."),
    [("game", "Installed", "A land battle can send the mod an action in solo play."),
     ("bad", "Unavailable", "The battle action stays idle. Other modules can still run.")]
], symbol="page")
