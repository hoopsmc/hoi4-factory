from _flow import flow

flow("imagegen-packs", [
    [("file", "Another mod", "path given to --from-mod")],
    "pack derive <name>",
    [("tool", ".hoi4-imagegen/packs/<name>/", "pack.toml, derive.json,", "<family>/*_ref_<n>.png")],
    "pack validate, style_pack",
    [("agent", "Calls with one batch name", "batches/<batch>.json", "rebuilt after every step")],
    "review page",
    [("you", "<batch>.picks.json", "pick or regenerate")],
    "batch <batch> --apply-picks",
    [("game", "All entries current", "file renamed to", ".picks.applied-<time>"), ("bad", "One entry stale", "stale_pick,", "nothing applied")],
])
