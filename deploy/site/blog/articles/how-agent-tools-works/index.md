---
title: "Symbol resolution, tree rendering and checked edits in HOI4 Agent Tools"
short: "The internals of the Agent Tools MCP server: how it layers game and mod, names definitions, draws focus trees, guards edits, keeps long jobs and reports what it cannot resolve."
date: 2026-12-28
updated: 2026-12-31
kind: article
topic: Agent Tools
order: 18
next: hoi4-agent-tools
cover: cover.jpg
coverAlt: "How a focus plan and the current file are compared before a rewrite"
---

This article describes the internals of [HOI4 Agent Tools](https://github.com/hoopsmc/hoi4-agent-tools), the MCP server through which a coding agent reads, draws and edits a Hearts of Iron IV mod. Where the [introduction](/blog/hoi4-agent-tools) covers what the whole server offers, this one follows how it decides which source it is looking at and what an edit will move.

A mod is layered over the installed game, so one path can exist several times and one name can be defined in several places. A preview built from the wrong copy misleads, and so does an edit computed from a file that has changed since it was read.

The parts are followed in order: the layered file view that picks an owner for each path, the symbol index that records kind and location of each definition, the focus graph with its prerequisites and relative positions, the renderer that draws plaques from the game's sprites and font, the rewrite that compares a plan with the current file before saving, jobs that keep a long result when the client goes away, and mechanic tests.

The description follows [version 4.25.0](https://github.com/hoopsmc/hoi4-agent-tools/releases/tag/v4.25.0), which works offline. What depends on the running engine stays unresolved, and only a game test settles it.

::overview name="overview" alt="The route from a layered game and mod folder through the symbol index to inspection, drawing and checked edits. A worker can keep a long job alive. A mechanic test can leave a claim unresolved." caption="The working parts of [HOI4 Agent Tools 4.25.0](https://github.com/hoopsmc/hoi4-agent-tools/releases/tag/v4.25.0). Open a group to follow the files and messages through it."

## An icon with three owners

I want to move a branch of a focus tree two places to the right. One of its icons is wrong as well. A search turns up the icon in three files, each called `interface/shared.gfx`. The country can see only one version of that file. Changing either of the others could leave me looking at exactly the same tree after a restart. The three files come from a small test installation in the repository.

There is a similar trap in the move. A focus can have `x = 0` in the file and sit a long way to the right of the centre of the tree. It matters where the game starts counting.

The [introduction to Agent Tools](/blog/hoi4-agent-tools) shows what the previews look like. Here the subject is to follow the two questions an editor has to answer before changing anything. Which source did this part of the picture come from, and which other parts will move with it?

## One path can have several owners

::drawing name="layers" part="The files in use" alt="Game, installed expansions, dependencies and the current mod contribute files. A later copy of a path wins. A directory replacement can hide older files without supplying namesakes." caption="The [workspace resolver](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/core/workspace.ts) assigns the order. The [scanner](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/core/scanner.ts) applies it to files."

A coding client starts the server and calls its tools through the Model Context Protocol, or MCP. Each request can identify a workspace. For a mod, the workspace tells the server which directory it may edit and where to find the game and any other mods on which this one depends.

The base game comes first. The server discovers installed expansions, often called DLC, under the game directory and orders them by their internal numbers. The registered dependencies come next, in order, then the mod. A folder called `dlc099` with no expansion descriptor is poor evidence that the game has another expansion. The resolver looks for the descriptor.

Here is the small installation in the repository’s [source layer test](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/tests/unit/source-layers.test.ts). The test builds these folders itself. The right side condenses the records it expects from the scan. I have left off the common `interface/` prefix.

:::sides caption="Three copies of shared.gfx compete for the same path. The file earlier_only.gfx has a path of its own."
```text Source folders
game            shared.gfx
dlc018_earlier  shared.gfx
dlc018_earlier  earlier_only.gfx
dlc020_later    shared.gfx
mod             mod.gfx
```
```text Scan result
game            shadowed
dlc018_earlier  shadowed
dlc018_earlier  earlier_only.gfx
dlc020_later    shared.gfx
mod             mod.gfx
```
:::

The losing records carry `shadowedBy`. Keeping them makes it possible to explain why an edit had no effect. Set `includeGameDlc` to `false` in this workspace and the same scan sees just the game and mod. Now the base copy supplies the sprite.

A mod can also put `replace_path = "interface"` in its descriptor. That removes the earlier directory’s contribution even where the mod supplies no corresponding file. In our example the earlier expansion would lose its one surviving file too. A missing icon after a directory replacement is a good reason to inspect the descriptor before drawing a new icon.

## A name gets a kind and a location

::drawing name="index" part="The symbol index" alt="The scanner records file identities. The engine reads the selected bytes and returns definitions and references with positions. The index connects the records across the workspace." caption="The [engine request](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/core/engine-index.ts) and the [records the server keeps](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/core/index.ts)."

The list of files settles the case of two identical paths. Two different files can still define the same name. To find that kind of conflict the server needs to understand what the script says.

A **symbol** is a named thing such as an idea or a national focus. Its record includes the kind, the identifier, the path, the layer and, where available, a location in the source. A reference records what uses the name and what kind of thing it expects to find. Searching for the letters `rationing` would also find sentences in descriptions. Looking for a reference to the idea `rationing` asks a much narrower question.

The scanner takes a SHA-256 hash of a file, a short fingerprint of its bytes. The Rust program `hoi4-engine` can then take a list of paths and hashes for its `index-files` operation. That saves the server from sending an entire installation through the connection. There is a race here. A writer can save the file between the scan and the moment the engine opens it.

If the engine cannot read the expected bytes from that path, it answers `retry` for that file. The next request carries the bytes. The same arrangement works for a proposed file that so far exists only in memory. The engine parses the script and returns the names and references it found. The server joins the per-file answers in `SymbolIndex`.

An agent can now ask [`hoi4.impact_inspect`](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/docs/analysis.md) to start at that idea and follow the connections.

```json The idea example in the analysis guide
{
  "workspaceId": "current",
  "symbols": [{ "kind": "idea", "id": "rationing" }],
  "maxDepth": 12
}
```

The result links to a report with sources. A reference assembled during play can defeat this search. The report retains that uncertainty where it could affect the kind of symbol being followed.

## A prerequisite and a position are different links

::drawing name="inspect" part="Reading a focus tree" alt="Inspection imports a plan, follows relative positions and prerequisites, then separates structural errors from the layout assessment." caption="The [two-focus plan and layout checks](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/docs/focus.md) give the editor its starting point."

The JSON report from `hoi4.focus_inspect` contains a `plans` array. A plan describes a tree in terms an editor can change. Some parts, including the body of a reward, can travel as script text with their braces intact.

In the guide’s example, `my_root_focus` sits at (0, 0). The second focus names the first in its prerequisite group. It also names it in the following part of the plan.

```json The position of my_second_focus
{
  "mode": "relative",
  "x": 0,
  "y": 1,
  "relativeTo": "my_root_focus",
  "pinned": false
}
```

Move the root to (2, 0) and the second focus lands at (2, 1). Its own numbers stay the same. A focus with a fixed position and the same prerequisite would have stayed behind. To move a branch I want to find the position links first. Walking every prerequisite could move a neighbouring branch that merely shares an entry condition.

The prerequisites themselves have two levels. One group lists alternatives. Several such groups must all be satisfied. Flattening the groups into one list can make a route playable after only one of two required branches.

The inspector gives separate answers for structure and layout. Look at `validation.passed` for structure and `focus-layout-verdict` for layout. Two plaques on top of each other can block the layout. A branch that leaves a lot of empty space might earn a request for review. On a tree as small as this pair, the tool checks only hard defects. There is too little tree to say much about its proportions.

## Drawing the plaque the player would see

::drawing name="render" part="From script to pixels" alt="The same tree can become a structural drawing or a preview with sprites, decoded textures, titles and connectors. Missing artwork is reported against the affected focuses." caption="The [game view request](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/focus/game-render.ts) carries the computed layout to the drawing engine."

An icon name in a plan can be the name of a sprite, which tells the drawing code where to find an image. Our three copies of `shared.gfx` matter here. A perfectly readable texture on disk does no good if the selected sprite points somewhere else.

Ask `hoi4.focus_render` for `view: "game"`. The engine uses the focus window in `interface/nationalfocusview.gui`, the game’s bitmap font and the selected artwork. The output includes a PNG and a JSON report with the rectangle occupied by each focus. An SVG laid over the same coordinates lets the HTML viewer tell which focus is under the pointer. The agent can inspect a rectangle by id while a person looks at the whole branch.

A missing texture, sprite, font or glyph gets a `FOCUS_GAME_VIEW_ASSET_MISSING` diagnostic that identifies the affected focuses. A missing translation can leave the raw key on the plaque. Those are two different repairs.

The engine stays running between calls. It can reuse a decoded texture after checking its source on disk. A request for just the game view fails with `FOCUS_GAME_VIEW_UNAVAILABLE` if the engine is unavailable. The general render also has a schematic view, useful when the question is how the branches connect.

There is a limit to what the colours of those plaques mean. The preview gives a focus with no prerequisites the starting appearance and draws the others as unavailable. It does not evaluate the `available` and `bypass` conditions against a campaign. A country at war could see a different choice.

## Giving an edit a starting point

::drawing name="rewrite" part="A checked rewrite" alt="A focus edit starts with the inspected plan and the current source, compares positions and checks the proposed change. An unsuccessful check after the write restores the earlier files." caption="The [drift comparison](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/focus/drift.ts) distinguishes a changed file from a changed tree. The [rewrite service](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/focus/service.ts) prepares the transaction."

Suppose I inspect the tree, move the root in my copy of the plan and send the plan to `hoi4.focus_rewrite`. In the meantime somebody has changed the root’s reward from 50 political power to 25. My plan still contains 50. A simple export would quietly put the old reward back.

The imported plan carries two hashes in `provenance`. One describes the bytes of the source. The other describes the plan as imported. The server can read today’s source back into a plan and distinguish a change of indentation from a change to the reward. In this example the MCP tool answers `FOCUS_SOURCE_CHANGED_SINCE_PLAN` and leaves the file alone. I need to inspect again and repeat the move on the plan with 25 in it.

An editor can also ask for `layoutMode: "compact"` to improve the spacing. Pin the focuses that should stay put and limit the search to the branch that needs attention. When I want to place new focuses without shifting the neighbours, the `placement` option has a separate `allowShift` switch. It defaults to false. If the engine finds no room it can report the columns and focuses that a shift would affect.

A transaction groups the writes and the checks that decide whether the edit may stand. An interactive editor can ask for `answerBeforeCheck: true` to redraw as soon as the edit is on disk. In that case the answer includes `afterEditCheck` with a job id and the status `running`. Read `hoi4.job_inspect` with that id before treating the move as final. If the check fails, the transaction restores the earlier files and the job ends with `JOB_REWRITE_RESTORED`.

## Keeping the answer when the client goes away

::drawing name="jobs" part="Background work" alt="The client keeps a task handle while a worker runs the tool. A later call with the same identity retrieves the status and the saved result." caption="The [task protocol and request keys](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/docs/jobs.md) and the [worker host](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/src/hoi4_agent_tools/core/job-worker-host.ts) solve different parts of a long call."

A large preview can take longer than a client wants to hold a request open. With an ordinary call the client waits for the tool result. If client and server agree to use MCP tasks, the client can ask for a task, disconnect and return with the same authorised identity. The modern adapter includes the final result in `tasks/get`.

The server gives the work to a separate process. A worker that has just read the mod may still have the indexes for the next inspection. By default it can wait 180 seconds for more work without holding an execution slot. Set `jobWorkerIdleSeconds` to zero to start fresh each time. The server also discards a worker after its job fails.

For a background rewrite the caller supplies a `requestKey`. Consider a lost connection after the files were saved but before the task handle arrived. Repeating the identical request with the same key can recover the original task and result. Changing the requested coordinates while reusing the key is an error. The second move needs a key of its own.

A completed task can contain a tool error. A refusal to overwrite my colleague’s reward is a perfectly good answer to a request. If the worker could not finish executing the tool, the task itself failed. A client that shows only a green tick for completion loses that distinction.

## Where a test runs out of information

::drawing name="unresolved" part="An unresolved result" alt="A test follows each deduction as well as the final balance. Unknown effects can leave an assertion undecidable. A complete trace can show two payments even when a refund hid one." caption="The [mechanic test guide](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/docs/mechanics.md) defines the assertions. The [interpreter tests](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/tests/unit/mechanic-interpreter.test.ts) supply the envoy example below."

A move is easy to check by reading the coordinates back. Checking what a reward does takes some starting state. The repository has an example with a treasury of 10 and a country flag called `envoy_ready`. A flag records whether a named condition has been set.

:::sides caption="The script from the interpreter test and the two outcomes it expects. Both runs declare the list of flags complete."
```hoi4 Effect
if = {
  limit = { has_country_flag = envoy_ready }
  add_to_variable = { treasury = -3 }
  clr_country_flag = envoy_ready
  set_country_flag = envoy_sent
}
```
```text Selected results
Start with envoy_ready
  treasury    7
  flags       envoy_sent

Start with no flags
  treasury   10
  flags       none
```
:::

The setting `closedFlags: true` does real work here. It means every flag omitted from the list is clear. Leave the list open and omit `envoy_ready` and the interpreter lacks the fact that decides the branch. Reporting 10 would quietly assume that the envoy was never ready.

The `single_payment` assertion checks the trace as well as the change of balance. Charging 3 twice and returning 3 leaves the same 7 in the treasury. It also leaves two deductions in the trace, which lets the test reject the result. If an unsupported effect could have written anything, a balance assertion can instead come back `unresolved`.

To try the editors, set `HOI4_AGENT_TOOLS_PROFILES` to `core,advanced` in the [client configuration](https://github.com/hoopsmc/hoi4-agent-tools/blob/v4.25.0/docs/setup.md) and ask for an inspection of one tree you know. I would keep the plan, the picture and the exact condition that still needs a game. That last item gives [Live Tools](/blog/hoi4-live-tools) a concrete test to run, right down to the flag to set and the balance to read.
