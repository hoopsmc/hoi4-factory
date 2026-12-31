from atlas import draw

draw(__file__, "flow", "What the Blender stage writes", [
    ("tool", "Blender stage", "scale to vanilla, ground each clip"),
    [("file", "unit.mesh", "surface, skin, bones"), ("file", "six .anim", "samples per bone"), ("file", "three .dds", "colour, normal, specular")],
    ("tool", "Import again", "the written files open"),
    ("file", "registration.md", "the script blocks"),
], symbol="page")
