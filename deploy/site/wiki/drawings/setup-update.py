from _flow import flow

flow("setup-update", [
    [("file", "base", "as installed,", "from the lock"), ("you", "local", "the file in", "your mod"), ("tool", "incoming", "the new", "package file")],
    "compared per file",
    [("plain", "Result per file", "local = base: replaced after review",
      "incoming = base: your edit stays", "local = incoming: lock refreshed",
      "both differ: Keep, Use new, Merge,", "Keep both or Skip")],
])
