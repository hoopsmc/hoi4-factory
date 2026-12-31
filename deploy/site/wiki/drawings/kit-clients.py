from _flow import flow

flow("kit-clients", [
    [("file", "Sources", "CLAUDE.md, .claude/skills/,", ".claude/agents/*.md")],
    "sync/generators.py",
    [("file", "AGENTS.md", "instructions"), ("file", "skills", ".agents/, .qoder/,", ".grok/, .kiro/ ..."), ("file", "subagents", ".codex/, .cursor/,", ".opencode/ ...")],
    "--check",
    [("game", "exit 0", "up to date"), ("bad", "exit 1", "out of date"), ("bad", "exit 2", "could not run")],
])
