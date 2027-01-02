---
title: "HOI4 Live Tools: letting an agent test and play in the running game"
short: "An MCP server through which a coding agent reads the running game, acts with ordinary player input, tests a mod against a plan and plays campaigns."
date: 2026-12-26
updated: 2027-01-02
kind: article
topic: Live Tools
order: 4
next: agentic-hoi4-modding-kit
cover: cover.jpg
coverAlt: "A German offensive in the west in the running game, with battle plan arrows and divisions, May 1940"
---

[HOI4 Live Tools](https://github.com/hoopsmc/HOI4-Live-Tools) is an MCP server that lets a coding agent work with a running game of Hearts of Iron IV, to test a mod or to play a campaign. Claude Code, Codex, Cursor and other MCP clients can use it. This article covers what it can do and how to run it, and [a second one on its internals](/blog/how-live-tools-works) follows how an order is verified and what each report proves.

Offline checks read files. They cannot show whether the game loads them, whether an event fires or whether a button does what its tooltip says. Live Tools closes that gap with a loop of reading the game's state, acting and reading again.

Reads cover the clock, economy, research, focus, production, construction, armies, fleets, air, diplomacy and the interface, without pausing the game. Actions use ordinary player input and return a receipt after checking the game. Testing derives a plan from what changed in the mod or takes one from the modding agent, runs it with the console, effects, events, screenshots and `error.log` and reports a verdict for each claim, and the tester never edits the mod. Campaign play follows standing plans and records metrics. For a mod's own content it can list what the mod adds, try its windows and save what worked as a skill.

The server starts in play mode, which refuses the console and the other test tools until test mode is switched on. It installs on Windows and macOS through [HOI4 Agentic Setup](/blog/hoi4-agentic-setup). On x86_64 Linux a separate reader inspects the game while you play. The platforms do not offer the same checks, the native reader depends on the game build, and a passed claim says nothing about whether a mod is fun.

## A file that passed the check and failed the load

An agent got one sentence, "Make me a Hy-Brasil mod." At one point the offline checks passed with 0 errors. Then the game loaded the mod. It reached the map, the country's own window opened with its bar at 80 of 100, and `error.log` held a row of these, here without the timestamps:

```
Error: unexpected token in file: "common/scripted_effects/HYB_truth_effects.txt" near line: 54 ( = )
Error: unexpected token in file: "common/scripted_effects/HYB_truth_effects.txt" near line: 57 ( = )
Error: unexpected token in file: "common/scripted_effects/HYB_truth_effects.txt" near line: 60 ( = )
```

Lines 54, 57 and 60 are the three weights of a `random_list`, written as `@` constants. The file loaded far enough for the game to start. The only sign on screen was the error counter in the corner, and it does not say which file was refused.

::figure src="load8-veil.webp" alt="The mod's Veil window in the game on 1 January 1936, bar at 80 of 100, with 59 errors shown in the corner" caption="That load. The window looks finished, and the corner says 59 errors. This run loaded the game with a script in a Linux copy, not with Live Tools."

Somebody has to start the game, look, and read the log after every change. Live Tools lets the agent do that part.

## What it does

HOI4 Live Tools is an [MCP](https://modelcontextprotocol.io/) server. MCP is the protocol a coding agent (Claude Code, Codex, Cursor, OpenCode) uses to call tools. With it the agent can read the game while it runs, act through the same mouse and keyboard a player uses, fire events and effects in a testing session, read the logs and write a report. It can also play campaigns from a plan.

Live Tools is experimental. [Version 1.7.0](https://github.com/hoopsmc/HOI4-Live-Tools/releases/tag/v1.7.0) supports Windows, Apple silicon Macs and Linux x86_64 on the same Steam open beta, 1.20.3.0.bb4c (9926). In 1.7.0 the agent can read the date, pause and resume without the telemetry mod, replies are smaller, an ignored START in the lobby is pressed again, and `hoi4-live modlog` makes [a report from the numbers a mod writes to its log](/wiki/tools/live-tools-mod-log). This version has been tested with recorded screens and has not been run in the game yet.

The [technical map of Live Tools](/blog/how-live-tools-works) follows one focus order through the journal and shows how a test plan and a campaign use the next reading of the game.

::figure src="loop-poland.mp4" alt="Battle plan arrows advancing into Poland in the running game" caption="The running game on macOS during test runs, cut and reframed for the tool's trailer."

## Read, act, read again

A key press can be sent and still do nothing. A pop-up may be in the way, the button may be greyed out, the window may have lost focus. So every action is checked against the game afterwards. The clock is the simplest case: pause and speed.

::drawing name="loop" alt="Read the state, let the agent decide, write the request to a journal, press the key, read again, then Verified or NotApplied" caption="One clock request on the macOS runtime. Click through the steps."

Actions on the macOS runtime answer with a receipt: `Verified`, `NotApplied` with the game's reason, or `Unconfirmed`. A refused action is never repeated blindly.

::figure src="loop-orders.mp4" alt="The order Take Poland, the game on the map, and a list of orders each marked verified" caption="Orders given and verified in the running game, cut from the trailer of the tool. Base game, test runs on macOS."

On an Apple silicon Mac, for a panel your mod adds, `hoi4_ui_inspect` lists every open window and widget. `hoi4_ui_act` then clicks one by its id and answers with what changed: windows that opened, text that changed, numbers that moved. It refuses before any input if the widget is hidden or greyed out. A click that spends something or cannot be undone needs `confirm_irreversible`.

On Windows, `hoi4_ocr` reads visible labels and `hoi4_click` can press a button by its text. The Python server grabs the screen before and after a click and reports how much changed, overall and near the click, with a picture. An action that knows what to expect fails with that picture when the expectation does not hold.

## Where the knowledge comes from

On macOS the runtime, written in Rust, reads the game's memory. It asks macOS for the right to read the process and copies the values out. It writes nothing there. Where a value lives depends on the exact game build, so it carries a table per build and refuses a build it has no table for. After a Steam update it stops until a release knows the new build.

::drawing name="reads" alt="What is read from memory, from the screen, from files and logs on macOS and on Windows" caption="The same question has a different source on each system."

Clicks need places. The runtime reads the positions of buttons from the game's own interface in memory and maps them into a 1920x1080 window at UI scale 1.0. If the window differs, it refuses input. An optional in-game module can post the same commands a click posts, through the game's own checks. It is experimental, single player only and off unless you start the game with it.

The console is a case where memory does not help. The game writes console replies to no log, so the reply comes back as a picture. For a trigger check the tool makes the game write the answer itself: each condition runs as an `if` whose `log` effect puts `TRUE` or `FALSE` into `game.log`.

::figure src="plan-lines.webp" size="small" alt="Green and red battle plan lines near Monterrey in the game" caption="Battle plan lines in the running game, as shown on the project's site."

### The error log

`error.log` is long and most of it may not be yours. Before a test the tool sets a mark, the place where the log ends at that moment, and later reads only what came after. A test run sets a new mark for each claim and names the lines that point into your mod's files. The Windows server also folds repeated lines into one with a count, so a bad line that fires every day stays readable.

## A test, from order to verdict

You can just say "Test my mod." The agent then derives a test plan from what changed. Or your modding agent sends one: the changed ids, and claims with a setup, an action, an expectation and a restore.

::drawing name="test" alt="The test plan is validated, files are checked, the error log is marked, claims run, neighbours are explored, the verdict goes back to the modding agent" caption="A claim the session cannot check is refused with its reason before the run starts."

The repository ships a worked example: a tiny invented mod with faults placed on purpose. Its test suite runs the plan against a stand-in game, so this is not a session in the real one. That test passes on the 1.5.2 sources. Here are the input and the answer, both shortened, the answer from the JSON report:

:::sides caption="The plan and the faulty event go in. Verdicts and findings with file and line come out. From tests/fixtures/testplan in the repository."
```hoi4 The mod's event
country_event = {
	id = pls.2
	title = pls.2.t
	picture = GFX_pls_missing_picture
	is_triggered_only = yes
	option = {
		name = pls.2.a
		country_event = pls.9
	}
}

# claim C2 of the plan:
# fire pls.1, choose option a,
# expect the flag
# pls_rearm_chosen and
# 50 more political power
```
```The report
C1 PASS  event opens, two options
C2 PASS  flag set, power +50
C3 PASS  no new log line from the mod
C4 PENDING_LOOK  is there a picture?

major  events/pls_events.txt:22
  event pls.2 shows the key
  'pls.2.t' as its title
major  events/pls_events.txt:22
  GFX_pls_missing_picture is
  defined in no interface/*.gfx
major  events/pls_events.txt:31
  event pls.2 fires pls.9, which
  no events file defines

10 findings, 32 of 34 items covered
```
:::

`PENDING_LOOK` is the honest verdict for things only eyes can settle. The tool saves a screenshot and asks the agent a precise question about it. The report also lists what was not covered and why.

The tester never edits your mod. The report goes back to the agent that writes it, which works with [the modding kit](/blog/agentic-hoi4-modding-kit), and that agent repairs.

## What stops it

::drawing name="stops" alt="Unknown game build, other window in front, irreversible click, test tool in a campaign, silent agent, system prompt" caption="The places where it refuses or ends instead of guessing."

Test tools such as the console, effects and events are for testing sessions. In a campaign started with `hoi4-live play` they are refused. `hoi4-live stop` ends a run and leaves the game open.

## Which version to install

On a Windows test run I can ask whether the right event opened and which flag it set. On an Apple silicon Mac the agent can read the running game, issue an order, save and reload. Those checks answer different questions. Seeing a flag change tells me the script ran. Loading that save again tells me whether its effect lasted.

| Platform | What to use |
| --- | --- |
| Windows x64 | The 1.7.0 installer for the current open beta |
| Apple silicon Mac | The 1.7.0 installer and the [macOS notes](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.7.0/docs/STATUS.md#limits-on-macos) |
| Linux x86_64 | Follow the [Linux installation steps](https://github.com/hoopsmc/HOI4-Live-Tools/releases/tag/v1.7.0). Start the native Steam game with `hoi4-live start`. The reader can inspect an event while you choose the answer. |

> [!LIMIT]
> The native reader checks the game build. If the check fails on Windows, some clock and state tools can still answer from other sources.

And a passed claim only says that the claim holds. It cannot tell you that your focus tree is dull.

## How to start

With Python 3.9 or newer and an MCP client installed, use the [download for your platform](/downloads#d-live). To move to 1.7.0 from an earlier version, run the installer again and restart the client. On Linux the release notes supersede the older installation guide inside the ZIP.

Then run `hoi4-live doctor`, which names each missing item and the step that fixes it. To test a mod, set `HOI4_TEST_MODE=1` in the `env` block of the server in your client's settings, restart the client, open your mod and say "Test my mod."

See [Testing a mod](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.7.0/docs/MOD_TESTING.md) for the test session and [the README](https://github.com/hoopsmc/HOI4-Live-Tools) for installation details.

## Where it sits

The kit writes the mod, [HOI4 Agent Tools](/blog/hoi4-agent-tools) check the files without the game, and Live Tools asks the game itself. Its findings, each with a place, the evidence and the steps to reproduce, are the next order for the kit. The whole chain is in [how an agent builds a mod](/blog/agentic-modding-workflow).
