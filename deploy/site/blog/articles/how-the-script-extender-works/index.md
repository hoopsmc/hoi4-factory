---
title: "Loader, battle hooks and ground painting in the HOI4 Script Extender"
short: "The internals of the Script Extender DLL: how it admits a game build, carries a battle into mod script, colours the ground from state flags, shares windows between mods and behaves after a load."
date: 2026-12-29
updated: 2026-12-31
kind: article
topic: Script Extender
order: 17
next: hoi4-script-extender
cover: cover.jpg
coverAlt: "A battle report carries the two countries and the state into a mod’s script"
---

This article explains the internals of the [HOI4 Script Extender](https://github.com/hoopsmc/hoi4-script-extender), a DLL beside `hoi4.exe` that adds on_actions, flags and triggers to Hearts of Iron IV modding. The [introduction to the extender](/blog/hoi4-script-extender) lists what a mod can do with it.

A library inside a running game has to solve several problems that a script mod never meets. It must not touch a build it does not know, it has to report an event at a moment when script can safely react, and what it changes has to make sense again after a save is loaded.

The path runs through the Windows loader that admits a known build, modules that report which abilities they have, the battle report that is delivered to script at the end of the game hour, the return trip in which a state flag changes the drawn ground, insertions that let two mods share a window, and the rules for loading saves and joining shared games.

The example is [version 0.2.0](https://github.com/hoopsmc/hoi4-script-extender/releases/tag/v0.2.0) on Windows x64 with the Steam open beta 1.20.3.0.bb4c. The extender reports where something happened and the mod decides what follows. Script receives the state of a province, not its number.

::overview name="overview" alt="The Windows loader admits a known game build. Modules report what they can do. A battle supplies a state to script, a flag changes the picture and two mods share a window. Loading a save or joining a shared game changes what can run." caption="The paths through [HOI4 Script Extender 0.2.0](https://github.com/hoopsmc/hoi4-script-extender/releases/tag/v0.2.0). The example uses its Windows x64 release for the Steam open beta 1.20.3.0.bb4c, build 9926."

## Who decides what a victory does

In the [battle recording](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/README.md) a state in Ethiopia lights up red as fighting starts. When the battle is won, the ground turns to ash. There is a decision hidden in that picture. The extender knows where the battle took place. The mod decides what a victory should do to the land.

The design keeps those decisions separate. Another mod might count victories, give a country a medal or do nothing until it has won three battles in the same state. None of that should require a new version of the program that reports the battle.

The [introduction to the Script Extender](/blog/hoi4-script-extender) shows the results in the game. The sections below follow how the information gets from the fighting to the mod and from the mod to the map.

## The first decision belongs to the loader

::drawing name="startup" part="Loading the extender" alt="At startup the game loads the local library. Normal multimedia calls continue to Windows. Markers and a check of the game build decide whether any extender work may start." caption="The [installation and startup rules](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/README.md#install-and-remove) for the released library."

When the game starts, Windows loads `winmm.dll` from beside `hoi4.exe`. A DLL is a library of code a program can use while it runs. The extender supplies a library with that name and passes the ordinary multimedia calls on to Windows. That also explains a practical limit of the installation. If another tool already owns that file beside the game, leave it there. Both tools would need the same name.

The library gets a chance to initialise before the game reads the mod. It looks for the empty marker file `hse-disabled.txt` beside the game. With that file present, the extender stays off for the whole run. Another marker, `hse-shared.txt`, selects a restricted visual mode. If both files are there, disabled wins.

The extender checks the executable against a known SHA-256 digest. A digest is a fingerprint made from the contents of the file. The version a player can read in a menu is useful when choosing a download. The digest tells the loader whether it has the exact program it was built to recognise.

On an unknown build the extender leaves the game alone. On a recognised one it still checks the places where it needs to observe the running program. Another tool could already have changed one of them. The file `hse.log` records `ON` with the version or `OFF` with the reason. There can be more to read after an `ON`.

## How script asks for one ability

::drawing name="switches" part="Modules and switches" alt="The core checks each module. A successful installation changes the answer read from that feature’s trigger file. A missing feature leaves a working fallback." caption="The [mod interface](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/INTERFACE.md) and the [battle trigger in the example mod](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/demo-mod/hse_moments_demo/common/scripted_triggers/hse_feature_battles.txt)."

A module is the part of the extender responsible for one ability. Reporting land battles and colouring the ground are separate modules. If one fails its checks the others can still work. A mod that needs battle reports can ask `hse_feature_battles`. Asking `hse_present` would tell it only that the extender is there.

The following file goes into the mod’s `common/scripted_triggers` directory. A scripted trigger is a named condition that another piece of script can test.

```hoi4 hse_feature_battles.txt
hse_feature_battles = {
    hidden_trigger = { always = no }
}
```

That really is the whole definition in the example. With the mod unpacked and the battle module installed, the extender supplies a different answer when the game reads the file. The game sees yes. Open the file in an editor during the campaign and it still says no. The replacement lasts for the read. Nothing has to change the mod back when the game closes.

The distinction matters for zipped mods. The game can read an entry in an archive without opening an individual file by the name the extender expects. The trigger then keeps its original answer even while battle reports arrive. A mod that awards points every week as a substitute for battle reports could now award both sets of points. Ship each trigger you use unpacked and unchanged.

## The country that lost its last division

::drawing name="battle" part="A battle reaches script" alt="The battle module remembers the participating countries. It queues a report per country with the first opponent and the state. At the end of the hour the reports run in order." caption="The [battle example](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/demo-mod/hse_moments_demo/common/on_actions/hse_moments_demo_on_actions.txt) logs the three scopes a mod receives."

An `on_action` is a point at which the game can run script supplied by mods. The extender adds `hse_on_battle_started`, `hse_on_battle_won` and `hse_on_battle_lost` for land combat. Several mods can listen to the same one.

Start with a battle in which three divisions on one side all belong to the same country. Marching three divisions into a fight should give that country one start report. The module gathers distinct countries from the divisions on each side. If an ally also has a division there, the ally gets its own report.

It keeps the lists from the start. At the end of the battle it can collect the participants again, but one side may have no divisions left to count. For an empty side the module uses the countries it kept. Otherwise the very defeat a mod wanted to record could have removed the last evidence of who lost.

A report names three **scopes**, the objects to which the script can refer. `ROOT` is the country receiving this report. `FROM` is the first country on the opposing side. `FROM.FROM` is the state where the battle took place. A mod that sends a message to `FROM` has addressed one opponent. It has no list of every enemy in the battle.

The code observing combat makes a note. Running arbitrary mod effects while the game is still working through the combat could change the world underneath that calculation. The extender keeps the notes in order and hands them to script after the game hour finishes. Rebuilding a battle while loading a save falls outside that hourly reporting window. It can supply the participants needed later without paying a second reward for the start.

## The trip back to the ground

::drawing name="ground" part="A flag becomes ash" alt="The mod sets a flag on a state. The ground module selects a tint, supplies the provinces and lets the map shader draw a soft edge. A simpler striped picture remains possible." caption="The [ground flags and their priorities](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/ABILITIES.md) and two excerpts from the [release examples](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/README.md#what-a-mod-can-do)."

Here are two parts of the public examples. On the left the battle tells the mod which state to colour. On the right a separate example names state 41 directly. The long form of `set_state_flag` gives the effect a strength.

:::sides caption="The battle listener requests a red glow. The second example requests burned ground at 80 percent in one named state."
```hoi4 Battle starts
hse_on_battle_started = {
    effect = { FROM.FROM = {
        set_state_flag =
            hse_ground_glow_red
    } }
}
```
```hoi4 Burn one state
41 = { set_state_flag = {
    flag = hse_ground_burned
    value = 80
} }
```
:::

To connect the examples, use the state in `FROM.FROM` in the victory report where the second example uses 41. In that scope clear `hse_ground_glow_red` with `clr_state_flag` and set `hse_ground_burned`. That makes a design choice visible. A state may contain several battles. If the first victory should leave the warning light on until the last battle ends, the mod needs to keep count.

A state flag belongs to the campaign. The picture has a shorter life. The ground module reads the flags and works out which provinces need colour. Most flag changes need the clock to advance a game hour. Burned ground takes priority over frost and frost over darkness. The available strengths run from 20 to 90 percent in steps of ten. Clearing the winning flag can reveal a lower-priority tint that was there all along.

Occupied provinces already have a way to carry a colour and a strength to the map for diagonal stripes. The extender uses that route. It also supplies extra drawing instructions as the game reads the ground shader, the small program that decides the colour of a point on the map.

The shader can recognise a request for ash and draw brown and black patches through which the underlying land still shows. To soften a state border it samples the surrounding mask at sixteen points and gives the nearer samples more weight. The mask is a picture saying where the effect applies. If the extra instructions cannot be fitted into the shader, the ordinary stripe path can still show the colour. At a shallow coast the edge can look stepped.

The state has the same terrain it had a moment ago. A movement penalty or a cost to rebuild farms would be another effect for the mod to apply.

## Two mods change one window

::drawing name="window" part="A shared window" alt="Two insertion files target named elements in the same window. Compatible edits share one result. A conflicting replacement leaves the first change in place and the missing part can be reported to script." caption="The [insertions language](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/ABILITIES.md#insertions) and its [grouping and missing-part rules](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/INTERFACE.md#grouping-insertions)."

Suppose one mod wants to move the glow on an alert and another wants to make it smaller. If each supplies a whole copy of `interface/alerts.gui`, the game has to choose a file. Instead the mods can put short instructions in their own `hse/insertions` directories. Here I have divided the public example between two files to show what each author would supply.

:::sides caption="Two independent changes to the same named element. Each path starts at the outer window."
```text First mod
file interface/alerts.gui
of global_alerticon_window
of red_alert_glow
move 4 3
```
```text Second mod
file interface/alerts.gui
of global_alerticon_window
of red_alert_glow
set scale = 0.8
```
:::

The two `of` lines identify a window and then a child inside it. Each path is good for one change. The first instruction adds to the current position. The second sets a different property, so the result can include both edits.

The extender orders the enabled mods using descriptor names and declared dependencies. This approximates the game’s order. If both authors ask for different moves of that same element, the first move stays. The second counts as missing. There is a useful subtlety here. If the element itself is absent, a `move` or `set` has nothing to change and does not count as missing. An `add` that cannot find its intended parent does.

An author can name a group with `part signal_alerts` and ship the corresponding `hse_missing_signal_alerts` trigger. That lets the mod tell the player what it lost. Part names are shared, so the prefix matters. The separate `together` instruction lets a set of edits to one file stand or fall as a group. That is useful when one piece of drawing code depends on another.

## Loading an earlier campaign

::drawing name="saves" part="Saving and loading" alt="The save carries ordinary flags and the results of effects. Loading a campaign replaces the old map state, and the extender reads the newly loaded flags to prepare the picture again." caption="The [rules for existing saves](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/README.md#install-and-remove) and the [staged coast example](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/LAND.md) in this release."

Save before the battle, win it and save again. The later campaign can contain the flag that asks for ash and the extra point of war support from the [ten-line example](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/README.md#a-mod-in-ten-lines). Neither save needs a picture of every black patch. After a successful load the extender can read the restored flags and prepare the ground again, even while the clock is paused. Browsing the list of saves should leave the current picture alone.

Removing the library stops it from drawing the ash. The flag can remain in the save and bring the ash back when the library returns. A reward already paid by script can stay in the treasury throughout. Removing the library is a poor way to undo a campaign decision.

The experimental [Talvyr example](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/LAND.md#start-with-a-new-country) shows why the map files matter too. The campaign stores the stage reached by a chain of reclaimed states. The mod already supplies those provinces on its map. Covering one with water does not create a sea route through it. The example asks the tester to save after the second step, finish the third and reload while paused. The third stretch should be underwater again. That is a test the guide asks for, and the country example still needs its full game check.

## The difference between a startup answer and a shared game

::drawing name="shared" part="Shared games" alt="A marker selects visual mode at startup. It leaves trigger files unchanged and limits file edits. A shared session suppresses rules. Matching checksums alone cannot establish that two campaigns will stay in step." caption="The release’s [multiplayer notes](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/MULTIPLAYER.md) distinguish visual mode from the restrictions applied when a shared game opens."

The game reads the feature triggers before it knows who will join the campaign. In an ordinary launch a trigger can therefore have answered yes for a rule that later stays off in a shared game. Battle reports are among the things that stay off.

With `hse-shared.txt` present at startup, the extender leaves the trigger files alone from the beginning. It limits insertions to `interface`, `gfx` and `localisation`. The choice lasts for the whole process, even if the player subsequently opens a private campaign.

For a visual effect, put the same ordinary state flag into the event on every computer. Leave it outside a test of `hse_feature_ground`. In visual mode that trigger keeps the fallback answer, so a positive test would prevent the mod from setting the flag the renderer needs.

Multiplayer is unverified in 0.2.0. Matching lobby checksums say very little about what happens ten days into a campaign or after a joint reload. For a session people need to rely on, the [release guide](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.2.0/docs/MULTIPLAYER.md) recommends taking the extender out on every computer and using a mod that works without it.
