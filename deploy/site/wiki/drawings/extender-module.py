from _flow import flow

flow("extender-module", [
    [("file", "src/<name>.rs", "copied from", "examples/module.rs")],
    [("file", "src/lib.rs", "name the file"), ("file", "src/modules.rs", "entry in MODULES")],
    [("file", "Stub trigger", "hse_feature_<name>.txt", "answers no"), ("file", "Test", "stand-in game data,", "as tests/lines.rs")],
    "python scripts/abilities.py",
    [("file", "docs/abilities.json", "the new ability")],
    "cargo build --release",
    [("tool", "target/release/", "the DLL")],
    "python scripts/package.py",
    [("game", "dist/", "ZIP and installer")],
])
