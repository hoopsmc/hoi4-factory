from _flow import flow

flow("setup-install", [
    [("file", "Mod folder", "descriptor.mod, instructions,", "skills, client config, Git state")],
    "read only scan",
    [("tool", "Plan", "every path classed against", "base, local and incoming")],
    "Start installation",
    [("file", "Transaction", ".hoi4-mod-setup/transactions/<id>/", "journal.json, plan.json, backups/<id>/")],
    "apply, verify",
    [("file", "install.lock.json", "owned files, hashes,", "choices, versions")],
    "after the lock is written",
    [("tool", "Checks", ".tools/check.py setup", "20 minute limit")],
])
