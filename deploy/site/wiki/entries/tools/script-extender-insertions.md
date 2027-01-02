[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Insertions](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/INSERTIONS.md)

Put a text file in `hse/insertions/` of your mod. It names a game data file by relative path, such as `interface/alerts.gui` or `gfx/FX/pdxmap.shader`. The extender reads that file from the game or an active mod and applies the change in memory. Several mods can change the same file.

## Replace a line

```
file interface/alerts.gui
in name = "global_alerticon_window"
find
	spriteType = "GFX_global_alert_icons"
replace
	spriteType = "GFX_global_alert_icons_no_backgrounds"
end
```

`in` says where to start searching. `before` and `after` keep the found lines. `append` without `find` adds lines at the end of the file.

## Change an element by name

```
file interface/alerts.gui
of global_alerticon_window
of red_alert_glow
move 4 3
```

| Line | Effect |
|---|---|
| `of name` | Names the element. Several lines lead to an element inside another |
| `set key = value` | Gives it a new or changed value |
| `move x y` | Moves it from where it is now |
| `add` to `end` | Puts new elements inside |

The `of` lines apply to one change. Repeat them before each `move`, `set` or `add`. `move` takes whole numbers. When two mods set the same property, the first change stays.

## Grouping and missing pieces

`together` after `file` applies the marked pieces as a group, and skips all of them if one fails. `optional` before `find` accepts that another mod already made the same change. To tell the player about a lost piece, write `part <your_prefix_name>` before the pieces and ship `hse_missing_<name>` as a scripted trigger that answers no. It answers yes when a piece is lost. See [the interface guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/INTERFACE.md).

## Shaders and extender functions

A shader piece that calls a function of the extender needs a version that has it. Since 0.4.0 all pieces of your mod for that file stay out when the function is missing, and the log names it. Before, the game drew no ground at all. You can also ask first, for example with `#ifdef HSE_CURSOR_AVAILABLE`.

## How it works

![Insertion files of each mod and the named data file are combined in mod order into a changed copy in memory](/img/wiki/tools/flow-extender-insertions.png "Where an insertion goes and what happens to a failed piece.")

## Order between mods

The extender orders enabled mods by descriptor name and declared dependencies, which approximates the order of the game. When two replacements hit the same lines, the first keeps its place and the log names the later piece. Changes are held in memory: the game and mod files on disk stay as they are. In visual mode only paths under `interface`, `gfx` and `localisation` are changed.

## Limits

A syntax error skips the whole insertion file, and the log gives the line number. Absolute paths, parent folders, saves and `hse_` trigger files are refused. Insertions do not work in zipped mods. Without the extender the game window stays as it is.
