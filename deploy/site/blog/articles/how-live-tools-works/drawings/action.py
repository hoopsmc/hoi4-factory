from atlas import draw

draw(__file__, "sequence", "One focus order through ordinary Mac input", [
    ("agent", "Agent"), ("tool", "Runtime"), ("game", "Game")
], [
    (0, 1, "hoi4_focus_available asks which focuses can start now.", "agent"),
    (1, 0, "Return eligibility without opening the tree.", "tool"),
    (0, 1, "hoi4_focus_start takes the focus key. The campaign server supplies request_id and lease_token.", "agent"),
    (1, 2, "Check the game window and whether politics is open.", "tool"),
    (2, 1, "If the window is behind another app, refuse input.", "bad"),
    (1, 2, "After recording intent, use the shortcut if needed. Open the focus tree.", "tool"),
    (2, 1, "Read the live tree and the position of the requested node.", "game"),
    (1, 2, "Drag the tree if needed. Click the visible node.", "tool"),
    (2, 1, "Check that the selected detail window belongs to that focus.", "game"),
    (1, 2, "Press Start in that window.", "tool"),
    (2, 1, "Read the active focus from the country's progress.", "game"),
    (1, 0, "Verify only if the active id matches. Completion comes later.", "tool")
])
