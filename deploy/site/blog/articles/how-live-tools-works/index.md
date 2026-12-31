---
title: "Game state, order receipts and test verdicts inside HOI4 Live Tools"
short: "The internals of HOI4 Live Tools: where each fact about the running game comes from, how an order is verified and journalled, and how test plans and campaign plans use the same reads."
date: 2026-12-28
updated: 2026-12-31
kind: article
topic: Live Tools
order: 19
next: hoi4-live-tools
cover: cover.jpg
coverAlt: "The Mac action journal from a new request to a verified, refused, different or uncertain result"
---

This article describes how [HOI4 Live Tools](https://github.com/hoopsmc/HOI4-Live-Tools) works inside: the MCP server with which a coding agent observes a running Hearts of Iron IV, gives orders and tests mods. The [introduction to Live Tools](/blog/hoi4-live-tools) says what a modder or player can do with it. This one asks what each report actually proves.

The difficulty is that a click does not show that an order worked. A reply can get lost after the game already acted, a window can show the right name while the country does something else, and a sent order repeated blindly happens twice.

The system therefore separates sources by what they can prove: the game's state, the screen and the log files. An order goes through the normal interface, is checked against the game afterwards and is written to a journal that ends in verified, refused, different or uncertain. A test plan gives every claim its own verdict. A campaign plan runs on the game clock and supplies the work of the next hour. The same observations feed all three.

The order examples come from an Apple silicon Mac. The Windows server works differently, the platforms can check different things, and a passed claim holds only for what it names.

::overview name="overview" alt="The Live Tools system from reading a running game through a focus order and its receipt. A test plan measures claims and a standing campaign plan supplies hourly work. Windows and Mac use different readers and controls." caption="The paths through Live Tools 1.6.0. Open the part that interests you. The test and the campaign run in separate sessions."

## Three ways to report that a focus started

Start a national focus for the country I am playing. There are several ways a program could tell me it succeeded. It could show where it clicked. It could show the picture of the focus I asked for. It could read the country’s current focus and give me its identifier.

Only the last answer rules out a fairly ordinary case. I can select a focus, read what it does and close the tree without ever starting it. Even the right name at the top of the detail window tells me very little about what the country is doing.

The [introduction to HOI4 Live Tools](/blog/hoi4-live-tools) shows the game and the reports. This article follows that order through [version 1.6.0](https://github.com/hoopsmc/HOI4-Live-Tools/releases/tag/v1.6.0) and then looks at how the same observations serve a test and a campaign. The native action examples are for an Apple silicon Mac. The Windows server has a different way of working.

## The source of a fact determines what it can prove

::drawing name="sources" part="Reading the game" alt="The native reader checks the build before reading state. The visible window supplies images and text, and a log mark separates older errors from the lines that follow an action." caption="The [supported builds](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/docs/GAME_VERSIONS.md) and the [testing tools](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/docs/MOD_TESTING.md) answer different questions."

A running game already has the answer to “Which focus is active?” somewhere in its memory. On macOS the native program asks the operating system for access to read the game process. It copies out the fields it needs. The computer can have two copies of the game with the same version printed on the menu and a different arrangement of data inside.

That is why the reader identifies the build before it attaches. Think of the build table as the description that tells a reader how to interpret the program’s data. A patch can invalidate that description while leaving the focus names alone. The Windows, Mac and Linux readers in this release accept the Steam open beta `1.20.3.0.bb4c`, build `9926`. A different build gets `unsupported_build`. The table for the previous release is of historical interest at that point.

There is a second identity to keep straight. A process number can be reused after a program exits. In the Mac attach path the session also records the start time, executable and user. A read has to belong to the same game the player attached to.

Now suppose the question is whether an event picture actually fills its frame. A perfectly good reference to the picture in script cannot tell us that. The tool can return a screenshot of the window, or a rectangle within it. A console reply on the Mac comes back as an image of the output area. The game writes no text copy of the reply to its logs.

A log is useful for a different reason. Set a mark before the action, fire the event and ask for the new lines of `error.log`. Yesterday’s complaints can still be in the file. The mark gives the question a beginning. A search that finds nothing says only what was absent from those new lines.

## Starting a focus through the window

::drawing name="action" part="A focus order" alt="The agent asks which focuses are available and names one to start. The runtime checks the window, finds the node, opens the matching detail, presses Start and reads the active focus." caption="The ordinary input path of [hoi4_focus_start](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/docs/TOOL_REFERENCE.md#hoi4_focus_start). The intermediate reads let the program stop before a click goes to the wrong window."

The first call can be `hoi4_focus_available`. It checks whether the country can start a focus now, without opening the tree. That is a narrower question than asking for the list of all the focuses the country has. An entry on the list can still have an unmet prerequisite.

The agent chooses one key and passes it as `focus` to `hoi4_focus_start`. In a campaign the server adds a request id and a lease token. A **lease** gives one controller the right to send input for a limited time. An agent reading a report and a program carrying out a plan can both be interested in the same game. Sharing the mouse in the middle of a sequence would make the next click depend on which one got there first.

The Mac input path has a specific geometry. It expects a windowed game at 1920 × 1080 with interface scale 1.0. It reads the live interface to locate a control and maps that position into the game window. If the geometry cannot be checked, the result is `input_geometry_unverified`. Before sending input it checks that the game is in front.

The runtime opens politics and the focus tree. It can pan the tree to bring the requested node into view. Selecting the node opens the detail. That is a good time to read its identity again. Pressing Start in a different detail would produce an entirely valid order for the wrong focus.

After Start the relevant observation changes. Read the country’s focus progress. A matching active key proves the assignment. To find out whether the country completed it, wait for game time to pass and check completion separately. A focus that has just started can take weeks to pay out its reward.

## The journal keeps a lost reply from becoming a second order

::drawing name="receipt" part="Journal and receipts" alt="The Mac journal writes and syncs an intent before input. A fresh observation distinguishes a match, no effect, a settled mismatch and missing evidence. An interrupted intent is closed without replay." caption="The [journal](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/native/src/launch/macos/journal.rs) records the request and its outcome. The [comparison rules](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/native/src/launch/macos/settle.rs) depend on the kind of order."

Imagine the program stops between a click and its answer. The next program to open the run folder sees no answer. If that is enough to repeat the click, an order for three items can become an order for six.

For ordinary actions the Mac runtime appends a record marked `Dispatching` to `game-actions.jsonl` and asks the operating system to sync it to disk before the first input. Each line is a JSON object. The id identifies the request. The **epoch** records the context in which it was made. The same id must refer to the same action, game process, player and playthrough. A server restart can change the session identifier while the receipt still belongs to that game.

A receipt is the recorded result of comparing the target with a later observation. The comparison has to ignore most of the game. While the tool is reading the queue, a factory can finish somewhere else and the clock can advance. Comparing the complete state before and after would almost always find a difference.

```text Cases from the queue growth tests
start    requested    observed    comparison
    2           +3           5    Reached
    2           +3           2    Unchanged
    2           +3           3    Diverged
    2           +3           1    Diverged
```

The first row reaches the target. In the third row the queue grew, though by too little. In the last it shrank. An item might have finished on its own. The comparison cannot give the order credit for three new items. Even within queues there are different rules. For new training lines the count must match exactly. An extra line there means the player got something they never asked for.

A proven match gives `Verified`. Evidence that the order did nothing gives `NotApplied`. A settled mismatch gives `Diverged`. When the answer is still uncertain, the ordinary waiting path can read again at 100 millisecond intervals for up to three seconds. During that extra window it can keep reading even after the input deadline. It cannot send another click.

When the evidence runs out, `Unconfirmed` closes the request. Read the current state before deciding on a fresh one. An intent left open by a stopped server temporarily blocks related input. After ten seconds the next different request can close that unfinished intent as unconfirmed. That is how the journal can let work continue without ever replaying the interrupted input.

## A test plan has a verdict for each claim

::drawing name="plan" part="A test from order to verdict" alt="The public Plan Sample fixture validates its claims, fires an event, checks a flag and a change of political power, reads the log and leaves a screenshot for a human or agent to judge." caption="From the repository’s [sample plan](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/tests/fixtures/testplan/plan.json) and [expected report](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/tests/fixtures/testplan/expected_report.json). The fixture uses a stand-in game and deliberately faulty mod files."

The order “test my change” can start with a Git range. Given `HEAD~1..HEAD`, the test tool can find the definitions touched by the last commit and derive a plan. The other route is to hand it claims directly. A claim names the starting conditions, an action, the observations to make and any work needed to restore the starting conditions.

The test session has to allow those operations. Set `HOI4_TEST_MODE=1` in the server environment before it starts. A campaign refuses a request to fire a test event with `test_tool_not_in_campaign`. Giving the agent a way to turn testing on during a campaign would let it change the very conditions under which it was meant to play.

In the sample plan, claim C2 clears the country flag `pls_rearm_chosen`, fires event `pls.1` for Germany and picks option a. The claim expects the flag and 50 more political power. Here are the numerical parts of the input and answer.

:::sides caption="The read assertion and selected fields of its result in C2. The report stores the two raw readings as well as the change."
```json Expected change
{
  "read": {
    "tool": "hoi4_economy",
    "path": "political_power"
  },
  "delta": 50,
  "scale": 100000,
  "tolerance": 1
}
```
```json Observed change
{
  "evidence": {
    "before": 15000000,
    "after": 20000000,
    "scale": 100000
  },
  "expected": 50,
  "observed": 50,
  "ok": true
}
```
:::

Subtract the readings and divide by 100,000. The result is 50. Testing the difference matters because the country already had 150 political power. Looking for a final balance of 50 would reject the very result the mod author wanted.

C2 passes. C4 asks whether the picture appears at the top of the event. The report records `PENDING_LOOK` with a screenshot to inspect. A file check also finds a missing sprite for another event, `pls.2`, at line 22 of `events/pls_events.txt`. A good answer to one claim can coexist with a defect next door.

The sample allows 30 game days and 20 real minutes. A blocker can stop the run early. Work that the budget cuts off belongs in the list of things left uncovered. The author gets `report.md` to read, `report.json` for another program and `steps.jsonl` to trace the calls.

## A campaign works on the game clock

::drawing name="campaign" part="The hourly executor" alt="With the executor core enabled, a snapshot feeds routine orders and plan updates. The next observation checks the assigned research. The clock and remaining work set the pace." caption="The [executor loop](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/native/src/exec_loop.rs) and its [shared picture of one hour](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/native/src/exec_core.rs)."

A campaign has a longer memory than a test. It needs to know what to research after the current technology finishes and what to do if another country goes to war. A **standing plan** gives the program priorities it can keep using between conversations.

```text A campaign example from the Mac play guide
hoi4-live play ITA "conquer Ethiopia"
```

The player starts or loads the country. The supervisor attaches to the game and checks the names in the plan against what it can read. The agent gets a brief for the run. The **executor** is the part that carries out routine work. The daily path goes through work due that day. With `executor.core` enabled, a change in the game hour drives a finer loop.

At the start of an hour the core builds a shared picture. Each section carries its own counter and the hour it was read. A counter can stay put across hours if its contents stay the same. A failed read leaves an error in the section. The code deciding on a research order can then tell the difference between an empty slot and a missing observation.

The first use of a new picture is to check orders still waiting for a result. Next the parts responsible for research, construction and other work propose orders. They use the same picture. Two proposals can still want the same object. The core resolves the conflict before issuing a batch. It can refuse an order based on a stale fact or hold one whose previous refusal still has the same cause. The decisions go to `decisions.jsonl`.

A game hour and a second of real time are different units. At high speed another game hour can go by while a busy cycle is still running. The plan’s `speed.max` sets a ceiling from 1 to 5. The core measures the work and can leave lower priority work out of a cycle. The next picture tells it what actually took effect. There is no need to wait for a language model to read a fresh transcript every hour.

## What each platform can check

::drawing name="platforms" part="Windows and macOS" alt="The Windows Python server combines native reads with other sources. On macOS the native runtime attaches to a loaded country. The two paths have different control and test coverage." caption="The [platform table and current limits](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/docs/STATUS.md) for build 9926 and the Python server’s [state assembly](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/hoi4_live/state/assemble.py)."

On Windows the Python server can launch a playset for a test. Its native reader covers the clock, the player, factory counts, political power, division locations and other selected fields. Commander data is outside that reader’s coverage. A tool should be able to report a division’s location without inventing its commander.

The Python state model also knows how to use daily reports written to `game.log` by a companion mod, a plain-text save and the visible top bar. The dates travel with the sources. A save can have a detailed construction queue that is a month old. A figure read from the top bar can be current and tell you nothing about what is next in that queue.

On the Mac, starting a test involves attaching to the game the user loaded. There are limits even where the native reader recognises the build. In 1.6.0 it can list open events while the event choice tool cannot locate the option buttons on 9926. The sample report above is useful for understanding the protocol. It cannot establish that the Mac can press that particular button.

On Linux x86_64, the [eight reads in 1.6.0](https://github.com/hoopsmc/HOI4-Live-Tools/blob/bb44dc0911d5cdf0e05c542b97b37fac9dbdba1c/docs/dev/PORTING_STATUS.md#linux-build-9926) work in a game started through Live Tools. In the German test game, `hoi4_events` showed both options before the player answered. Afterwards the event disappeared and `hoi4_focus_completed` listed the focus granted by the answer. The player supplies the input on Linux.

## When the player stops answering

::drawing name="limits" part="Stopping and recovery" alt="A lost window or system dialog blocks input. If player calls stop, the supervisor warns, pauses and can end the run. A returning player resumes only the pause the supervisor owns." caption="The [Mac supervisor](https://github.com/hoopsmc/HOI4-Live-Tools/blob/v1.6.0/docs/PLAY_FLOW.md) keeps real-time limits separately from the campaign date."

A research queue can keep moving after the agent responsible for the war has gone silent. That is why the supervisor times the last player call against a real clock. By default it sends a wake-up at seven and a half minutes. At fifteen it turns off the executor and pauses a running game. The next call can lift that idle pause. An explicit pause by the player has a different owner.

The `--idle-pause` option changes the interval. Setting it to zero disables that pause. A separate silence limit can still end the run. When diagnosing an interruption I would start with the run’s last decision and the receipt for the order it named. Together they answer two different questions the [modding workflow](/blog/how-the-modding-workflow-works) needs for a repair. What did the agent intend to do, and how far did the game actually get?
