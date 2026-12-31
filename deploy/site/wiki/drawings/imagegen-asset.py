from _flow import flow

flow("imagegen-asset", [
    [("agent", "Plan (free)", "hoi4.image_icon", "returns plan_id and cost")],
    "approve + idempotency_key",
    [("tool", "Generate", "candidate iron_pact.steel_gate-v1", "written to ledger.jsonl")],
    [("tool", "Process", "exact canvas, v1-p1")],
    [("tool", "Validate + preview", "GFX- checks, vanilla match,", "sheet beside vanilla")],
    [("you", "Review", "family questions, approval_id")],
    "approval_id",
    [("game", "Install", ".dds in gfx/ and sprite entry", "in gfx_handoff.md or .gfx")],
])
