from atlas import draw

draw(__file__, "sequence", "Two builders and a reader, none sharing a chat history", [
    ("agent", "Lead"), ("agent", "Builders"), ("agent", "Auditor")
], [
    (0, 1, "One brief each: ledger row, common-base.md, the files it owns, the check to run.", "agent"),
    (0, 1, "Include learn.py digest: your preferences and this mod's lessons.", "file"),
    (1, 0, "Files written, each acceptance line with where it is met.", "tool"),
    (1, 0, "Blocks for shared files, with file and place. Lessons they would save.", "file"),
    (0, 1, "Join the blocks. A fault goes back to the builder that owns it.", "agent"),
    (0, 2, "Intended experience, example state, play evidence. No verdict of the lead.", "agent"),
    (2, 0, "Finished, partial, blocked and design gaps, with file evidence.", "tool"),
    (2, 0, "The auditor is read-only: Write and Edit are switched off for it.", "bad")
])
