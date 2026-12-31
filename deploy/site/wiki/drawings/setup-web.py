from _flow import flow

flow("setup-web", [
    [("you", "Description", "or a dropped mod folder,", "read into browser memory")],
    "folder: scanned in a Worker",
    [("tool", "Setup assistant", "gets the description or", "a scan summary")],
    "one exact commit",
    [("file", "GitHub", "hoi4-mod-setup.manifest.json,", "selected files, SHA-256 checked")],
    [("you", "Review", "keep, replace, merge,", "rename or skip")],
    "Download",
    [("file", "ZIP built in the tab", "existing mod: <id>-setup.zip with",
      "HOI4_MOD_SETUP_CHANGES.md and", ".hoi4-mod-setup/install.lock.json", "new mod: <id>.zip with <id>.mod")],
])
