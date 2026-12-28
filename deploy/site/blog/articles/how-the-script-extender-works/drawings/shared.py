from atlas import draw

draw(__file__, "tracks", "Shared rules stay off even if a trigger still says yes", [
    ("Normal startup before joining", [
        ("file", "Rule installed", "The game reads a positive feature answer at startup."),
        ("game", "Join a session", "The answer can stay positive after joining."),
        ("bad", "Rules off", "The extender sends no battle actions and ignores speed orders.")
    ]),
    ("Visual mode lasts for the whole launch", [
        ("you", "hse-shared.txt", "Put an empty file beside the game and restart."),
        ("file", "Fallback answers", "Trigger files stay unchanged. Insertions are limited to interface, gfx and localisation."),
        ("tool", "Return to normal", "Remove the file and restart, even for a private campaign.")
    ]),
    ("An ordinary event on every computer", [
        ("file", "State 64", "Set hse_ground_frost with value = 70 outside the feature check."),
        ("game", "Next hour", "Each computer reads the same state flag locally."),
        ("game", "70% frost", "The local map shows the tint even with fallback triggers.")
    ]),
    ("Multiplayer remains unverified", [
        ("you", "Match versions", "Use the same game, extender and mods on every computer."),
        ("bad", "Checksum risk", "Changes during file reads can give different checksums."),
        ("bad", "Still unverified", "Even matching checksums cannot establish that campaigns stay in sync.")
    ])
], symbol="person")
