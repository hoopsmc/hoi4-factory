from atlas import draw

draw(__file__, "tracks", "Where a correction goes and what enforces it", [
    ("A rule you state", [
        ("you", "Your message", "from now on, never do X"),
        ("tool", "Stop hook", "asks once if nothing was saved"),
        ("tool", "learn.py note", "refuses secrets, emails, home paths"),
        ("file", "user.md or lessons.md", "1,500 or 2,500 characters")
    ]),
    ("A rule a program can test", [
        ("file", "forbid: or require:", "a regular expression and a file glob"),
        ("file", "--bad and --good", "one sample each"),
        ("tool", "Test the rule", "must flag bad and pass good"),
        ("bad", "LESSON-RULE", "file and line in check.py")
    ]),
    ("A commit rule", [
        ("you", "Run this before commits", "a kit command"),
        ("file", "run: rule", "saved by the prompt hook"),
        ("tool", "PreToolUse hook", "sees git commit"),
        ("bad", "Commit refused", "until the command ran")
    ]),
    ("A fault every mod could have", [
        ("file", "Kit candidate", "no mod names"),
        ("you", "You file it", "the agent never posts"),
        ("tool", "Rule and test", "in the kit's audits"),
        ("file", "Release", "installed by update")
    ])
])
