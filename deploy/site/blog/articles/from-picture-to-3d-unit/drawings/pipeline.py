from atlas import draw

draw(__file__, "routes", [
    ("picture", "Reference picture", "person", [
        ("you", "Art and research", "sources listed"),
        ("agent", "3D-ready pose", "front view, empty hands"),
        ("file", "Reviewed PNG", "one subject")]),
    ("model", "Model generation", "robot", [
        ("tool", "Tripo or Meshy", "textured model"),
        ("file", "GLB export", "model and maps"),
        ("tool", "Span check", "against the picture")]),
    ("rig", "Rig", "page", [
        ("tool", "Auto rig", "at Tripo, or in Blender for four legs"),
        ("file", "Skeleton", "Mixamo names on two legs")]),
    ("clips", "Animations", "screen", [
        ("tool", "Candidates", "presets, text or Blender"),
        ("file", "Rigged export", "all candidates"),
        ("agent", "Measure and pick", "one clip per role")]),
    ("mesh", "Intake and scale", "page", [
        ("tool", "Intake", "bones renamed"),
        ("tool", "Blender stage", "extra chains"),
        ("game", "Vanilla size", "infantry 7.35 tall")]),
    ("maps", "Textures", "page", [
        ("file", "Provider maps", "colour, normal, roughness"),
        ("tool", "Repack", "PdxMeshAdvanced channels"),
        ("file", "Three DDS", "DXT5 with mips")]),
    ("export", "Export", "page", [
        ("file", ".mesh and .anim", "one .anim per role"),
        ("tool", "Import again", "the files load")]),
    ("test", "Checks and review", "screen", [
        ("tool", "File checks", "with free repairs"),
        ("agent", "Fresh reviewer", "render sheets")]),
    ("register", "Script files", "page", [
        ("file", "pdxmesh", "mesh, maps, clip ids"),
        ("file", "animation", "one per .anim"),
        ("file", "entity", "states and scale"),
        ("game", "In the game", "next launch")]),
])
