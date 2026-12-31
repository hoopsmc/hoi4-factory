from atlas import draw

draw(__file__, "flow", "Two skeletons, one limit", [
    [("tool", "Humanoid rig", "from Tripo"), ("tool", "Quadruped rig", "in Blender")],
    [("tool", "Added bones", "cloak, wing, weapon"), ("tool", "Saddle node", "on the mount")],
    ("game", "Shader limits", "50 bones, 4 weights a vertex"),
], symbol="page")
