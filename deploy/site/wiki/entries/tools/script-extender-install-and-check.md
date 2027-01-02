[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Install and remove](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/README.md#install-and-remove)

Windows x64 with the Steam open beta **1.20.3.0.bb4c (9926)**. Other builds leave the extensions off. Back up your saves first.

## Install

1. Close the game. If another tool already has a `winmm.dll` next to `hoi4.exe`, leave it. Two files cannot share that name.
2. Run `HOI4-Script-Extender-Setup.exe` from the release, or copy `winmm.dll` from the ZIP next to `hoi4.exe`. The files are unsigned and automatic updates are off.
3. Start the game and read `%LOCALAPPDATA%\hoi4-script-extender\hse.log`. It says **ON** with the game version or **OFF** with the reason, and can name single features that stayed off.

## Use a feature in a mod

Copy `hse_present.txt` and the `hse_feature_<module>.txt` files you need from the demo mods into `common/scripted_triggers/` unchanged. They answer no until the extender recognizes the game and enables the feature. Put a fallback in `else`.

```
if = {
  limit = { hse_feature_ground = yes }
  64 = { set_state_flag = hse_ground_glow_red }
}
```

Remove the glow with `clr_state_flag`. Most flags take effect after a game hour. Use an unpacked mod, because in a zipped mod the `hse_` trigger files keep answering no.

The smallest use needs no trigger file. Save this as `common/on_actions/my_battles.txt` and each land battle won gives one percentage point of war support. Without the extender the on-action stays idle.

```
on_actions = {
  hse_on_battle_won = {
    effect = { add_war_support = 0.01 }
  }
}
```

## Turn off and remove

An empty `hse-disabled.txt` beside `hoi4.exe` turns the whole extender off for a launch. Versions 0.1.0 and 0.1.1 ignore it. To remove it, close the game and uninstall **HOI4 Script Extender** from Installed apps, or delete the DLL you copied.

> [!NOTE]
> A save can keep flags, orders, territory changes and the results of effects. Removing the extender cannot undo them.

## Related

The abilities are listed under [moments](/wiki/tools/script-extender-moments), [world](/wiki/tools/script-extender-world), [rules and screen](/wiki/tools/script-extender-rules-and-screen) and [films, camera and sound](/wiki/tools/script-extender-optional-builds). Tools can read the same list from [abilities.json](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/abilities.json).

## How it works

![The game loads winmm.dll, the extender checks the build, logs ON or OFF, installs modules and then exchanges flags and on-actions with mods](/img/wiki/tools/flow-extender-load.png "Loading order and the two directions of the mod interface.")

## Switch files

| File beside `hoi4.exe` | Effect |
|---|---|
| `winmm.dll` | the extender itself |
| `hse-disabled.txt` (empty) | the whole extender is off for this launch, not read by 0.1.0 and 0.1.1 |
| `hse-shared.txt` (empty) | [visual mode](/wiki/tools/script-extender-multiplayer) |

The extender checks the game build at start, records which modules it could install and writes the result to `hse.log`. A trigger `hse_feature_<module>` answers yes only for an installed module. The answers are read once at game start, so a change needs a restart.

## Update from an older version

Close the game and run the new setup program, or replace `winmm.dll` with the one from the new ZIP. Back up your saves first. Use the newest setup program to remove an older version as well, because earlier installers do not recognize a newer DLL.

Version 0.3.0 added films of up to ten minutes, a pause that waits for a choice, sounds at a place and the [portable tool](/wiki/tools/script-extender-platforms). Version 0.4.0 added [Lua](/wiki/tools/script-extender-lua), [map values](/wiki/tools/script-extender-map-values), the [error list](/wiki/tools/script-extender-find-errors), marks on a division, clicks on the map and [lessons that point at a button](/wiki/tools/script-extender-lessons). The effects with values in braces from 0.2.0 never worked, because the game passes no values to a scripted effect. Set the flags directly, as the current examples do.
