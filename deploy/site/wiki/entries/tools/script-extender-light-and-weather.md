[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Light and weather](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/LIGHT.md)

Most of these effects are experimental. Apart from the [real weather](#change-the-real-weather) they change the picture only, not the weather used in combat or the ground units walk on. They need the ground module and the supported map shaders.

## One line per picture

Write these in state scope, except the global snow line. Clear a flag with `clr_state_flag` or `clr_global_flag`.

| Picture | Script |
|---|---|
| Green light | `set_state_flag = { flag = hse_ground_glow_green value = 50 }` |
| Pulse | `set_state_flag = { flag = hse_ground_pulse_green value = 80 }` |
| Frost | `set_state_flag = { flag = hse_ground_frost value = 70 }` |
| Global snow above 60% of land height | `set_global_flag = { flag = hse_snow_line value = 60 }` |
| Ten days of blowing snow | `set_state_flag = { flag = hse_weather_snowstorm value = 80 days = 10 }` |
| Low mist | `set_state_flag = { flag = hse_weather_fog value = 50 }` |

Light strengths run from 20 to 90 in steps of ten. Within a style the first colour wins in the order red, green, gold, blue, violet, white. Frost, ash, dark, red and blue use `hse_feature_ground`. Green, violet and white use `hse_feature_ground_glow`. Gold uses `hse_feature_ground_gold`. Weather uses `hse_feature_ground_weather`, pulse `hse_feature_ground_pulse`, snow line `hse_feature_ground_snowline`.

## Cursor light

```
set_country_flag = { flag = hse_cursor_light value = 210 days = 7 }
```

The value is the radius from 24 to 1600 pixels at 1080 pixels high. `hse_cursor_softness` (0 to 100), `hse_cursor_red`, `hse_cursor_green`, `hse_cursor_blue` (0 to 255) and `hse_cursor_fade_ms` (0 to 5000) shape it. `hse_cursor_light_dark` lights only land darkened with `hse_ground_dark`. It does not change fog of war, visibility or what can be clicked. Details are in the [cursor light guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/CURSOR_LIGHT.md).

## Change the real weather

A weather picture is only painted. Four other flags order the temperature, snow, rain and sky the game itself uses, for a state or its whole weather region. They are described under [change the real weather](/wiki/tools/script-extender-world#change-the-real-weather). Loading a save clears these orders. A river can carry [a colour from its source to its mouth](/wiki/tools/script-extender-world#colour-a-river-from-source-to-mouth), and a number of your mod can [tint all land](/wiki/tools/script-extender-map-values).

## Which layer wins

| Layers on one province | Shown |
|---|---|
| two colours of one style | the first of red, green, gold, blue, violet, white |
| weather picture and travelling light, advancing front or ground tint | the light, front or tint, because they share one province channel |

A light strength is `value` 20 to 90 in steps of ten. `days` on a flag ends the picture by itself, as in the snowstorm line above.

## Limits

The light entries wait for a game check, apart from the ground tints and the red and blue glow listed as seen in the game under [world](/wiki/tools/script-extender-world). A travelling light, an advancing front or a ground tint uses the same province channel as weather and takes precedence. Water colour waves and camera scenes are listed with [world](/wiki/tools/script-extender-world) and [films, camera and sound](/wiki/tools/script-extender-optional-builds).
