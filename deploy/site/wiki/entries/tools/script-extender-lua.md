[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Lua](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/LUA.md)

A decision, focus, event or on-action calls a Lua function of your mod with one line, and the function runs in the scope where the line stands. Lua is useful where script gets long: sums with several values, a choice between many countries or a search through a list.

Lua works in single player on Windows x64 with HOI4 1.20.3.0.bb4c (9926) and is in the download since version 0.4.0. Effects and triggers from Lua, with the questions to the map, have been seen in the game. In a shared game effects do nothing and triggers say no.

## A first function

Copy `hse_feature_lua.txt` from the [example mod](https://github.com/hoopsmc/hoi4-script-extender/tree/v0.4.0/examples/lua) into `common/scripted_triggers` of your mod. Write the function into a file of your own under `common/lua`.

```
-- common/lua/my_council.lua
my_council = {}
function my_council.reward()
    local power = 20 + hoi4.get("num_of_factories") / 2
    if hoi4.trigger.has_war(true) then power = power / 2 end
    hoi4.effect.add_political_power(power)
end
```

Then call it from any effect and give players without the extender an ordinary reward.

```
complete_effect = {
	if = {
		limit = { hse_feature_lua = yes }
		lua = "my_council.reward"
	}
	else = { add_political_power = 25 }
}
```

A country with thirty factories gets 35 political power in peace and 17.5 in war.

## Ways to call Lua

| In script | Result |
|---|---|
| `lua = "my_council.reward"` | Calls the function |
| `lua = "my_council.reward(5)"` | Runs the text as Lua. Use single quotes inside |
| `lua = "hoi4.get('x') > 5"` in a trigger | The value is the answer. `false` and `nil` mean no |
| `log = "lua: my_council.reward"` in an effect | The same call. Without the extender it is an ordinary line in the game’s log |

The game itself does not know the word `lua` and writes one line about it to its `error.log` when the extender is missing. The `log` form avoids that line.

## Reading and changing the game

| Call | What it gives or does |
|---|---|
| `hoi4.get(name)` | A number. Takes every name that `set_variable` accepts as a value, such as `x`, `FROM.x`, `global.x`, `GER.stability` or `building_level@arms_factory`. It is 0 when nothing is stored |
| `hoi4.get(name, default)`, `hoi4.has(name)` | Your default for an empty variable, and whether something is stored |
| `hoi4.set(name, value)` | Stores a number, or a country or state by name |
| `hoi4.country(name)`, `hoi4.state(name)` | The tag or the state ID behind `THIS`, `ROOT`, `FROM`, `PREV` or a variable |
| `hoi4.numbers(array)`, `hoi4.countries(array)`, `hoi4.states(array)` | The contents of a script array as a list |
| `hoi4.effect.<name>(value)`, `hoi4.trigger.<name>(value)` | Any effect or trigger of the game or of a mod. A Lua table becomes a block |
| `hoi4.effect("text")`, `hoi4.trigger("text")` | The same with plain script |
| `hoi4.scope(who, act)` | Runs a function in a country, a state or a scope such as `capital_scope` |
| `hoi4.each(kind, limit, act)` | Runs a function in each member of a group: what follows `every_`, such as `owned_state` or `neighbor_country`. `return true` ends it early |
| `hoi4.random(n)` | 1 to `n`, or a fraction below 1 without a number. It uses the game’s own random numbers |
| `hoi4.date()` | The year and a running count of days |
| `hoi4.log(...)` | A line in `hse.log` |

Numbers keep five digits after the point, as in script. Flags use the words of the game:

```
hoi4.effect.set_country_flag { flag = "asked", value = 2, days = 30 }
if hoi4.trigger.has_country_flag("asked") then ... end
```

## Tooltips

When the player points at a decision, the extender runs the function without changing anything and lists the effects it would carry out, each under the name of its country or state. The numbers are those of this moment.

The list ends at the first thing that is uncertain, such as `hoi4.random` or a `random_` scope. To write your own text, call `hoi4.tooltip("my_key")` with a localisation key. Do this for a surprise, and for functions that only change variables.

A trigger shows its line by itself when the answer depends on one condition of the game. With several conditions or a comparison of numbers it needs `hoi4.tooltip`, or the player sees no reason why a button is grey.

## Rules to know before you write

- **Lua remembers nothing.** Only variables and flags are saved. A local value at the top of a file returns to its start after each call, and writing to a global is an error. Declare everything inside a function with `local`.
- **A trigger only looks.** `hoi4.set`, effects and random numbers are errors there.
- **One call has a million steps.** An endless loop stops with an error instead of freezing the game.
- **All mods share one space.** Keep your functions in one table with your mod’s name. When two mods ship a file of the same name, the later one replaces the earlier.
- **Files, network, programs, `require`, `load` and `debug` are missing.** So are `math.random`, `sin`, `exp` and `log`.
- **Nothing runs while history loads.** Use `on_startup` instead of files in `history/`.
- **An error ends that call only.** What it changed before stays, a trigger says no and the game goes on.

## Testing

`hse.log` names the file, the line and the reason, for example `lua: common/lua/council.lua:31: attempt to compare nil with number`. The same message appears three times at most.

Start the game with `-debug` and a saved Lua file counts at its next call. If the new version cannot be read, the one before stays in use. The [error list in the game](/wiki/tools/script-extender-find-errors) shows Lua errors together with the other errors of your mod.

Lua 5.4 is copyright Lua.org, PUC-Rio. Lua inside the game’s own files, its automatic tooltips and the reload of game files build on reClausewitz by Ropyxa, used with permission.
