---
title: "HOI4 Script Extender, a DLL that adds abilities to mod script"
short: "A DLL beside hoi4.exe that gives Hearts of Iron IV mods new events to react to, a map that changes, light and weather, camera scenes, windows and rules of their own."
date: 2026-12-26
updated: 2027-01-02
kind: article
topic: Script Extender
next: hoi4-live-tools
cover: cover.jpg
coverAlt: "A red glow over Brandenburg and a blue glow over Saxony on the game map"
---

The [HOI4 Script Extender](https://github.com/hoopsmc/hoi4-script-extender) is a library that sits beside `hoi4.exe` and gives a Hearts of Iron IV mod abilities the game's own script does not have. The mod stays ordinary script: it handles new on_actions, sets flags and asks new triggers. This article covers what a mod gets and how to start, and [a second one on its internals](/blog/how-the-script-extender-works) follows the loader, a battle report, the ground painting and loading a save.

Script has fixed limits that no amount of files gets around. Some moments, such as a single battle or a province changing hands, have no hook, and nothing in script burns the ground under a front or turns a camera. The extender watches the running game, fires the mod's on_actions and applies what the mod's flags ask for.

Its abilities cover six areas. Moments report battles, captured provinces, sunk ships, chosen focuses and decisions and trade orders. On the map, mods add glow, ash, frost and darkness, close states and change terrain and borders. Rules and screen lock the speed, pause, hide the date or messages and put the mod's text in the top bar. Camera scenes play films over the map. Insertions add lines to a game window without replacing its file, so several mods can change the same one. Lua, new in version 0.4.0, runs functions from the mod's script files. A startup trigger tells a mod whether the extender is there, so it can fall back.

[Version 0.4.0](https://github.com/hoopsmc/hoi4-script-extender/releases/tag/v0.4.0) runs on Windows x64 with the 1.20.3.0.bb4c (9926) Steam open beta, and other builds leave the extensions off. Every player of a shared game needs the same extender and mods, shared games disable rules and films, and ground colours change looks, not terrain or combat.

## What script cannot hear or show

Italy attacks into Tigray. Provinces change hands one by one, and your mod hears nothing about it. Script is told when a whole state changes hands, and a single province passes in silence. And if your story says the retreating army burned the fields, you can write that into an event text, but the map stays as green as before. No script can burn the ground.

::pair left="lazio-plain.webp" leftAlt="Central Italy on the game map, green hills around Ancona" leftLabel="The game's ground" right="lazio-ash-frost.webp" rightAlt="The same place covered in brown and black ash in the north and white frost in the south" rightLabel="With two flags" caption="Abruzzo burned, Lazio under frost. From a test run of version 0.1.0 before its release."

The HOI4 Script Extender is made for this kind of gap. It is one DLL beside `hoi4.exe`, on [GitHub](https://github.com/hoopsmc/hoi4-script-extender). Your mod stays ordinary script. The extender adds names that this script understands: on_actions it fires, flags it watches and triggers it answers. [Version 0.4.0](https://github.com/hoopsmc/hoi4-script-extender/releases/tag/v0.4.0) runs on Windows x64 with the 1.20.3.0.bb4c (9926) Steam open beta.

[Loader, battle hooks and ground painting in the HOI4 Script Extender](/blog/how-the-script-extender-works) follows one report through the library, the mod and the drawing of the ground.

## When the clock is part of the event

In Chaos Redux I want to put a player on speed five for three months. Then the lights go out. The only patch of map you can see follows the pointer. To see the port you have to take the light off the front. That is a much harder decision when the game keeps running.

The interesting bug here would be restoring the clock too early. If darkness starts in February and the speed limit ends in April, removing the speed limit should leave the lamp alone. The two events each need their own end date. That is how I would test the combination, including a save in March.

The pieces for this example are in the extender since 0.2.0. A mod can hold a speed, control pausing and illuminate the ground under the pointer. That combination is a design for Chaos Redux. The recordings below show what individual effects look like in the game.

## Taking the camera across a fantasy map

ZIN is a total conversion with its own geography. A character can leave a town before news reaches the player. A useful camera move would take us to the place the messenger last saw him. Moving straight to the character would give away where he went.

A camera scene takes a path across the map and can carry a model along it. Pressing Escape or Skip should put the player back at the old view, speed and pause state. When I check a route I want to skip it halfway through as well as watch it to the end. The [scene and ability guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/ABILITIES.md) also covers moving light, coloured water, weather and experimental islands raised from prepared land.

## What a mod gets

These have been seen working in the game:

- A province changes hands: `hse_on_province_captured`
- A land battle starts, is won, is lost: `hse_on_battle_started`, `_won`, `_lost`
- A ship is sunk, a naval battle ends: `hse_on_ship_sunk`, `hse_on_naval_battle_won`
- A focus, decision or trade: `hse_on_focus_started`, `hse_on_decision_taken`, `hse_on_trade_made`
- The states a war goal names: `hse_read_war_goals`
- Ash, frost or darkness over a state: `hse_ground_burned`, `_frost`, `_dark`
- A red or blue glow around a state: `hse_ground_glow_red`, `_blue`
- Changes to a window without replacing its file: `hse/insertions/`

Closing or opening a state or a border and changing terrain, with flags such as `hse_closed`, is confirmed by the game's log.

::figure src="loop-closed.mp4" alt="Red states along the front in Ethiopia turn blue when the front closes" caption="Red states are fighting. Then the script closes the states along the front with hse_closed and paints them blue. From a test run of 0.1.0."

The [ability list](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/ABILITIES.md) records the evidence for each hook. For instance, a message in a log can prove the extender saw an order. To prove a unit obeyed, I have to follow it on the map.

Division events now cover deployment from training, scripted creation, combat losses, surrender, disbanding and scripted removal. Each event gives the owning country as ROOT. Transfers, ships, intelligence decoys and loading a save stay silent. Removing a template and all its units at once falls outside these events. They too have only been tested without the game.

::pair left="sicily-plain.webp" leftAlt="Sicily in its normal green colours" leftLabel="Before" right="sicily-dark.webp" rightAlt="Sicily covered in black" rightLabel="hse_ground_dark" caption="Darkness over Sicily. From a test run of 0.1.0."

::figure src="loop-london.mp4" alt="Darkness spreads from London to Wales on the game map" caption="Darkness starts in London and moves west, one state after the other, with hse_ground_dark. From a test run of 0.1.0."

## How it gets into the game

`winmm.dll` is a Windows library for multimedia, and the game asks for it at startup. Windows looks in the game's own folder first, so a file of that name beside `hoi4.exe` gets loaded. Mine hands every real multimedia call on to the system's `winmm.dll`, so sound and timers work as before.

The library acts only inside a program called `hoi4.exe`. It takes the SHA-256 of that file and compares it with the builds it knows. Today that is one: **1.20.3.0.bb4c (9926)**, the Steam open beta. It follows the newest build of the game, so if yours shows another one, let Steam update it.

::drawing name="start" alt="Start of the game: the DLL checks the build, then the places in the code, then each module. A wrong build leaves the game untouched" caption="The right build and the wrong one. Every check comes before the change it protects."

For a known build the source holds a table of addresses. Each address in the game's code has a fingerprint of the 16 bytes that must stand there. If another program has already changed one of the core places, nothing is switched on. Each ability is a module with places of its own. It places all of its hooks or none, and when one fails, the log names it and the others work on. The game's files and your mod's files are never written to.

So after a game update the extender stays off. The game starts and runs as usual until there is a release for the new build.

## How a battle reaches your on_action

The hooks do very little. When the game adds a land battle to a province, the hook writes down the countries on both sides and the state. Script runs later, when the game has finished the hour.

::drawing name="battle" alt="From the game's new battle to your on_action: note it, wait for the hour to end, look the name up, build the scopes, run your block" caption="One battle, from the game's code to your script. Click through the steps."

ROOT is the country, FROM the first country of the other side and FROM.FROM the state. Every country of a side gets its own call. To tell the script which focus, technology or building it was, the extender fires a second on_action with the name at the end, such as `hse_on_technology_finished_radio`.

::figure src="loop-war.mp4" alt="States in Ethiopia glow red as battles start, and one turns to ash when its battle is won" caption="A demo mod on the battle on_actions: a state glows red when a battle starts in it and turns to ash when the battle is won. From a test run of 0.1.0."

## From a mod file to the log

The demo mod `hse_moments_demo` in the repository listens for battles and writes a line. A test run loaded it as Ethiopia and let Italy come. Here are a part of the mod and the lines the game wrote into `game.log`, with the timestamps cut off.

:::sides caption="Real script from demo-mod and real log lines from a test run of 0.1.0."
```hoi4 common/on_actions, demo mod
on_actions = {
  hse_on_battle_started = {
    effect = {
      log = "HSE moments: [ROOT.GetName]
        fights [FROM.GetName]
        in [FROM.FROM.GetName]"
    }
  }
}
```
```hoi4 game.log
HSE moments: Italy fights
  Ethiopia in Tigray
HSE moments: Ethiopia fights
  Italy in Tigray

...

HSE moments: Italy won
  against Ethiopia
HSE moments: Ethiopia lost
  against Italy
```
:::

The script in the mod has the `log` text on one line. I wrapped it here to fit, and the same for the answers. The last two lines come from the `_won` and `_lost` blocks of the same file.

## How a flag turns into ash

Ground colours start as a state flag, which the game saves like any other flag. After each hour the extender reads the flags of all states and works out a colour and a strength for every province in them.

The game already has a list like that: it draws the diagonal stripes on occupied land from one colour and one strength per province. The extender writes into this list right before the game paints it. It also adds a few lines to the ground shader while the game reads the shader file. Those lines see a strength in a reserved range and draw ground instead of stripes: ash with spots, snow that lets the land show through, or black with a slow mist. If the lines do not fit the shader, for example in a mod that rewrote it, you get the stripes.

::drawing name="ash" alt="A state flag is read each hour, becomes a colour and strength per province in the game's stripe list, and the shader draws ash" caption="value = 60 asks for 60 percent. Between 20 and 90, in steps of ten, you choose how strong the ground looks."

::figure src="ash-near.webp" alt="Close view of burned ground with brown and black patches meeting white frost" caption="The same ash and frost, closer. Rivers, cities and borders stay on top."

::figure src="loop-frost.mp4" alt="Frost comes down Italy from the Alps to the south" caption="Winter on a flag: hse_ground_frost, set on one state after the other, cleared again with clr_state_flag."

::figure src="loop-burned.mp4" alt="Burned ground spreads across Spain from the south" caption="Fire crosses Spain with hse_ground_burned. The ash follows hills, rivers and roads."

The glows go the same way. To get the picture below, copy `hse_present.txt` and `hse_feature_ground.txt` from `demo-mod/hse_world_demo/common/scripted_triggers/` into the same folder of your mod, put this into an event option and let one game hour pass.

```hoi4 From the README
if = {
  limit = { hse_feature_ground = yes }
  64 = {
    set_state_flag = hse_ground_glow_red
  }
  65 = {
    set_state_flag = hse_ground_glow_blue
  }
}
```

::pair left="berlin-plain.webp" leftAlt="Brandenburg and Saxony without any effect" leftLabel="New game" right="berlin-glow.webp" rightAlt="Brandenburg glows red and Saxony blue" rightLabel="Two flags" caption="Brandenburg red, Saxony blue, set by these two flags in a test run of 0.1.0. The glow pulses once in four seconds. `clr_state_flag` takes it away."

::figure src="loop-two.mp4" alt="A red glow around one city and a blue glow around another light up on the map" caption="The same two glows coming up in a game. From a test run of 0.1.0."

## How a mod asks whether it is there

A mod has to work for players without the extender. An unknown on_action is harmless, the game just never runs it. An unknown trigger is different, so your mod brings the trigger itself, as a tiny file in `common/scripted_triggers/` that says no.

```hoi4 hse_feature_battles.txt
hse_feature_battles = {
  hidden_trigger = { always = no }
}
```

When the game opens that file and the battles module is running, the extender hands the game a temporary copy that says yes. Your file on disk stays as it was. The answer is new at every start and never goes into a save. Ask for the feature you use, because `hse_present` stays yes even when one module is off. Use `else` for players who get no.

::figure src="glow-far.webp" alt="The red and blue glows seen from far above central Europe" caption="The same glows from high up. They stay readable among the country colours. From a test run of 0.1.0."

::figure src="loop-ultimatum.mp4" alt="Blue light on one bank of the Rhine and red light on the other" caption="A border before it breaks: the script sets glows on both sides of the Rhine before the ultimatum arrives."

## Logic in Lua

Script is good at saying what happens and clumsy at working something out. Comparing every neighbour by strength, distance and debt takes a page of temporary variables. Since version 0.4.0 one line in a decision, focus, event or on_action calls a function in a Lua file of the mod.

```hoi4 common/lua/my_council.lua
my_council = {}
function my_council.reward()
  local power = 20 +
    hoi4.get("num_of_factories") / 2
  if hoi4.trigger.has_war(true) then
    power = power / 2
  end
  hoi4.effect.add_political_power(power)
end
```

`lua = "my_council.reward"` in an effect runs it in the scope of that line. When the player points at the decision, the extender runs the function without changing anything and shows the effects it would have, with the numbers of that moment. So the tooltip cannot drift away from the code.

Lua keeps nothing between two calls. Everything that should last goes into variables and flags, because only those are in the save. A call also has a limit of a million steps, so an endless loop ends with an error message and the game goes on.

Lua can ask the map too. `hoi4.path` finds the cheapest road between two states with a price you set for each state, and `hoi4.regions` tells you which parts of a country are cut off. Effects, triggers and map questions in Lua have been seen in the game. [Control of windows](/wiki/tools/script-extender-lua-windows) from Lua still waits for that check. The wiki has a [guide with all calls](/wiki/tools/script-extender-lua).

## Two mods can change one window

If two mods want a new button in the same window, each ships its own copy of the `.gui` file, the game takes one of them and the other button is gone. With insertions a mod ships only its change, a text file in `hse/insertions/`.

::drawing name="windows" alt="Without the extender two mods replace one file and one change is lost. With insertions both changes end up in one window" caption="Without and with insertions."

```hoi4 Mod A, glow.txt
file interface/alerts.gui
of global_alerticon_window
of red_alert_glow
move 4 3
```

The extender collects these files from all active mods and applies them while the game reads the original. You name elements, so the change survives when another mod rearranges the window. When two mods move the same element or set the same property, the first one wins and the log names the piece that lost. `find` and `replace` work for other text files too.

## Finding your own mistakes

With the launch option `-debug`, version 0.4.0 puts a small line at the lower left of a solo campaign that counts the errors of the active mods. Ctrl+Shift+E opens a list with file, line and reason. It gathers what the extender found in its own files, errors in Lua and the lines of the game's `error.log` that name a file of an active mod. Camera paths, scenes, map values and Lua count again after you save them, without a restart. This list is new and still waits for its check in the running game. [The guide](/wiki/tools/script-extender-find-errors) says which files need a restart.

## What it cannot do

> [!LIMIT]
> The Windows x64 build above is required. In a shared game everyone needs the same extender and mods. Rules and scenes switch off in shared games. Multiplayer is still untested.

- Script gets the state of a province, not the province's number.
- Battles and captures count only while time runs. A decision, the console or a peace conference that moves a province fires nothing.
- Ground colours are only looks. Terrain, supply and combat stay the same.
- Flags take effect after a game hour. Saves keep them, and effects already carried out stay when you remove the extender.
- Do not ship the mod as a ZIP. The triggers answer no and insertions do not load, but the on_actions still fire, so your fallback runs on top.
- Another tool that already uses `winmm.dll` in the game folder cannot share it.
- Closing a border is logged, but whether units route around it still needs a check in the game.

## Start

1. Close the game and back up your saves.
2. For [version 0.4.0](/downloads#d-hse), run `HOI4-Script-Extender-Setup.exe` or copy only `winmm.dll` from the ZIP next to `hoi4.exe`. [HOI4 Agentic Setup](/blog/hoi4-agentic-setup) 1.0.6 also offers Script Extender 0.2.0 as an optional workflow. The files are unsigned. The release includes checksums, and you install updates by hand.
3. Start the game and open `hse.log` in the folder `hoi4-script-extender` under `%LOCALAPPDATA%`. It says **ON** with the game version or **OFF** with the reason.
4. To try it, copy a folder from `demo-mod/` and its `.mod` file into the `mod` folder under `Documents`, `Paradox Interactive`, `Hearts of Iron IV`, and enable it in your playset.

To remove it, take the part out in Setup under **Update and repair**, **Add or remove parts**, uninstall **HOI4 Script Extender** from Installed apps, or delete the DLL you copied, whichever way you installed it.

## Let an agent write the script

Everything a mod says to the extender is ordinary script, so a coding agent can write it. The [Agentic HOI4 Modding kit](/blog/agentic-hoi4-modding-kit) has a skill for the extender in its repository, newer than the package of 19 December. It tells the agent to decide with you whether the mod requires the extender, to write a fallback for every use and to say which abilities nobody has seen in a game yet.

[HOI4 Agent Tools](/blog/hoi4-agent-tools) 4.25.0 knows the `hse_` names. Its script check reports an unknown one with the nearest right name, a use without its stub trigger and a flag that changes the game without a fallback. Then load the mod, let an hour pass and read `hse.log`. [HOI4 Live Tools](/blog/hoi4-live-tools) lets the agent do that in the running game.
