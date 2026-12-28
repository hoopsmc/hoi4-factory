from atlas import draw

draw(__file__, "flow", "When an early answer can still be reversed", [
    ("agent", "hoi4.focus_rewrite", "Choose an existing national tree by relativePath and treeId."),
    ("tool", 'layoutMode = "compact"', "Import the existing plan. Keep its rewards and prerequisites."),
    [("file", "Movable", "compactFocusIds selects the branch to repair."),
     ("file", "Fixed", "pinnedFocusIds holds anchors still.")],
    ("tool", "Choose a valid improvement", "Reject worse spacing or extra crossings. If none qualifies, keep the coordinates."),
    ("file", "For a changed source", "Record the transaction, then replace the files."),
    ("agent", "answerBeforeCheck = true", "The early reply carries a jobId. The workspace lock stays held."),
    ("tool", "hoi4.job_inspect", "Follow that job through the after-edit check."),
    [("file", "Check passed", "Read the full rewrite result."),
     ("bad", "Check failed", "Restore the earlier files and report the reversal.")],
], symbol="page")
