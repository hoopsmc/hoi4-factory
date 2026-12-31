[HOI4 Script Extender](/wiki/tools/script-extender) · v0.2.0 · [Multiplayer](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/MULTIPLAYER.md)

Multiplayer is **unverified**. Use the same game version, mods and extender build on every computer. For a session you must rely on, remove the extender everywhere and use a mod that works without it.

The game compares files in `common`, `events`, `history` and `map`. A normal launch can change what it reads from them, so players can get different checksums. A matching checksum does not show that both will simulate identically.

## Visual mode

Put an empty `hse-shared.txt` beside `hoi4.exe` and restart. Trigger files stay unchanged and insertions are limited to `interface`, `gfx` and `localisation`. The setting lasts for the whole process. Remove the file and restart to go back.

| Runs | Stays off |
|---|---|
| Ground colours, pulse, frost, darkness and light | Borders, terrain, closed states, land in stages |
| Water colours, cursor light, weather pictures | Speed and pause orders |
| Your date text and window changes | All `hse_on_` actions |
| | Films, camera, campaign memory, unit orders, messages |

## For mod authors

Set picture flags on every computer without asking a feature trigger first. In visual mode the trigger answers no, so a wrapped flag is never set. Give each rule a way that works without the extender. Check a mod with

```powershell
python scripts/shared_check.py <mod folder>
```

It lists missing trigger files, rule calls and positive checks that stay false in visual mode. In a normal launch of a shared game the log says `SHARED GAME: rules are off` in the first hour.

## Checksum

The game compares `common`, `events`, `history` and `map`. The extender changes some of these as the game reads them, so two players with the same files can report different checksums. In visual mode the `hse_` trigger files stay unchanged on disk and every `hse_feature_` trigger that guards a rule answers no. `shared_check.py` reports missing stubs, rule calls and positive feature checks that never pass in that mode.
