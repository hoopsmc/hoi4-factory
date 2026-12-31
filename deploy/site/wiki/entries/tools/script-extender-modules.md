[HOI4 Script Extender](/wiki/tools/script-extender) · v0.2.0 · [Writing a module](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/MODULES.md)

Ask first whether a module is needed. A changed window needs only [insertions](/wiki/tools/script-extender-insertions), and a reaction often needs only an existing [moment](/wiki/tools/script-extender-moments).

## Add a module

1. Copy `examples/module.rs` to `src/<name>.rs`, name it in `src/lib.rs` and add it to `MODULES` in `src/modules.rs`. Its trigger is `hse_feature_<name>`.
2. Add the stub trigger to a demo mod. It answers no.
3. Write a test that works on a small stand-in of the game data.
4. Add the ability to `docs/abilities.json` and run `python scripts/abilities.py`.

A module acts only in the game time, keeps nothing a save should know, does nothing without its flag and, when it is a rule, does nothing outside single player.

## Build

On Windows with Rust, the Visual Studio build tools and Python 3, run from a checkout

```powershell
cargo build --release --locked --examples
cargo build --release --locked --features scene
python scripts/package.py
```

The DLL is in `target/release/` and the ZIP and installer in `dist/`. `cargo build --release --no-default-features` makes a small build with triggers, insertions and native parts only.

## Native parts

A mod can ship `hse/native/<name>.hsn` with a library beside it, made with `py scripts/make_native.py <hoi4.exe> <changed.exe> <name>.hsn`. Only parts whose SHA-256 was given at build time through `HSE_NATIVE` load, and the released extender knows none. Native code runs with the rights of the player, so review it before allowing it. See [the interface guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/INTERFACE.md#native-parts).
