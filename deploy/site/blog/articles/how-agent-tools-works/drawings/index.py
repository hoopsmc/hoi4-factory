from atlas import draw

draw(__file__, "flow", "What a lookup can prove about synthetic_root", [
    ("agent", "hoi4.source_lookup", "Request synthetic_root with references."),
    ("tool", "Read the indexed files", "Find the root and its use by synthetic_mandate. Keep the scan revision."),
    [("file", "Definition", "The root focus declares synthetic_root."),
     ("file", "Reference", "The next focus names it in a prerequisite.")],
    [("tool", "Where?", "Record the file, line range and load order."),
     ("tool", "Who uses it?", "Keep the line that names the root.")],
    ("tool", "Fetch the selected source", "Does its SHA-256 still match the scan?"),
    [("file", "Same bytes", "Show the source lines with the result."),
     ("bad", "Changed file", "Reject the stale read. Scan again.")],
], loop=("r5c1", "r1c0"), symbol="page")
