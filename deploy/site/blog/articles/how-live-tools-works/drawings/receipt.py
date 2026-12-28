from atlas import draw

draw(__file__, "tracks", "How the Mac journal closes an order", [
    ("Before the first click", [
        ("agent", "Fresh request_id", "Name one action and its target."),
        ("file", "Dispatching", "Write the intent to game-actions.jsonl and sync it to disk."),
        ("tool", "Send input once", "Read the fields the order can change. Ignore drift elsewhere.")
    ]),
    ("The requested effect is clear", [
        ("tool", "Compare the target", "For research, inspect the assigned slot."),
        ("game", "Verified", "The requested technology is now in that slot.")
    ]),
    ("The effect is absent", [
        ("tool", "Unchanged", "The state proves that the order did nothing."),
        ("file", "NotApplied", "Record that the effect is absent.")
    ]),
    ("A different outcome has settled", [
        ("game", "Mismatch", "The observed result conflicts with the target."),
        ("bad", "Diverged", "Keep the discrepancy for the caller.")
    ]),
    ("The evidence is incomplete", [
        ("tool", "Read only", "Poll every 100 ms for up to 3 seconds."),
        ("bad", "Unconfirmed", "If still uncertain, close this request."),
        ("agent", "Read again", "Check the live state before considering a fresh order.")
    ]),
    ("The server stopped between intent and result", [
        ("bad", "Open intent", "Block related input for up to 10 seconds."),
        ("file", "Next different request", "Close the old intent as Unconfirmed once the limit passes."),
        ("tool", "No replay", "A later result from the original call may still arrive.")
    ])
])
