from atlas import draw

draw(__file__, "routes", [
    ("layers", "The files in use", "page", [
        ("you", "Workspace", "Choose the game and mod roots."),
        ("game", "Base game", "Read the original files."),
        ("game", "Installed DLC", "Sort by internal ID."),
        ("file", "Dependencies", "Load these before the mod."),
        ("file", "Your mod", "Read descriptor.mod."),
        ("tool", "Folder rule", "Apply each root's replace_path."),
        ("tool", "Same path?", "The later file wins."),
        ("file", "Scan revision", "Identify this set of files and contents.")
    ]),
    ("index", "Focus definitions and references", "robot", [
        ("tool", "Read scripts", "Walk the parsed blocks."),
        [("file", "Definition", "A focus declares its ID."),
         ("tool", "Locate it", "Keep its file and lines."),
         ("tool", "Check priority", "Which definition is active?")],
        [("file", "Reference", "A prerequisite names the ID."),
         ("tool", "Locate the use", "Keep the referring line."),
         ("bad", "Missing target?", "Flag an unresolved name.")],
        ("agent", "Look up the ID", "Read definitions and uses together.")
    ]),
    ("inspect", "Prerequisites and positions", "screen", [
        ("tool", "Import a tree", "Read its plan from source."),
        [("file", "Prerequisites", "Group alternatives."),
         ("tool", "Check links", "Do the targets exist?"),
         ("file", "Structure", "Read validation.passed.")],
        [("file", "Coordinates", "Resolve relative positions."),
         ("tool", "Check space", "Do plaques overlap?"),
         ("file", "Layout", "Read the verdict and scorecard.")],
        ("agent", "Pick a branch", "Which defect needs a closer look?")
    ]),
    ("render", "Two pictures from the same tree", "screen", [
        ("agent", "Request a render", "Use the default views."),
        [("tool", "Schematic", "Plot nodes on a grid."),
         ("tool", "Mark problems", "Outline failing focuses."),
         ("file", "Inline pictures", "Overview and close-ups")],
        [("tool", "Game view", "Use the shipped engine."),
         ("game", "Draw assets", "Place icons and titles."),
         ("file", "PNG", "List missing art in the report.")],
        ("you", "Review", "Which branches should move?")
    ]),
    ("rewrite", "A branch edit and its checks", "page", [
        ("agent", "Compact mode", "Select movable IDs."),
        ("file", "Pin anchors", "Keep their coordinates."),
        ("tool", "Try layouts", "Compare spacing and links."),
        ("tool", "Better fit?", "Keep the old layout if none qualifies."),
        ("file", "Changed plan", "Journal the edit before replacing files."),
        ("tool", "Check the edit", "Read the changed workspace."),
        ("bad", "Failure?", "Restore the earlier files if the check fails."),
        ("agent", "Inspect again", "Compare with the previous layout.")
    ]),
    ("jobs", "Background jobs and results", "robot", [
        ("agent", "Request a task", "Run a mechanic test in the background."),
        [("file", "Task handle", "Keep it across a disconnect."),
         ("agent", "Reconnect", "Use the same identity."),
         ("agent", "Poll again", "Ask for the current status.")],
        [("tool", "Worker", "Reuse a warm process if possible."),
         ("tool", "Run the test", "Interpret the declared steps."),
         ("file", "Save outcome", "Keep the report or execution failure.")],
        ("tool", "Modern tasks", "Read the terminal reply in tasks/get.")
    ]),
    ("unresolved", "Checking a single payment", "page", [
        ("file", "Test report", "Read the trace for a cost of 3."),
        [("tool", "Known writes", "Count deductions."),
         ("tool", "Check amounts", "One debit of 3 and a net loss of 3?"),
         ("file", "Decidable", "Pass or fail the assertion.")],
        [("bad", "Unknown writes", "An effect may change any balance."),
         ("bad", "Missing proof", "The final state is uncertain."),
         ("file", "Unresolved", "Find the step that lost certainty.")],
        ("agent", "Next test", "Fix the effect or supply missing state and rerun.")
    ])
])
