from atlas import draw

draw(__file__, "tracks", "How a later root changes the file list", [
    ("First build the list of roots in load order.", [
        ("game", "Base files", "Start at the game root."),
        ("game", "DLC folders", "Sort by ID, then folder name for a tie."),
        ("file", "Dependencies", "Read each dependency's descriptor."),
        ("file", "Mod", "Apply its own rules last.")
    ]),
    ("An installed expansion can supply artwork.", [
        ("file", "includeGameDlc", "On by default. Search dlc and integrated_dlc."),
        ("tool", "Find a descriptor", "Look for dlcNNN.dlc inside a direct child folder."),
        ("game", "Read-only layer", "Read loose files. Archives stay packed.")
    ]),
    ("Two roots contain interface/icons.gfx.", [
        ("file", "Earlier file", "The game defines two sprites in it."),
        ("file", "Later file", "The mod supplies one sprite at that path."),
        ("tool", "One active file", "The second game sprite also disappears from this file.")
    ]),
    ("A folder rule can hide files even when their names differ.", [
        ("file", "descriptor.mod", 'replace_path = "gfx/loadingscreens"'),
        ("tool", "Unload the folder", "Hide earlier files below this path."),
        ("file", "Keep later files", "The mod can supply a new set of pictures.")
    ])
])
