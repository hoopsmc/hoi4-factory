from atlas import draw

draw(__file__, "tracks", "Reading the synthetic tree on two axes", [
    ("Follow the prerequisite chain in the sample source.", [
        ("file", "synthetic_root", "Column 14, row 0"),
        ("file", "synthetic_mandate", "Column 14, row 1"),
        ("file", "synthetic_route_hub", "Column 14, row 2")
    ]),
    ("A separate example shows why the braces matter.", [
        ("file", "First block", "focus = A and focus = B occur together."),
        ("tool", "Second block", "It names C alone."),
        ("agent", "Required", "Complete A or B, and also C.")
    ]),
    ("Check the positions even if every ID resolves.", [
        ("tool", "H2", "Is each prerequisite on an earlier row?"),
        ("tool", "H3", "On one row, leave at least two columns between centres."),
        ("bad", "Blocked layout", "A parent below its child or overlapping plaques can block the layout.")
    ]),
    ("Pass the old layout as previous after a repair.", [
        ("file", "layoutDelta", "Compare the verdicts and the list of moved focuses."),
        ("tool", "unmovedHash", "Check the group that stayed in place."),
        ("agent", "Check the links", "Compare prerequisite and exclusion hashes separately.")
    ])
])
