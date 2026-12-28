from atlas import draw

draw(__file__, "flow", "The first turn in a new mod", [
    ("you", "Make me a Hy-Brasil mod.", "No size specified"),
    ("tool", "plan --start mod", "Start the ledger in planning"),
    [("agent", "Ask about depth", "plan --depth ask records the stop"),
     ("agent", "Research in parallel", "legend, history, visual identity and precedents")],
    [("you", "Build it live", "record the answer with --user-said"),
     ("file", "research.md", "one fact, its source and where to use it")],
    ("agent", "Choose the first playable piece", "live keeps the first version small even if the whole plan is large"),
    [("tool", "Art route installed", "include a style sample in the plan"),
     ("bad", "No art route", "record the choice of tools or existing pictures")],
    ("file", "decisions.md", "Keep each answer and its origin")
], symbol="person")
