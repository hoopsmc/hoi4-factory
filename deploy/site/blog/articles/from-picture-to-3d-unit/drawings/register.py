from atlas import draw

draw(__file__, "flow", "Each block names the next", [
    ("game", "Sub-unit", 'sprite = "axe_soldier"'),
    ("file", "entity", "axe_soldier_entity, states"),
    ("file", "pdxmesh", "mesh file, textures, animation ids"),
    [("file", "animation blocks", "name to .anim file"), ("file", ".mesh and .dds", "binary files")],
], symbol="page")
