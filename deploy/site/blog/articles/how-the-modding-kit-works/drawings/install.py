from atlas import draw

draw(__file__, "tracks", "One manifest decides how each file arrives and changes", [
    ("Every component names a source, a destination and the SHA-256 and size of each file.", [
        ("file", "core.skills", "source: skill folders"),
        ("tool", "Depends on", "core.agents"),
        ("file", "1,036 files", "each listed with its hash"),
        ("file", ".claude/skills/", "owned by the kit")
    ]),
    ("112 components: replace_if_unmodified. Checks, skills and most optional parts.", [
        ("file", "Installed file", "hash of the last package"),
        ("tool", "Compare", "has the file changed?"),
        ("you", "Then either", "unchanged: replaced\nedited: conflict review")
    ]),
    ("11 components: three_way_merge. CLAUDE.md is one of them.", [
        ("file", "Old template", "what was installed"),
        ("file", "New template", "the next package"),
        ("you", "Your file", "with your own lines"),
        ("tool", "Merge", "local additions preserved")
    ]),
    ("Optional parts carry their own markers in the instructions.", [
        ("you", "Tick a part", "Script Extender"),
        ("file", "Component", "workflow.script_\nextender"),
        ("tool", "Keep the block", "between START and END"),
        ("agent", "Skill routing", "names the skill")
    ])
])
