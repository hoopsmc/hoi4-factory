from atlas import draw

draw(__file__, "tracks", "The local loader forwards multimedia calls to Windows", [
    ("Windows x64 at startup", [
        ("game", "Game folder", "The game loads the local winmm.dll."),
        ("tool", "Loader", "Forward multimedia calls to the system library."),
        ("file", "Build check", "Compare the game's SHA-256 digest with the supported one.")
    ]),
    ("A match for the Steam open beta", [
        ("game", "1.20.3.0.bb4c", "Build 9926 matches the expected digest."),
        ("tool", "Module checks", "Install each ability that passes its own checks."),
        ("game", "File reads", "The game sees edits while reading. The originals stay on disk.")
    ]),
    ("An unknown build", [
        ("bad", "No match", "The loader skips all extensions."),
        ("file", "Original triggers", "The mod's fallback answers reach the game."),
        ("game", "Ordinary script", "The mod can still run its own alternative effects.")
    ]),
    ("An explicit switch for the whole launch", [
        ("you", "hse-disabled.txt", "Place this file beside the game and restart."),
        ("tool", "Extender off", "Nothing is installed until you remove the file.")
    ])
], symbol="screen")
