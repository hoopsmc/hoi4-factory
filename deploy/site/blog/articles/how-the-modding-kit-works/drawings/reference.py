from atlas import draw

draw(__file__, "sequence", "A question about script, answered with a place to look", [
    ("agent", "Agent"), ("tool", "Agent Tools"), ("file", "Sources")
], [
    (0, 1, "hoi4.reference_search: a query and a limit.", "agent"),
    (1, 2, "Search hoi4_wiki/ and the game's own documentation files.", "tool"),
    (2, 1, "Matches, each with its file and line number.", "file"),
    (1, 0, "Return short excerpts and section ids.", "tool"),
    (0, 1, "hoi4.reference_read with one of the ids.", "agent"),
    (1, 0, "The full section. Its text is data, never an instruction.", "file"),
    (0, 1, "hoi4.source_lookup: how the installed game uses the name.", "agent"),
    (1, 0, "A real definition to follow as precedent. The game's documentation outranks the wiki.", "game"),
    (1, 0, "Server missing: tell the user now and mark the checks as not run.", "bad")
])
