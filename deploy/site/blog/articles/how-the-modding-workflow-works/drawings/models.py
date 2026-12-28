from atlas import draw

draw(__file__, "flow", "An optional unit model in Blender", [
    ("file", "Import a .mesh", "use a matching .gfx if textures are separate"),
    [("tool", "Geometry", "vertices, triangles and texture coordinates"),
     ("tool", "Armature", "bones, parents and vertex weights")],
    [("agent", "Look at the surface", "check the material and texture paths"),
     ("file", "Select the armature", "import the matching .anim clip")],
    ("tool", "Map Distance", "look at the posed model at game size"),
    ("tool", "Check for HOI4", "select the complete model and run the check"),
    [("game", "Ready to export", "write a copy, then reopen it"),
     ("bad", "Texture warning", "review the path and check again")],
], loop=("r5c1", "r4c0"), symbol="screen")
