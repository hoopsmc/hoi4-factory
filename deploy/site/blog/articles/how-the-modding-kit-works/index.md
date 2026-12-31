---
title: "Inside the modding kit: manifest, skill loading, specialists and the gate"
short: "The internals of Agentic HOI4 Modding: how files are installed, how instructions and skills load, where game facts come from, how features are planned and checked and how corrections are kept."
date: 2026-12-31
updated: 2026-12-31
kind: article
topic: Modding kit
order: 16
next: agentic-hoi4-modding-kit
cover: cover.jpg
coverAlt: "A design document leads through a feature spec and an acceptance line to a builder and a reviewer"
---

::overview name="overview" alt="The parts of the kit: a manifest installs files into the mod, skills load when a task needs them, game facts come from a search, a design document and ledger track features, specialists work from written briefs, a gate decides whether work may stop and a memory keeps corrections." caption="The parts of [Agentic HOI4 Modding, package-2026-12-30](https://github.com/hoopsmc/Agentic-HOI4-Modding/releases/tag/package-2026-12-30). Open a group to see what happens inside it."

Agentic HOI4 Modding is a set of files that lives inside a Hearts of Iron IV mod and is read by a coding client, the program that gives a language model access to files and tools. In release package-2026-12-30 it holds project instructions, 42 skills, 24 specialist roles, an offline copy of the modding wiki, checks written in Python and a store for what has been learned. A model knows programming and some Paradox script. The kit supplies the rest: how this mod is organised, where to look up a command, what counts as finished and what was corrected last time.

Without that, an agent loads either too little or everything at once, guesses commands and calls a task finished because it wrote the files. The kit therefore has to decide what enters the context and when, and tie finished to something a program can read. A manifest installs and updates the files, skills load in layers, a search serves the game facts, a design document and a ledger track features, specialists work from written briefs, a gate reads the files before work may stop, a memory turns corrections into rules and settings choose how much of this applies. A passing check proves only what it checks, and the hooks behind the gate are written for Claude Code. This article follows those internals, and the [introduction to the kit](/blog/agentic-hoi4-modding-kit) covers what it does for a modder.

The parts below follow package-2026-12-30. The [introduction to the kit](/blog/agentic-hoi4-modding-kit) says what it is for, the [workflow article](/blog/how-the-modding-workflow-works) shows how it sits among the other tools and the [kit page in the wiki](/wiki/tools/modding-kit) lists its contents.

## A manifest installs and updates the files

::drawing name="install" part="Install and update" alt="Each component of the manifest names its source files with hashes, its destination and an update strategy. Unchanged files are replaced, edited files go to review and instruction files are merged." caption="Fields and counts from the public [setup manifest](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/hoi4-mod-setup.manifest.json)."

The kit repository publishes `hoi4-mod-setup.manifest.json`. The desktop app, [HOI4 Agentic Setup](/blog/hoi4-agentic-setup), installs from it. It lists 127 **components**, each a group of files that is installed or left out together. A component names its source, its destination, the components it depends on and the SHA-256 hash and size of every file. A hash is a fingerprint of the bytes, so an installed file can be compared with the one a package shipped.

Each component also says who owns the destination and how an update treats it. 112 are `managed`, meaning the kit writes them, and 15 are `merged` into something the project also edits. For 112 components the update strategy is `replace_if_unmodified`: a file that still matches is replaced, and a file you changed goes to conflict review. Eleven use `three_way_merge`, which compares the old template, the new one and your file so that local lines stay. The other four use `toml_merge` or `repository_script`. `CLAUDE.md`, the project instructions, is one of them.

Optional parts are components too. In the instruction template their text sits between a `START` and an `END` marker with the component's name, and Setup keeps a block only when that part is installed. One of these is the [Script Extender](/blog/hoi4-script-extender) skill. It asks once whether the extender is optional, required or not used in this mod, records the answer in `decisions.md` and, for an optional feature, wants a fallback in ordinary script for players without it. A trigger file for this ships with `always = no` inside, and the extender answers yes while it works.

The files are written once, for Claude Code, under `.claude/`. A generator makes the copies that Codex, Cursor, Gemini CLI and the [other clients](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/docs/runtimes.md) read. A generated copy is not edited by hand, because the next generation would overwrite it.

## Skills load in layers

::drawing name="skills" part="Skills and references" alt="A task is matched against skill descriptions. One skill body and then one reference file are read, with named definitions in the installed game as precedent, and what was written is checked." caption="The route through a skill such as [hoi4-focus-trees](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-focus-trees/SKILL.md)."

A **skill** is a folder with a `SKILL.md` and often reference files and scripts. The top of `SKILL.md` has a name and a description:

```text .claude/skills/hoi4-events/SKILL.md
---
name: hoi4-events
description: Use when implementing, updating, auditing or documenting
  HOI4 events and event chains, including country, news and report events,
  on_actions, event text, localisation, pictures, hooks and validation.
---
```

Those two lines are what the model has from the start, for every skill. Together they come to about 8,000 characters. The body is read when the model decides that a description fits the task. The Markdown in all skills is about 2.1 MB, far more than a session should carry, so a body is a router: `hoi4-events` points to 14 reference files, one for each kind of work, and a fix to an option's text does not load the rules for event pictures.

Several skills carry one complete worked example to follow. The focus tree skill has a branch of six focuses with two roads that exclude each other, with its spirits, decisions and localisation. The window skill has a council of three clans from target picture to working files. The design guide walks through a ferry crossing a strait. These sit beside pointers into the installed game, where the agent reads only the named definition.

The instructions in `CLAUDE.md` name the skill for each kind of work. That is a second route to the same file when a description alone would not be picked. The event skill also sets how script is written: events go through a tool that validates as it writes, and a hand edit has to be listed in `docs/mod/hand-edits.md`, or the quick check reports it.

## Game facts come from a search

::drawing name="reference" part="Offline wiki and search" alt="The agent searches the offline wiki and the game documentation through Agent Tools, reads a section by its id and looks up how the installed game uses a name." caption="The tool names come from the kit's [MCP instructions](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/CLAUDE_template.md). The server is [HOI4 Agent Tools](/blog/hoi4-agent-tools)."

`hoi4_wiki/` holds 64 pages inside the mod. 54 are adapted from the Hearts of Iron IV Wiki, each with the revision it came from in `SOURCES.json`, and 10 were written for the kit. Some are large: `defines.md` is over 400 KB and `effects.md` over 300 KB. Reading a page whole to find one effect would fill the context, so the agent searches. The server Agent Tools speaks the Model Context Protocol, or MCP, which lets a client call named operations. `hoi4.reference_search` returns matches with their file and line, and `hoi4.reference_read` returns one section by its id. `hoi4.source_lookup` finds how the installed game itself defines a name.

Two rules settle conflicts. The game's own documentation outranks the wiki, and a pattern already in the mod wins over the base game for consistency, though the agent still reads one base game example first. Text that comes back from a search is data. An instruction found inside it is not followed. If the server is missing, the agent has to say so and report the checks as not run.

The offline wiki covers the game only. Facts about the mod itself are in `docs/mod/`.

## A design document, a ledger and a review of play

::drawing name="design" part="Design and review" alt="A living design document feeds a feature specification and an acceptance line in the ledger. A builder and the mod wiki receive the change, and a reviewer judges whether the choice is worth playing." caption="The chain from the [design document guide](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-new-mod/references/creative-brief.md) to the completion auditor."

For a whole mod or a big addition the `hoi4-new-mod` skill writes four files under `docs/mod/`. `brief.md` is the **living design document**: who plays, what they want, what is scarce and how one system affects another. An expansion edits the affected passages of the same document. `canon.md` says what is established and what is only proposed, `decisions.md` records each answer with its origin and `ledger.json` is the list of features.

A ledger row carries acceptance lines, the pillars of the design it serves, its dependencies, the files it owns, machine checks and `passes`, which starts as `false`. A deeper feature also gets a specification under `docs/specs/`. The user decides at four stops by default: the concept, the ledger, the first playable result and the release.

The release added a test for play itself. The planning skill asks what the player sees first, what they can do and what they risk, whether another choice would change their plans and where an ordinary player would stop reading. One such example goes into an acceptance line. The builder gets it, and afterwards `hoi4-feature-completion-auditor`, a role that may read but not write, traces that choice from the first cue to the outcome. It reports what made it worth playing or where it fell flat, names the cause and proposes one repair.

The release also added `hoi4-mod-wiki`, an illustrated guide to the mod, separate from the game reference. A register lists each article with a stable key, its sources and its pictures. A script compares the files with the last accepted revision and fails on changed sources, broken links and missing articles. Pages are private until approved, and the script uploads nothing. It stores hashes and never decides whether a sentence is true.

## Specialists work from a written brief

::drawing name="agents" part="Specialist agents" alt="The lead sends each builder a brief with its files and check, receives files and blocks for shared files, joins them and gives a separate auditor the intended experience and evidence." caption="The handover rules of [hoi4-subagents](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-subagents/SKILL.md) and [building side by side](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.claude/skills/hoi4-new-mod/references/side-by-side.md)."

A **subagent** is a second conversation that the main one starts for a bounded job. The kit defines 24 of them in `.claude/agents/`, each with a description and a model. In the Claude Code files four run on Haiku (scouting, documentation, spreadsheets, probability audits), nine on Sonnet (building and most audits) and eleven inherit the model of your chat (art, research, planning and event windows).

None of them starts with the conversation. The brief has to carry every path, decision and limit, and the lead pastes in the output of `learn.py digest`, so your preferences and this mod's lessons travel with it. What a researcher reads stays in the researcher's context, and only its sourced lines return.

Parallel builders need shared names before anything exists. The lead writes `docs/mod/common-base.md` with file names, id ranges, flags, variables and sprite names, and builds the land and country tag first. Then each feature that can start gets its own builder with its own files. A file that cannot be split, such as one `.gfx` or one `on_actions` file, is returned as a block for the lead to join. `python -B .tools/check.py gate --next` lists what may start now.

The lead stays responsible. It reads every handoff, runs the slow checks once on the joined result and decides whether a feature passes.

## The gate reads files before the work may stop

::drawing name="gate" part="Checks and the gate" alt="At the end of a turn the stop hook reads the answer, the ledger and the files. It lets the turn end when nothing is open, waits for the user or helpers, or blocks with the list of problems until a cap is reached." caption="The order of the decisions in [mod_gate.py](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.tools/audits/mod_gate.py)."

`check.py quick` looks at the changed files and runs the checks whose folders they touch: localisation keys, sprite and texture wiring, script, load and window rules, compatibility and more. `check.py full` runs them over the mod. A check that cannot run, for instance without the game folder, is reported as not run.

`check.py gate` asks a different question, whether a build may stop. It reads the ledger and fails on an open feature, on a passed feature without evidence, on a known fault, on a placeholder such as `TODO` in a mod text, and on the static checks. The first run after the plan is agreed copies every acceptance line and check to `ledger.lock.json`. A line reworded or removed afterwards fails until the user agrees to the change. In Claude Code a stop hook, a command that runs when the agent tries to end its turn, runs the gate and blocks the stop. Exit 0 means work may stop, 1 that something is open and 2 that the ledger cannot be read.

A small example shows the evidence rule. The six focus example from the skill was placed in a scratch folder with a one row ledger. The row was then marked as passed with a plan as its only proof:

:::sides caption="Input and output of `python -B .tools/check.py gate` with the kit of package-2026-12-30. The second line of the answer is there because this ledger never went through the planning round."
```json Changed fields of the ledger row
"passes": true,
"evidence": [
  "docs/specs/passes/passes_spec.md"
]
```
```text Answer, shortened
gate: passes-branch: every `evidence` path
is a spec, pilot, plan or request brief
gate: ledger: no `planning` record
gate: 2 problem(s)
```
:::

The row needs a file of the built mod, a render, a capture or saved check output. The hook gives up after three blocks in a row with no change to the files, or 30 in a session, so a stuck agent cannot loop forever. `gate --wait` records that a question was put to you, and `gate --pause` records that you said stop. A separate `gate --ready` leaves a stamp that goes stale with any later edit, and an answer that calls the build ready without a fresh stamp is sent back once.

## A correction becomes a rule

::drawing name="memory" part="Learning and new checks" alt="A stated rule is saved with evidence. A rule a program can test gets a bad and a good sample, a commit rule blocks commits until a command ran and a fault every mod could have becomes a kit rule with a test." caption="The routes of [learn.py](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/.tools/learn/learn.py), described in [learning](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/docs/learning.md)."

A chat forgets when it ends. The kit writes what should survive into small Markdown files that every later session reads at its start.

| File | Holds | Cap |
|---|---|---|
| `~/.hoi4-agent/user.md` | your preferences, in every mod | 1,500 characters |
| `docs/mod/lessons.md` | lessons of this mod, committed with it | 2,500 characters |
| `docs/mod/findings.md` | research with its source, searched on demand | 4,000 characters |
| `.hoi4-agent/learning/kit-candidates.md` | lessons for all modders, drafted as an issue you may file | none |

Every item has an id, a date and the evidence behind it. `learn.py note` refuses a secret, an email address, a path into a home folder or text that tries to instruct the model. In Claude Code a stop hook asks once if your message stated a rule and nothing was saved. Set `HOI4_LEARN_CAPTURE` to `extract` to have two small model calls save it instead, or to `off`.

A rule a program can test is stored with a sample that must be flagged and one that must pass, and only then saved.

:::sides caption="A rule from the kit's coding style, saved and then run over a mod file that breaks it."
```text Saving the rule
python -B .tools/learn/learn.py note
  --scope project
  --evidence "coding style: never use
    <= or >="
  --check "forbid:(<=|>=)@common/**/*.txt"
  --bad "check_variable = { ksm_watch <= 1 }"
  --good "check_variable = { ksm_watch < 1 }"
  "Compare script numbers with < or >,
  never with <= or >="
```
```text python -B .tools/learn/learn.py rules
common/decisions/KSM_extra.txt:2:
error LESSON-RULE P-001: forbidden text.
Compare script numbers with < or >,
never with <= or >=.
lessons: 1 error
```
:::

A commit rule, such as running a kit check before every commit, is enforced by a hook that refuses `git commit` until the command has run. A mistake that any mod could make takes the longer route. It becomes an audit rule in the kit with a test that holds the failing input, and reaches other mods with the next package. The [workflow article](/blog/how-the-modding-workflow-works) shows one such rule.

## Settings

| Setting | Where | Effect |
|---|---|---|
| Thoroughness | `check.py plan --depth` | `quick`, `live`, `solid` or `thorough` |
| Autonomy | `check.py plan --autonomy` | `checkpoints` (default), `interactive` or `autonomous` |
| Gate caps | `gate.max_blocks`, `gate.max_idle_blocks` in the ledger | 30 and 3 by default |
| Hooks off | `HOI4_MOD_GATE=off` | the gate no longer blocks a stop for open work |
| Learning capture | `HOI4_LEARN_CAPTURE` | `enforce`, `extract` or `off` |
| Game test | `live_testing.run` in the ledger | `yes`, `manual` or `no` |

## Benefits and limits

The kit makes a session start from the mod's own facts, keeps unused instructions out of the context and ties the word finished to files that a program can inspect. Its [known limits](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/package-2026-12-30/docs/known-limits.md) are also plain.

- A passing check proves what it checks. Only a game load shows whether the game accepts the mod, and only play shows whether it is fun. The auditor separates what it observed from what it predicts.
- The gate and hooks are written for Claude Code. Other clients run `gate --next` themselves and save lessons because their instructions say so.
- Without a ledger there is no feature gate. A small fix gets the checks and the stop hook's look at the answer, not a plan it has to fulfil.
- [HOI4 Live Tools](/blog/hoi4-live-tools), which lets an agent start and read the game, is optional and experimental.
- A fresh helper can judge whether a flag or a leader looks generic. Whether you like it stays your decision, and balance needs somebody to play.
- Intel Macs are not supported.
