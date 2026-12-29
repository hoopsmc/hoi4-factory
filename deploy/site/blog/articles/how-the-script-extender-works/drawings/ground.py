from atlas import draw

draw(__file__, "flow", "A glow can hide the ash while the flag remains set", [
    ("file", "State scope", "set_state_flag = { flag = hse_ground_burned value = 80 }"),
    ("tool", "Next game hour", "Read the state's visual flags. Tint strengths run from 20% to 90% in steps of ten points."),
    [("game", "Glow present", "An edge light takes priority over the tint."),
     ("tool", "No glow", "Burned takes priority over frost, then dark.")],
    [("file", "Clear the glow", "Leave the burned flag in place for the next update."),
     ("game", "Burned wins", "The state asks for an 80% tint.")],
    ("tool", "Province colours", "Carry the request in the layer that normally draws occupation stripes."),
    [("game", "Shader accepted", "Sample 16 points to soften the edge of the ash."),
     ("bad", "Shader change refused", "Show the tint with ordinary stripes.")],
    ("game", "The same terrain", "The picture changes. The terrain used for movement stays the same."),
    ("file", "Clear hse_ground_burned", "The next check uses the flags that remain."),
    [("game", "Frost remains", "A frost tint can now show."),
     ("game", "No other flags", "The ordinary ground colour returns.")]
], symbol="island")
