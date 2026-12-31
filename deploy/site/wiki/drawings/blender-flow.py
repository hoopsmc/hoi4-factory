from _flow import flow

flow("blender-flow", [
    [("file", ".mesh", "model"), ("file", ".gfx", "textures"), ("file", ".anim", "clips")],
    "File, Import",
    [("tool", "Blender scene", "meshes, armature, locator", "empties, actions")],
    "Check for HOI4",
    [("tool", "Checks", "bones, weights, loose vertices,", "scale, texture paths")],
    [("game", "Passed", "export writes a copy"), ("bad", "Blocking error", "nothing written")],
])
