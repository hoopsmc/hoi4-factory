[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Map values](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/MAP_VALUES.md)

Corruption, mana, the strength of winter: script keeps such things as numbers, and the map does not show them. With map values the picture follows the number while the game runs, also in a pause, and glides to a new value in half a second.

This is experimental and was not seen in the game yet. It needs Windows x64, HOI4 1.20.3.0.bb4c (9926) and the game’s older Direct3D 11 renderer. With bgfx, which this game version used in our tests, it stays off.

## Name the numbers

Write `hse/map_values.txt` in your mod, one line for each value.

```
# name       source                  per  start
corruption   global.my_corruption    1
mana         mana                    100
tension      flag:hse_tension        100  0.2
```

| Column | Meaning |
|---|---|
| name | Up to 32 characters from a to z, digits and `_` |
| source | `global.x` is a global variable, `x` a variable of the player’s country, `flag:hse_x` the number of a global flag |
| per | The number that counts as full. The default is 1 for a variable and 100 for a flag. Write 100 for a variable that runs from 0 to 100 |
| start | The value in the main menu and while a flag is not set |

All mods together have 32 values. Mods that use the same name share it, and the first line counts.

## A haze without a shader

One more line in the same file lays a colour over the land.

```
haze corruption colour=90,13,115 strength=0.6
```

It grows with the value and covers at most the given part of the ground, here six tenths. The haze lies over all land. For single states use [ground tints and light](/wiki/tools/script-extender-light-and-weather).

## In your own shader

The extender declares each name in `standardfuncsgfx.fxh`. A shader that includes this file can use the number, and `#ifdef` keeps it working without the extender.

```
#ifdef HSE_VALUE_corruption
vOut = lerp( vOut, float3( 0.35f, 0.05f, 0.45f ), saturate( hse_value_corruption ) );
#endif
```

Put the lines into a shader of the game with an [insertion](/wiki/tools/script-extender-insertions) so that several mods can share the file.

## Check it

Ship `common/scripted_triggers/hse_feature_map_values.txt`:

```
hse_feature_map_values = {
    hidden_trigger = { always = no }
}
```

It answers yes when the game took the shader with your names. Under Vulkan and with another build of the game the map looks as always. With `-debug` a changed source, `per` or `start` counts as soon as you save the file. A new name or haze needs a restart.
