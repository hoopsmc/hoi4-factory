from _flow import flow

flow("extender-module", [
    [("file", "src/<name>.rs", "copied from examples/module.rs,", "crate:: paths")],
    [("file", "Register", "src/lib.rs names the file,", "MODULES in src/modules.rs")],
    [("file", "Stub and test", "hse_feature_<name>.txt says no,", "test as tests/lines.rs")],
    [("you", "Edit docs/abilities.json", "add the ability by hand")],
    "python scripts/abilities.py",
    [("file", "docs/ABILITIES.md", "tables rewritten")],
    [("tool", "cargo build --release", "--locked (--examples, scene)", "target/release/winmm.dll")],
    [("tool", "Installer build", "cargo build --release --locked", "--manifest-path setup/Cargo.toml")],
    "python scripts/package.py",
    [("game", "dist/", "ZIP and installer")],
], end=("docs/ABILITIES.md",))
