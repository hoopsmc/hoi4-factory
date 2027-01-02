[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Ask the map](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/LUA.md#ask-the-map)

Script can ask whether two states touch, but it has no road across ten of them. Four calls in Lua answer such questions: who lies next to a state, how far two states are apart, which way leads from one to the other, and which states of a list hang together.

They need `hse_feature_lua_map = yes`. Copy this trigger file and `hse_feature_lua.txt` from the [example mod](https://github.com/hoopsmc/hoi4-script-extender/tree/v0.4.0/examples/lua). The calls have been seen in the game and work in single player.

## The four calls

| Call | Answer |
|---|---|
| `hoi4.neighbours(state)` | The IDs of the adjacent states in increasing order. With `true` as a second argument it includes impassable borders and states |
| `hoi4.distance(a, b)` | The distance between the centres of two states, as `distance_to` measures it |
| `hoi4.path(from, to, cost)` | The cheapest road as a list with both ends, or `nil` when there is none |
| `hoi4.regions(list)` | The connected groups within a list of states, the biggest first |

## A road with a price

Without a cost function each step costs one, so the road with the fewest states wins. With your own function you decide what is expensive and what is closed. It is called with the state about to be entered and returns a number of zero or more, or `nil` for no way through.

```
function my_road()
    local road = hoi4.path(64, 66, function(state)
        if state == 65 then return nil end
        return 1
    end)
    if road then hoi4.set("my_next_state", road[2]) end
end
```

The start costs nothing and the destination counts. `road[1]` is the start, so `road[2]` is the next step. Save that one in a variable and call the function again a few days later, and a monster, a plague or a caravan walks across the map and reacts when its way closes.

When two roads cost the same, the one through the lower state ID is taken. The same situation therefore always gives the same road. The road follows the map only: military access, wars and owners matter only when your cost function asks for them.

## A country in pieces

`hoi4.regions` takes a list of states, for example everything a country still owns, and returns its connected parts. The first part is the heartland. The others are cut off and could break away, starve or ask for peace. Only the states in the list connect to each other, and one open crossing between two states is enough.

The example mod has both ideas as complete files: `road.lua` for the next step of a monster and `split.lua` for the heartland and its lost regions.

## Costs and limits

The borders are read once per call of your function, at the first question. Search and cost function share the limit of a million Lua steps. An error in the cost function ends the whole call. Impassable states stand alone in the list of regions.
