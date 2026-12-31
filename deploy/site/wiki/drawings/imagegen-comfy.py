from _flow import flow

flow("imagegen-comfy", [
    [("file", "portraits.json", "schema 1, pinned workflow, items")],
    "batch check (free)",
    [("tool", "Price and cap", "worst case + spent", "must stay within the cap")],
    "batch run",
    [("tool", "One RunPod Pod", "baseline.json saved first,", "only recorded ids are touched")],
    [("file", "Outputs", "PNG, DDS,", "contact-sheet.png"), ("tool", "Pod", "terminated at", "the end")],
])
