[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Writing a module](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/MODULES.md)

A changed window needs only [insertions](/wiki/tools/script-extender-insertions), and a reaction often needs only an existing [moment](/wiki/tools/script-extender-moments).

## Add a module

1. Copy `examples/module.rs` to `src/<name>.rs`, name it in `src/lib.rs` and add it to `MODULES` in `src/modules.rs`. Its trigger is `hse_feature_<name>`. Write `crate::` in place of `winmm::`, make `install` and `uninstall` `pub`, and leave out `BELL` and `main`.
2. Add the stub trigger to a demo mod. It answers no.
3. Write a test that works on a small stand-in of the game data.
4. Add the ability to `docs/abilities.json` and run `python scripts/abilities.py`.

A module acts only in the game time, keeps nothing a save should know, does nothing without its flag and, when it is a rule, does nothing outside single player.

## Build

On Windows with Rust, the Visual Studio build tools and Python 3, run from a checkout

```powershell
cargo build --release --locked --examples
$env:CARGO_PROFILE_RELEASE_PANIC='unwind'
cargo build --release --locked --features scene,lua
cargo build --release --locked --manifest-path setup/Cargo.toml
python scripts/package.py
```

The DLL is in `target/release/` and the ZIP and installer in `dist/`. `cargo build --release --no-default-features` makes a small build with triggers, insertions and native parts only.

## Native parts

A mod can ship `hse/native/<name>.hsn` with a library beside it, made with `py scripts/make_native.py <hoi4.exe> <changed.exe> <name>.hsn`. Only parts whose SHA-256 was given at build time through `HSE_NATIVE` load, and the released extender knows none. Native code runs with the rights of the player, so review it before allowing it. See [the interface guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/INTERFACE.md#native-parts).

## Build variables

| Variable | Sets |
|---|---|
| `HSE_NATIVE` | SHA-256 of the native parts that may load |
| `HSE_COMPANY`, `HSE_PRODUCT`, `HSE_ABOUT` | publisher, name and description in the file details, with `HSE_RC` |
| `HSE_RC` | path of `rc.exe` from the Windows SDK |
| `HSE_TERMS` | licence texts of the small build |
| `HSE_TITLE` | installer name shown by Windows |
| `HSE_MODS` | folder of mods the installer also puts in place |
| `HSE_DLL` | the `winmm.dll` the installer carries |

A native part names the exact game build it was made for and stays off in any other. A second part at the same call needs `--chain`, and only over a call registered in this run with the same original check. Files a part's library writes without a folder go to the player's `logs`. Files it reads are looked for beside the library and then in the active mods.

![A module file is added to the library and module list, gets a stub and test, is documented, built and packaged](/img/wiki/tools/flow-extender-module.png "From the example file to the installer.")
