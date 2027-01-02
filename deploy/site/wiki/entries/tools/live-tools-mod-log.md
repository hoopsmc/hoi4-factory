[HOI4 Live Tools](/wiki/tools/live-tools) · v1.7.0 · [Original guide](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.7.0/docs/MODLOG.md)

A mod can write its own numbers into `game.log` with the `log` effect. `hoi4-live modlog` reads those lines and turns them into time series for each country, milestones that were met or missed, CSV files and one HTML report. It suits balance work above all: let the computer play twenty years as an observer, then see how morale, treasury or any variable of yours moved in every country.

The command only reads the log. The game does not have to run.

## Write the lines

Choose a prefix of your own, then a `kind` and pairs of `key=value`. One `log` effect is enough, for example once a month for every country you follow.

```
log = "PWR: kind=month tag=[This.GetTag] morale=[?pwr_morale] treasury=[?pwr_treasury]"
```

The game puts the date in front.

```text
[18:02:11][1936.01.01.12][effectbase.cpp:1783]: PWR: kind=month tag=GER morale=50 treasury=120
[18:03:40][1936.02.01.12][effectbase.cpp:1783]: PWR: kind=month tag=GER morale=58 treasury=104
[18:04:20][1936.02.15.12][effectbase.cpp:1783]: PWR: kind=reform tag=GER
```

`game.log` lies in the `logs` folder of the game's user folder, on Windows `Documents\Paradox Interactive\Hearts of Iron IV\logs`. The game starts the file again at each launch, so copy it before you play on.

## Say what the lines mean

A small map file names the prefix, the fields to keep and the events that matter. This one reads every line that starts with `PWR:`, keeps morale and treasury for each country and expects Germany to take its reform.

```json
{
  "name": "pwr",
  "rules": [
    {"name": "pwr", "match": {"prefix": "PWR:"}, "kind_field": "kind",
     "series": [
       {"kinds": ["month"], "field": "morale", "id": "mod.pwr.morale", "entity_field": "tag", "entity_kind": "country"},
       {"kinds": ["month"], "field": "treasury", "id": "mod.pwr.treasury", "entity_field": "tag", "entity_kind": "country"}
     ],
     "event_kinds": ["reform"]}
  ],
  "milestones": [
    {"name": "german_reform", "class": "required",
     "when": {"event": {"rule": "pwr", "kind": "reform", "where": {"tag": "GER"}}}}
  ]
}
```

The `id` of a series starts with `mod.`.

| Key | What it does |
|---|---|
| `match.prefix` | picks the lines of your mod |
| `kind_field` | the key that says what sort of line it is |
| `series` | numbers to follow over time, one line in the report for each country |
| `entity_field` | the key that holds the country |
| `event_kinds` | lines that mark something that happened |
| `milestones` | what should have happened by the end of the run |

## Run it

```sh
hoi4-live modlog --log game.log --map pwr.json --out report
```

`report/report.html` shows the whole run. Beside it lie `mod_series.csv`, one CSV for each country and `milestones.csv` for a spreadsheet.

```text
date,hour,timeline,surviving,mod.pwr.morale,mod.pwr.treasury
1936.01.01.12,60759371,0,1,50,120
1936.02.01.12,60760115,0,1,58,104
1936.03.01.12,60760787,0,1,66,81
```

A second run into the same folder is added to the first. Use a new folder to start over.

The map `hoi4live_factories` is included. It reads the factory counts which the telemetry mod of Live Tools writes, so `--map hoi4live_factories` works without a file of your own.

## When something is missing

| What you see | What it means |
|---|---|
| The command ends with an error | the log is missing or empty, or the map is no valid JSON or has a wrong key. The message names it |
| `points: 0` | no line matched the prefix, or the lines carry no date. `summary` says which |
| `unknown_kinds` | your mod writes a kind of line the map does not use |
| `unknown_fields` | a line carries a key the map does not use |
| a milestone that is not met | the event never appeared in the log. Check the mod's condition, then the spelling of `kind` and `tag` |
