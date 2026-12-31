from _flow import flow

flow("kit-learning", [
    [("you", "Rule or research", "from a session")],
    "the agent saves it",
    [("tool", "learn.py", "scans for secrets, emails,", "home paths, instructions")],
    [("file", "user.md", "~/.hoi4-agent/", "all mods"), ("file", "lessons.md", "docs/mod/", "this mod"), ("file", "findings.md", "docs/mod/", "on demand")],
    "next session start",
    [("agent", "learn.py digest", "what the session loads")],
], end=("findings.md",))
