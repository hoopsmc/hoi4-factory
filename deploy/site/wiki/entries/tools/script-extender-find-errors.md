[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Errors](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/ERRORS.md)

Start Hearts of Iron IV with the extender and the launch option `-debug`, in single player. When your active mods have errors, a small line at the lower left of the campaign counts them. Without `-debug` a player sees nothing of this.

The list is experimental and waits for a check in the game.

## Keys

| Key | What it does |
|---|---|
| Ctrl+Shift+E, or a click on the line | Opens and closes the list |
| PageUp, PageDown | Turns the page, fifteen rows each |
| Ctrl+Shift+L | Copies the rows of the page as text |

Each row gives the file, the line, the reason and how often it happened. The newest is on top and the last hundred are kept.

## What it lists

- Errors in the files of your `hse/` folder, such as camera paths, scenes, map values and insertions.
- Errors in `common/lua`, when the files are read and while they run.
- Every line of the game’s own `error.log` that names a file of an active mod.

## Correct without a restart

Save the file and go back to the game. It looks for changes once a second.

| File | After a change |
|---|---|
| `hse/camera.txt`, `hse/scenes.txt`, `hse/guide_targets.txt`, `hse/map_values.txt` | Read again at once |
| `common/lua` | Read again at the next call |
| Other files in `hse/`: insertions, water, land, rivers, memory, native parts | Checked at once where possible, used after a restart |

A faulty version leaves the one before in use. For files the game does not read again, the row says `changed, needs a restart`.

Under `-debug` the game itself reads many folders again, among them decisions, focuses, ideas, on-actions, scripted effects and triggers, scripted windows and AI plans. The list then adds a row such as `decisions reloaded: 0.2 s` with the number of errors found. A folder your mod did not have at the start of the game is not watched, and `-nofilewatcher` turns all of this off.

The example [faulty](https://github.com/hoopsmc/hoi4-script-extender/tree/v0.4.0/examples/faulty) has one error of each kind to practise with.

## When the game crashed

A Python script in the project reads the folder the game leaves behind. It shows where the fault happened, whether the extender was in the chain of calls, the last lines of the log and one thing to try.

```powershell
py -3 scripts/crash.py
```

It takes the newest folder under `Documents/Paradox Interactive/Hearts of Iron IV/crashes`. Give it another folder as an argument, and add `--images` with the game folder when the game is not in Steam’s usual place.

Copy `hse.log` from `%LOCALAPPDATA%\hoi4-script-extender` before you start the game again, because each start replaces it.

> [!NOTE]
> A crash dump can contain private memory, account details and file paths. Share only text you have read and cleaned.

A mod can trigger a fault deep inside the game. A name in the chain shows where it happened, and the cause may lie elsewhere. Details are in the [crash guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/CRASH.md).
