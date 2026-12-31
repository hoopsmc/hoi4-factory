from atlas import draw

draw(__file__, "routes", [
    ("install", "A manifest puts the kit in the mod folder", "page", [
        ("file", "Manifest", "127 components with file hashes"),
        ("you", "Your choice", "client and optional parts"),
        ("tool", "Setup", "writes the chosen files"),
        ("file", "CLAUDE.md", "rules and skill routing"),
        ("file", ".claude/", "skills, roles, hooks"),
        ("tool", ".tools/", "checks, gate, learning"),
        ("file", "Other clients", "generated copies"),
        ("file", "hoi4_wiki/", "64 reference pages")
    ]),
    ("skills", "A request opens the instructions it needs", "page", [
        ("you", "Task", "in your words"),
        ("agent", "Lead chat", "sees 42 descriptions"),
        ("file", "SKILL.md", "loaded when it fits"),
        ("file", "references/", "opened by phase"),
        ("file", "Worked example", "one complete case"),
        ("game", "Installed game", "one named precedent"),
        ("tool", "Write tool", "validates as it writes"),
        ("tool", "Render", "look before calling it done")
    ]),
    ("reference", "Game facts are searched", "screen", [
        ("agent", "Question", "asked through Agent Tools"),
        [("file", "Offline wiki", "hoi4_wiki/"),
         ("file", "Revision", "SOURCES.json")],
        [("game", "Game docs", "installed files"),
         ("game", "They win", "when the two differ")],
        ("agent", "Cited lines", "path and line span")
    ]),
    ("design", "A choice is designed, then tracked", "person", [
        ("you", "Answers", "direction and size"),
        ("file", "brief.md", "living design document"),
        ("file", "Feature spec", "docs/specs/"),
        ("file", "ledger.json", "one row per feature"),
        ("file", "Example", "one player choice"),
        ("file", "Mod wiki", "articles and register")
    ]),
    ("agents", "Specialists start with a written brief", "robot", [
        ("agent", "Lead chat", "writes common-base.md"),
        [("agent", "Builder A", "own files"),
         ("tool", "Quick check", "its own paths"),
         ("file", "Handoff", "files, open points")],
        [("agent", "Builder B", "own files"),
         ("tool", "Quick check", "its own paths"),
         ("file", "Handoff", "files, open points")],
        ("agent", "Auditor", "reads, cannot edit")
    ]),
    ("gate", "The gate decides whether work may stop", "screen", [
        ("tool", "Stop hook", "runs check.py gate"),
        [("file", "Locked plan", "ledger.lock.json"),
         ("file", "Evidence", "paths in the mod")],
        [("tool", "Static checks", "script, assets"),
         ("game", "Game test", "as you chose")],
        ("bad", "Verdict", "block, or let stop")
    ]),
    ("memory", "A correction stays for later sessions", "page", [
        ("you", "Correction", "or an error found twice"),
        ("tool", "learn.py note", "scans, caps, ids"),
        ("file", "lessons.md", "this mod"),
        ("file", "user.md", "your preferences"),
        ("tool", "Check rule", "bad and good sample"),
        ("file", "Kit candidate", "drafted issue"),
        ("tool", "Audit and test", "added to the kit"),
        ("file", "Next package", "reaches other mods")
    ])
])
