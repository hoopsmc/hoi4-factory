[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Platforms](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/PLATFORMS.md)

The abilities of the extender exist only in the Windows x64 version of the game. For the native Linux and macOS games there is a small tool that changes files of one mod before the game starts.

| Download | For | Contents |
|---|---|---|
| `HOI4-Script-Extender-Setup.exe` | Windows x64 | The installer |
| `hoi4-script-extender-0.4.0-windows-x64.zip` | Windows x64 | `winmm.dll`, examples and documentation |
| `hoi4-script-extender-0.4.0-linux-macos-portable.zip` | Linux and macOS | The Python tool |
| `SHA256SUMS.txt` | All | Checksums |

## A mod that uses the extender on Linux and macOS

Each `hse_` trigger says no there and the on-actions never run. A mod with a proper `else` plays its ordinary version. A save from a Windows computer keeps its flags, and they do nothing.

Running the Windows game under Proton with the Windows `winmm.dll` has not been tried. Treat it as unsupported.

## The portable tool

It needs Python 3.9 or newer and nothing else. It takes one unpacked mod and writes a second, local mod with the changed files. The game folder and the original mod stay as they are.

It can apply [insertions](/wiki/tools/script-extender-insertions) to windows in `interface/*.gui` and to the mod’s own scripted effects. It cannot change shaders, combine several mods or add anything while the game runs.

1. Back up your saves and close the game and the launcher.
2. Look up which files in `hse/insertions/` the author recommends for the portable tool.
3. Run the tool with your own paths and a new folder for the result.

```
python3 portable.py --game "/path/to/Hearts of Iron IV" --mod "/path/to/mod" --recipe window.txt --out prepared
```

Repeat `--recipe` for more files. Without it all `.txt` recipes are used. Recipes that end in `.portable` change scripted effects and run only when you name them. If a match is missing or ambiguous, compare the versions of the game, the mod and the recipe first.

Use the result for solo play. Shared games are untested, and changed files can alter the checksum. The [instructions in the download](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/portable/README.md) continue from there, with a small example that needs no game.
