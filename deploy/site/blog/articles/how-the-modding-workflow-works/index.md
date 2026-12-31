---
title: "How the HOI4 modding workflow works"
short: "“Make me a Hy-Brasil mod.” Follow that request through the files, the tools and the running game, down to the check that now catches a missing army."
date: 2026-12-28
updated: 2026-12-31
kind: article
topic: Workflow
order: 20
next: agentic-modding-workflow
cover: cover.jpg
coverAlt: "The messages between the writer, Imagegen and a reader who judges the flag at game size"
---

::overview name="workflow" alt="The Hy-Brasil mod from a request to a shared check. Planning branches into research and design. Writers share ids, art and script meet in the mod, and live results feed a repair and a regression test." caption="The paths through the island example. Gold marks a choice by a person, violet an agent, blue a tool, grey a file and green the game. A dashed red box needs attention. The custom model is an alternative."

The instruction was “Make me a Hy-Brasil mod.” By the time the island had a coast, the map tool had already written a warning about it. State 1084 had no owner. The agent still had to create the country that would own it.

That warning makes a useful test of a modding system. Stop on every complaint and the country never gets built. Ignore warnings during construction and the island may still be unowned when the game starts. The way out is to give the missing work a name, make other work depend on it and come back with a different check once it exists.

The [account of the two-hour run](/blog/agentic-modding-workflow) has the game pictures and the five loads. Here I follow the data. The example is from 24 December. I use release [package-2026-12-30 of the public kit](https://github.com/hoopsmc/Agentic-HOI4-Modding/tree/package-2026-12-30) to explain how that package organises the work. Where the run took a different route, I say so.

> [!NOTE]
> Updated for package-2026-12-30: the living design document, the mod wiki, the review of player enjoyment and the ready gate are now described. The island run came before them.

## The first answer sets the size

::drawing name="scope" inside="how-agentic-setup-works how-the-modding-kit-works" part="Scope and setup" alt="The planning command creates a ledger. The user supplies the depth while helpers collect sources. The available art route is recorded in decisions.md." caption="The opening turn in the kit’s [planning round](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-new-mod/references/planning-round.md)."

An island could mean a flag and a few events for Ireland. It could also mean new land, a playable country and a rule about when the island disappears. Both fit the sentence. One of them changes the map for every country in the game.

The coding client is the program that gives a language model access to files and tools. A **skill** is a set of instructions the client can load for a particular job. For a request this large the kit has a skill called `hoi4-new-mod`. It starts by looking at the folder. An existing mod may already have a setting, a date and a list of things the player should be able to do.

```text Starting the plan in a new mod folder
python -B .tools/check.py plan --start mod --name "Hy-Brasil"
python -B .tools/check.py plan --depth ask
```

The first command starts a ledger in the `planning` state and prepares files for research, possible directions and the vision. The second records a stop. A reply is needed when the request left the size open and the user wants a say in it. The four settings are `quick` for a trial, `live` for an early playable version built together, `solid` for a complete small mod and `thorough` for a deeper one in stages. In this example the answer asked for both live work and depth. The first piece stays small.

The client also needs to know which work it can actually do. [Agentic Setup](/blog/hoi4-agentic-setup) can install the kit and register tool servers with the client. A server exposes named operations the model can request. Without an image route the plan has to say whose pictures to use. Without a route into the game the player gets a list of things to try. The island run used a manual installation.

## A design the player can test

::drawing name="plan" inside="how-the-modding-kit-works how-chaosx-bot-works" part="Research and choices" alt="Research feeds design alternatives. A selected direction produces a promise in vision.md, and a feature in the ledger names that promise. Map review can change the plan." caption="How the kit connects a source, a design choice and a feature. The map checkpoint catches a change while it can still be drawn cheaply."

Four helpers could start while the user considered the first question. They looked into the legend, its later history, its appearance and what other games had done with it. A useful entry in `research.md` records where the fact came from and what it changes in the mod. The island’s seven-year appearance suggests a date the player could prepare for. It says very little about what to do in the intervening months.

That gap is where the designs diverge. In one, the island is a refuge. In another, mapmakers have invented it. The chosen design gave it a value called the Veil, with the mapmakers’ story behind it. The first promise in `vision.md`, labelled `V-1`, was that the player could see why the value changed each month and could pay a price to change it.

A promise like that tells the programmer what needs to meet. A monthly effect changes a number. The window explains the change. A choice has to reach the same number and exact a cost. A mock-up can show the bar in the right place while every one of those connections is missing.

In package-2026-12-30 `docs/mod/brief.md` holds or links to a **living game design document**: what the player wants, what is scarce and how one system changes another. An expansion revises the same document. For gameplay, one example of a player’s choice also goes into the feature’s acceptance lines: what the player sees, what they can do and what they risk.

The kit separates the size of the mod from how often to ask about it. The default `checkpoints` setting gives the user four stops, at the concept, the ledger, the playable result and release. A decision in `decisions.md` carries its origin. That lets a later session tell a suggestion the agent made from an answer the player gave.

## Names that let two writers start together

::drawing name="writing" inside="how-agent-tools-works how-the-modding-kit-works" part="Map and parallel work" alt="The map needs a seventh name and an owner. Two writers share a reserved event id and write separate files. The mod wiki is updated, the joined files are checked and an auditor judges the player’s choice." caption="The island map call followed by an example of two writers using the kit’s [shared names and file assignments](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-new-mod/references/side-by-side.md)."

A **ledger** is a JSON file with a row for each piece that can be built and checked on its own. In `docs/mod/ledger.json`, a row names the features it needs in `depends_on`, the files its writer may change in `owns`, and the promises it serves in `vision`. It starts with `passes` set to `false`. A file can exist before a single one of the player’s wishes works.

Here is what one action on the map actually returned. The geography file described the new coast. The state settings asked for groups of twelve provinces and supplied six names.

:::sides caption="Selected fields from the Hy-Brasil call and reply. The warning below came with the result."
```json Map request
{
  "kind": "add_landmass",
  "geographyPath":
    "docs/mod/map/hybrasil_add_landmass.json",
  "look": "fertile",
  "provinces": { "landProvincePixels": 110 },
  "rivers": { "count": 4 }
}
```
```json Map reply
{
  "code": "MAP_CHANGES_APPLIED",
  "changedFilesTotal": 24
}
```
:::

```text Warning in the same reply
MAP_STATE_OWNER_MISSING: State 1084 has
no owner and is unsafe for many effects
```

The tool wrote seven states. One needed a name, which became Nisbet Reach. The ownership warning had a different destination, the country work. A **tag** is the short identifier by which script refers to a country. Once there is a tag, `HYB`, the state files can assign the island to it. A capital uses a state number. A division needs a province within the land. Substituting one kind of number for the other is easy if all a helper gets is the word “island”.

The kit puts the agreed names in `docs/mod/common-base.md`. A focus writer can call an event by its reserved id while another writer builds the event. They need separate files and a shared idea of what the event does. The command `python -B .tools/check.py gate --next` lists the features whose dependencies allow a start. When one finishes, the next eligible one can begin while the others are still working. Whoever joins the files has to check the references across that boundary.

For gameplay, the builder and `hoi4-feature-completion-auditor` both get the player’s example, and the auditor traces the choice from its first cue to the outcome to judge whether it is worth playing. A passing ledger check cannot judge that. The skill `hoi4-mod-wiki` keeps an illustrated guide to the mod for its players. Each handoff names the pages it changes or says why none change, and the guide is reviewed before the release stop.

## The flag as a set of files

::drawing name="assets" inside="how-imagegen-works how-hoi4-portraits-works" part="Art and registration" alt="The writer requests a flag. Imagegen makes game sizes and a separate reader judges the emblem without the brief. The revision still leaves a design question open." caption="The flag review, condensed from the island run. The pixel dimensions come from [Imagegen’s flag variants](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/crates/imagegen-core/src/builtin.rs)."

A country tag is also enough to settle the beginning of a flag’s file name. The artist can work before the last focus has been written. The large picture in this run had a bronze disc with a channel through it. The smallest version had ten pixels across to carry that idea.

[Imagegen](/blog/hoi4-imagegen) uses an asset family to decide what to write. A flag gets TGA files in `gfx/flags`, `gfx/flags/medium` and `gfx/flags/small`. The three sizes belong to one design. A thin gap that looks like a channel at full size can close up when the picture is reduced.

::pair left="raw-flag.webp" leftAlt="Bronze disc crossed by a channel on the large green flag" leftLabel="The first design" right="game-flag.webp" rightAlt="Enlargement of the 82 by 52 pixel game flag" rightLabel="82 × 52, enlarged" caption="The first flag from 24 December, before and after the conversion shown in the [flag example](/blog/hoi4-imagegen)."

In this run a separate reader saw the art under the name X. Could it belong to another country? Several rounds left that question open. A later review rejected version five because the channel disappeared at the smallest size. Version four stayed in the mod. A file check can accept every size and still say nothing about whether the emblem is distinctive.

A portrait has another connection to make. A sprite is a name the interface can use to find a texture. A `.gfx` entry pairs that name with the path to the `.dds` picture. Imagegen can leave the entry in `gfx_handoff.md` for the writer who owns the interface file, or insert it in `register` mode. Both writers inserting it would defeat the point of assigning the file to one of them.

## The optional path through a skeleton

::drawing name="models" inside="how-blender-tools-works" part="Models and movement" alt="An imported mesh supplies a surface and a skeleton. The matching animation goes on the selected armature. A broken binding returns to the check before export." caption="A separate example using [Blender Tools 0.1.0](https://github.com/hoopsmc/hoi4-blender-tools/tree/v0.1.0). Hy-Brasil used the game’s soldiers and ships."

A picture of a unit settles its appearance from one direction. For a unit that moves on the map the artist needs a surface and a way to move it. The surface in a `.mesh` file is built from triangles. Each corner has a position and coordinates that say where to sample the texture. A **weight** says how strongly a point follows a particular bone when the bone moves.

In Blender the object containing those bones is the armature. Select it before importing the `.anim` file. Now the clip has a skeleton to act on. If the file pairs are wrong, a convincing still image is a poor guide to what happens when the shoulder turns.

The [Blender add-on](/blog/hoi4-blender-tools) has a Map Distance view for judging the silhouette at roughly the size a player sees. It uses Blender’s lighting. Export a copy and reopen it to check what survived the trip through the writer. Seeing the clip play there still leaves the game’s choice of model and animation to check.

## An answer the file test has to leave open

::drawing name="checks" inside="how-agent-tools-works how-the-modding-kit-works" part="File checks" alt="A script check, a render and a number test answer different questions. An unresolved assertion goes to the running game with the original input and expected value. Before a build is called ready, the ready gate checks the ledger and files." caption="The separate results of [Agent Tools](/blog/hoi4-agent-tools) and, in the last row, the kit’s [ready gate](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.tools/audits/mod_gate.py). The [mechanic service](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/mechanic/service.ts) counts passed, failed and unresolved assertions separately."

In HOI4 a **scope** is the object a line of script acts on, such as a country or a state. A real command can still be wrong for the current scope. Give the effect body to `hoi4.script_validate`. It checks the command against the available documentation and can return `valid: false` for a scope error. The file check `hoi4.script_guard` catches unknown names. A different operation, `hoi4.focus_render`, draws the focus positions and the lines between them. The picture can expose an unreadable crossing in perfectly legal script.

The question about the Veil was narrower. Start with 80, run the monthly rule once and expect 82. The offline test returned `MECHANIC_TEST_UNRESOLVED` with zero passed and zero failed. If the caller reduces the result to “failed equals zero”, that case becomes a success.

Keep the status with the counts. An assertion is a statement about the expected result. The service records the revision it read and returns a link to a report. A caller can keep the starting value, the step and the expected value together until a test can decide the assertion. That is a much smaller job to hand to the game than “try the mod”.

Before anyone is told that a build is ready to play or review, `python -B .tools/check.py gate --ready` has to exit 0 on the current ledger and files. The stamp it leaves goes stale with the next edit. The plain `gate` command also fails without a current stamp.

## A game test with a known starting point

::drawing name="live" inside="how-live-tools-works how-the-script-extender-works" part="Game test and repair" alt="A script loads HYB, observes an error and a successful monthly change, then repeats the load after the history repair. A later test calls Lift and records the lower value." caption="The script and game in the recorded run."

The island test used a script and a separate game installation. The script selected HYB, ran the monthly rule and read the log. The first application moved the Veil to 82. In a later test a call to the action behind Lift took it to 70. The window showed a shorter bar.

::pair left="veil-82.webp" leftAlt="The Veil window reads 82 of 100" leftLabel="After the monthly rule" right="veil-70.webp" rightAlt="The Veil window reads 70 and the bar is shorter" rightLabel="After Lift" caption="Two game captures from separate loads of the repaired island. A script called the action. Whether a player’s click reaches it is a separate test."

For that last question [Live Tools](/blog/hoi4-live-tools) can supply player input and check the result against the running game. A receipt records what happened after an action. Keep the date, the screen and the relevant log lines with the claim. If the value stayed at 82, a picture showing which window was open helps distinguish a missed button from an effect that ran and left the number alone.

Some mods also need a new event from the game itself. A battle can feed an `on_action`, a point where mod script runs in response to an occurrence, through the optional [Script Extender](/blog/hoi4-script-extender) on its supported Windows build. The island test needed neither extension nor a new battle event.

## A check that knows where the line belongs

::drawing name="learn" inside="how-the-modding-kit-works" part="A reusable check" alt="A parser walks country history blocks. The same oob field produces an error in a conditional and passes in a date block. The test expects exactly one finding." caption="The public kit’s [start rules](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.tools/audits/start_rules.py) and [regression cases](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.tools/tests/test_start_rules.py)."

The first load also had a country with no army. The log called `oob` an unknown effect. An order of battle is the file that supplies starting forces. In a country history file `oob` can name that file directly. Inside an `if`, the game expects an effect. The effect is called `set_oob`.

:::sides caption="The two relevant forms in the island’s country history, shortened. The repaired army loads independently of the fleet choice."
```hoi4 Before
if = {
    limit = { has_dlc = "Man the Guns" }
    oob = "HYB_1936"
}
```
```hoi4 After
set_oob = "HYB_1936"
```
:::

On the second load the army was there. Turning that repair into a check takes another example, one that must be left alone. A search for `oob` would flag correct history in other mods. The kit’s parser keeps nested blocks. When the check enters a block it looks at the key that opened it. Direct children of `if`, `else_if` and `else` get the conditional treatment. A date block does not.

The regression test writes both cases into one small country file. It expects exactly one `LOAD-OOB-IN-IF` finding, on line 3. If a change misses the bad line, the list is empty. If it starts rejecting the valid date block, the list is too long. Both mistakes break the test.

That check is in the public kit source. A mod with an older installed copy still has the rules that came with that copy. For a question about which tool or version supplies a check, [ChaosX Bot](/blog/how-chaosx-bot-works) can look up the tools’ public documentation and release material. For the country itself, the useful answer is now a file, a line and the effect to put there.
