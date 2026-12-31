from atlas import draw

draw(__file__, "flow", "From source art to a picture the rig can use", [
    [("you", "Own art", "drawing or mod art"), ("file", "Research", "photos and plans")],
    ("file", "reference_sources", "empty list is refused"),
    ("agent", "Redraw for the pose", "front, arms out 30 degrees, hands empty"),
    ("agent", "Picture review", "one subject, full silhouette, separate parts, plain background, no board, no side sheet"),
    ("tool", "Paid model step", "only after a pass"),
], symbol="person")
