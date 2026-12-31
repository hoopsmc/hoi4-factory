[HOI4 Script Extender](/wiki/tools/script-extender) · v0.2.0 · [Insertions](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/ABILITIES.md#insertions)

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

`move` takes whole numbers. When two mods set the same property, the first change stays.

## Grouping and missing pieces

`together` after `file` applies the marked pieces as a group, and skips all of them if one fails. `optional` before `find` accepts that another mod already made the same change. To tell the player about a lost piece, write `part <your_prefix_name>` before the pieces and ship `hse_missing_<name>` as a scripted trigger that answers no. It answers yes when a piece is lost. See [the interface guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/INTERFACE.md).

## Limits

A syntax error skips the whole insertion file, and the log gives the line number. Absolute paths, parent folders, saves and `hse_` trigger files are refused. Insertions do not work in zipped mods. Without the extender the game window stays as it is.
