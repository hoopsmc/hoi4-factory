[HOI4 Script Extender](/wiki/tools/script-extender) · v0.2.0 · [Land in stages](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/LAND.md)

This is experimental. It needs Python 3.10 or later and a new campaign, and the country example still needs a game check. The map keeps its original provinces, so ships cannot sail through a submerged one.

## Try the example

From the release package or a checkout, run

```powershell
py -3 scripts/land_demo.py --out .\my-coast --country TLV --name Talvyr
```

Use an unused three-letter tag. Add `--game` with the game folder for another Steam library. The builder reads the original map and writes a local mod. Copy `hse_talvyr` and `hse_talvyr.mod` into your `mod` folder. In the example, national focuses raise each next stretch of land and a decision undoes the last one.

## In your own mod

Describe the island as JSON with `name`, `owner`, `bounds`, `anchor` and the `states` in the order they rise, then generate the script.

```powershell
py -3 scripts/land.py examples/talvyr/land.json --out .\island-script
```

Copy the generated `common` and `hse` folders into the mod. Use `hse_land_rise_<name> = yes` and `hse_land_sink_<name> = yes` in a decision, event option or focus reward. The current step is `global.hse_land_stage_<name>`.

## Refused steps

A state that is to sink needs its designated owner and full control. Capitals, population, divisions, map buildings and resources block the move. `has_global_flag = hse_land_blocked_<name>` tells you a move was refused. Set `hse_land_protected` on a state that holds things the check cannot see. The effects never delete an object or move troops.

## Limits

A playset can declare up to 12 quiet rectangles of at most 512 by 512, with up to 128 states per island. Land in stages is a rule and stays off in shared games. A changed shader, overlapping rectangles, a duplicate name or a shared state disables the feature.
