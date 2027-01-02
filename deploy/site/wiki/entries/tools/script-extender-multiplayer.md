[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Multiplayer](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/MULTIPLAYER.md)

Multiplayer is **unverified**. Use the same game version, mods and extender build on every computer. For a session you must rely on, remove the extender everywhere and use a mod that works without it.

The game compares files in `common`, `events`, `history` and `map`. A normal launch can change what it reads from them, so players can get different checksums. A matching checksum does not show that both will simulate identically.

## Visual mode

Put an empty `hse-shared.txt` beside `hoi4.exe` and restart. Trigger files stay unchanged and insertions are limited to `interface`, `gfx` and `localisation`. The setting lasts for the whole process. Remove the file and restart to go back.

| Runs | Stays off |
|---|---|
| Ground colours, pulse, frost, darkness and light | Borders, terrain, closed states, land in stages |
| Water colours, cursor light, weather pictures | Speed and pause orders |
| Your date text and window changes | All `hse_on_` actions |
| | Films, camera, campaign memory, Lua, unit orders, messages |

In a normal launch the host alone can ask for a pause while a window is open, with `hse_pause_hold`. In visual mode and for the other players it stays off. This has not been tried in a real shared session.

Restart the game before you join or host if you played a private campaign first. A way between two far provinces stays in the memory of the game, closed, until you quit.

## For mod authors

Set picture flags on every computer without asking a feature trigger first. In visual mode the trigger answers no, so a wrapped flag is never set. Give each rule a way that works without the extender. Check a mod from a checkout of the extender with

```powershell
python scripts/shared_check.py <mod folder>
```

It lists missing trigger files, rule calls and positive checks that stay false in visual mode. In a normal launch of a shared game the log says `SHARED GAME: rules are off` in the first hour.
