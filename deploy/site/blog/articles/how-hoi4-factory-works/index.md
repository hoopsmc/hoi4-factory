---
title: "HOI4 Factory: a web app where people and AI agents build a mod together"
short: "A web application that keeps a Hearts of Iron IV mod as files in a Git repository, with accounts, workspaces, an agent that works on its own branch, a focus editor, checks, review and publishing."
date: 2026-12-31
updated: 2026-12-31
kind: article
topic: Factory
order: 13
cover: cover.jpg
coverAlt: "A tool call of the model passes a gate with schema, fence and grant before file tools, Agent Tools or the host run it"
---

[HOI4 Factory](https://github.com/hoopsmc/hoi4-factory) is a web application for building Hearts of Iron IV mods. A project's mod lives on the server as ordinary game files in a Git repository. People edit it in a browser, an AI agent works on it in a branch of its own, and finished work leaves as a commit, a pull request or a ZIP. The server is written in Rust, the browser client in React and TypeScript, and state is kept in PostgreSQL. It runs today as a Docker Compose stack built from the repository. A public preview of the browser client has accounts and sign-in only. Workspaces, the agent and publishing are not hosted, so to use them each operator runs their own stack. The repository's Compose file is a development setup bound to 127.0.0.1.

One rule shapes the design. A language model can propose an action, but only the host can perform one. The model sees a short list of tools. The host validates each call, checks that the run is still allowed to act, writes down what it is about to do, does it and records what happened. A lost response, a crashed process or a second writer then leaves a record that can be examined.

Without a shared place, every member of a team sets up Git, the modding kit and an agent on their own machine, and an agent that writes straight into a mod folder leaves no clear account of what it changed. Around that one rule the app therefore puts accounts that are isolated from each other, workspaces that bring a mod onto the server, setup of the modding kit there, tasks that grant an agent a limited right to act, the agent loop with its tools and budgets, a focus editor for people, a check, review and publish path and a read-only reference of the game's files. The server never runs Hearts of Iron IV, so whether an event fires stays a test in the running game. The focus editor is the only visual editor so far, and a task has only one agent attempt at a time.

::overview name="factory" alt="The browser talks to a Rust server that holds accounts, workspaces, the agent host and the tool session, backed by PostgreSQL, a Git volume and a read-only game reference" caption="The whole system. Every arrow into a mod passes through the server."

## The parts

::drawing name="services" part="Services and crates" alt="Three Compose services and the Rust crates inside the server binary" caption="The development stack and the crates that make up factory-server."

The Compose file starts three services. `server` is the application. `db` is PostgreSQL 17. `mailpit` catches the sign-up and password reset mail during development. The server container runs with a read-only root file system, no Linux capabilities and a non-root user. Its writable data is one volume, and the game folder is mounted read-only.

The browser client is built with Vite into static files and served by the same process as the API under `/api/v1`. One origin means the session cookie works without cross-origin rules, and the client loads no script, style or font from anywhere else.

The server is built from a Cargo workspace. Each crate owns one concern and keeps the others out of it.

| Crate | Owns |
|---|---|
| `server` | The Axum HTTP host, routes, startup, the agent host, the focus editor, review and publishing |
| `accounts` | Sign-in, sessions, projects, roles, tenant isolation, sealed secrets |
| `workspace` | The directory layout, safe path resolution, file inventory, Git |
| `intake` | ZIP and folder upload, GitHub import |
| `setup-adapter` | HOI4 Agentic Setup on server workspaces |
| `tasks` | The ledger of tasks, attempts, events, leases, intents and receipts |
| `broker` | Grants, the tool registry with closed schemas, user keys, metering |
| `agent` | Model providers, stream parsing, conversation state, the worker protocol |
| `hoi4-tools` | The MCP client and the allowed profile of HOI4 Agent Tools |
| `engine-check` | The mod check that runs before a commit |
| `game-ref` | The identity manifest of the server's game copy |

The `agent` crate holds no file system, Git or database authority. It can only ask. The `tasks` crate does no file work and calls no service, it only talks to the database. That split is why the guarantees below can be tested crate by crate.

## Accounts and tenant isolation

::drawing name="tenancy" part="Accounts and isolation" alt="A request is authenticated, the account id is set on the database transaction and row level security filters the rows of the tenant tables" caption="The account that sends a request is fixed in the database transaction itself."

A person signs in with email and password, or through GitHub, Google or Discord. Passwords are hashed with Argon2. A session is a database row that stores a hash of the token, not the token. An account owns projects, and a project has members with roles such as owner and maintainer that decide who may bring in a mod, approve a plan or publish.

Isolation is enforced twice. The application resolves every project through one tenant-scoped repository and then checks the caller's role. Underneath, PostgreSQL **row-level security** is enabled and forced on the tenant tables. Each scoped transaction first sets `app.account_id`, and the policies compare rows with it. With the setting missing, the comparison yields nothing, so a query that forgot its scope sees no private rows, only projects marked public. The application connects as a role that owns none of these tables, and migrations run under the owner role. Outside development the server refuses to start if its database role could bypass the policies.

A project the caller may not see answers `404`, the same as a project that does not exist.

## Workspaces: getting a mod onto the server

::drawing name="workspace" part="Workspaces and intake" alt="A ZIP upload or a GitHub import becomes a source folder, and task worktrees branch from its Git history" caption="Two ways in, one layout."

A workspace is a directory named by account and project identifiers, with the mod under `source/`. No route accepts a server path. Clients send paths relative to the mod, and the resolver rejects traversal, links, Git metadata and names that would collide on a file system that ignores case.

There are two ways to bring a mod in. A **ZIP or folder upload** is checked entry by entry: names, types, sizes and counts, and the length and checksum each archive entry declares against what was actually read. The original upload is kept as received in a separate area. Git is initialised only with the user's consent.

A **GitHub import** goes through a GitHub App. The server only accepts an installation whose owner selected repositories, mints a short-lived token for the one repository being imported and verifies that the token covers exactly that repository. It then fetches one branch into a new workspace. A personal access token is never asked for.

Every file gets an inventory entry with size, mode, SHA-256 and Git status. That snapshot is what later steps compare against to notice that something changed underneath them.

## Setup on the server

::drawing name="setup" part="Setup flow" alt="Scan, evidence, analyze, confirm, plan, approve, apply, with recovery at the side" caption="Each step is a route, and the last two need a stronger role."

[HOI4 Agentic Setup](/blog/hoi4-agentic-setup) installs the modding kit into a project. The web app does not reimplement it. The `setup-adapter` crate links Setup's planning core at a pinned revision and runs it against server workspaces.

The flow is a sequence of requests. `scan` reads the mod and lists the excerpts a model could be shown. The user approves excerpts, or none. `analyze` asks a model for the project's values, which the person reviews and can edit before `confirm`. `plan` builds the change list without writing. Conflicts are decided, which gives the plan a new hash. An owner or maintainer approves that exact hash and applies it. An interrupted apply offers only the recovery action that Setup's own journal permits.

Setup keeps its own gates. The adapter adds role checks, a lease so that one person drives a transaction at a time, records in the database and the removal of server paths from every answer.

## Tasks, attempts, grants and leases

::drawing name="tasks" part="Task ledger" alt="A task has attempts, and admission issues a grant, freezes a context bundle and takes a workspace lease in one transaction" caption="What must exist before the first model call."

A **task** is a wish written down: an objective, a mode (`read_only` or `edit`), the paths it may write, a budget and a maximum number of turns. An **attempt** is one run of it. A database index allows one active attempt per task.

Admitting an attempt happens in a single transaction and creates three things.

A **grant** lists what the run may do: read source, run read-only tools, write in its own worktree, call the model. It names path roots, a changed-file limit, an expiry and a revocation epoch. A grant never exceeds the role of the person who started the run. Publishing operations are separate classes that an agent run is not given. Revoking a grant raises the epoch, and the next check refuses the old one.

A **context bundle** is the frozen input of the attempt: the task scope, safety constraints, unresolved effects from earlier attempts, the model's capabilities, the paths, sizes and hashes of up to 400 files with those under the allowed paths first, the mod descriptor with its text, and the receipts of earlier attempts. Mandatory parts are never truncated. If they do not fit the token budget, the attempt is refused with a proposal to narrow the task. Optional parts are dropped by priority and every omission made for the budget is recorded. The bundle's hash is computed from its content, so identical inputs give identical hashes.

A **lease** makes one host process the only writer of a workspace. It carries a generation number that rises on every takeover. Each effect is stamped with the generation it was authorised under, and a late process with an older number is refused. This is called **fencing**. Expiry is measured by the database clock, so hosts with skewed clocks agree.

Task states are `planned`, `ready`, `running`, `waiting_for_input`, `in_review`, `completed`, `blocked` and `cancelled`. The ledger defines `waiting_for_input` and the browser can show it, while the current server never puts a task into it.

## The agent loop

::drawing name="loop" part="Agent loop and worker" alt="The host reserves budget, a worker process makes one model call, the host runs the tool calls and saves the conversation, then repeats" caption="One turn of the loop, split between the host and the worker."

An agent run does not call the model from inside the server process. The host starts a **worker**, a second copy of its own binary with a cleared environment, and talks to it over standard input and output. Frames are a four-byte big-endian length followed by JSON, at most 16 MiB, after a handshake that checks the protocol version. The worker performs one provider call per turn and returns the assembled answer. A result is accepted only if its worker generation, request id and attempt id all match the turn in flight.

For each turn the host does the following.

1. Renews the lease and checks that the grant still allows model calls.
2. Estimates the request size and reserves a conservative bound on the cost against the task budget.
3. Sends the request to the worker. A turn has a time limit, three minutes by default.
4. Settles the cost from the usage the provider reports.
5. Runs the tool calls one by one, then saves the conversation.

The conversation is provider neutral. It holds text, tool calls and tool results, never a provider's private reasoning, so it can be restored after a restart. The default limits are 20 model turns, 3 consecutive tool errors and one request to repair a malformed final report. A run ends by calling the `finish` tool with a summary, the changed files and open questions.

A provider error is retried only when it is classified as safe to repeat with the same inputs and the provider is known not to have billed it, at most twice. Anything less certain ends the attempt.

**Pause** takes effect at the next boundary and keeps the conversation. **Interrupt** also cancels the call in flight. The worker gets five seconds to answer the cancel before its process group is killed, and the event records which of the two happened.

The adapters parse the streaming responses of Anthropic and OpenAI themselves. A user can also save an OpenAI-compatible endpoint of their own. Its capabilities start as unknown and are learned by probing, and an agent task is refused until tool calls and streaming have been observed.

**What leaves the server.** Each model call of an agent run sends the context bundle and the conversation so far to the chosen provider: Anthropic, OpenAI or the user's endpoint. That includes the contents of files the model read and the results of its tools, which can quote game definitions. For a user's endpoint, private, loopback, link-local and cloud metadata addresses are refused by default. An operator can allow private ranges for a local model server, never the metadata addresses, and redirects are not followed. Setup's analyze step is separate: the server itself sends the prompt that Setup builds, with the excerpts the user approved, to Anthropic with the operator's key.

## Tools

::drawing name="tools" part="Tool broker and profile" alt="A tool call passes a closed schema, the fence and the grant before it reaches the file tools, the HOI4 Agent Tools server or the host's own tools" caption="Three groups of tools behind one gate."

The model gets three groups of tools.

The built-in **file tools** work only inside the task's worktree. `list_files` returns at most 2,000 entries. `read_file` reads up to 256 KiB of a file and says when it cut. `write_file`, offered only in an `edit` task, accepts up to 1 MiB and requires `expected_sha256`, the hash returned by the last read, or `absent` for a new file. The hash is checked again immediately before the new file replaces the old one, so a stale write cannot overwrite someone else's change.

The second group comes from [HOI4 Agent Tools](/blog/hoi4-agent-tools), an MCP server installed in the image. **MCP**, the Model Context Protocol, is a standard way to offer tools over a process boundary. The host does not expose what the server advertises. It has a profile, a closed list of nine reading tools: source lookup, the mod index, script validation, three reference tools and the inspectors for focus trees, events and decisions. Each has a description, a host-side schema, a timeout and an output limit written by the Factory, and each expects one exact server version. Discovery can withhold a listed tool, never add one.

The third group is the host's own. `finish` ends the attempt with a structured report and has no effect. `agent_tools_read_artifact` reads, in chunks of up to 40,000 characters, a report that an Agent Tools result linked. In an `edit` task with Agent Tools running, `focus_projection` shows one focus tree as the editor sees it and `focus_edit` changes it through the editor's operations.

Every schema must be **closed**: each object sets `additionalProperties: false`. A schema the host cannot enforce strictly is refused at registration. The model's final arguments are validated after any repair step, and arguments that could turn a read into something wider are not part of the host schema at all. The output of each tool is cut at 60,000 bytes and marked as cut, also for a large file, and the rest of a linked report can be read through the artifact tool.

## Intents, receipts and recovery

::drawing name="receipts" part="Intents and receipts" alt="Intent is committed, then the started mark, then the effect, then the receipt, with recovery reading what was left" caption="Four steps in four moments, so that a crash at any of them is readable."

A database transaction cannot include a file write. The host therefore records an effect in steps.

1. **Intent.** The fence check, the grant check and the row describing the call, with an idempotency key, commit together.
2. **Started.** A separate commit marks the intent before the effect begins. An intent without this mark is known never to have run.
3. **Effect.** The tool runs.
4. **Receipt.** The observed outcome is recorded with hashes before and after.

Receipt statuses only move forward, enforced by the update statement and by a database trigger. When a process dies between steps 3 and 4, the new process takes over the lease, which fences the old one, and looks. A file write is resolved by hashing the file: equal to the intended hash means applied, equal to the expected earlier hash means not applied, anything else is a conflict. A read has no source effect. The interrupted model call stays counted at its reserved cost, and the old prompt is never sent again. If something stays unresolved, the attempt ends as `unknown_effect`, the task is `blocked` and the next attempt receives that fact in its context.

## Budgets

::drawing name="budget" part="Metering" alt="A reservation is made before each call and then settled, released or kept as unknown" caption="Cost is held before it is spent."

Money is counted in millionths of a dollar. Before each model call of an agent run the host reserves a conservative bound and afterwards settles it to the reported amount. A request known not to have been accepted releases its reservation. A call whose usage is missing keeps the full reservation as `usage_unknown`, because unknown is not zero.

Two limits are checked in one transaction with a database lock per account, so parallel reservations cannot overspend. The task budget counts everything the task spent. The monthly allowance counts only calls paid with the operator's key and requires a verified email address. Calls on a user's own key never touch it. Saved keys are encrypted with AES-256-GCM and bound to their owner, row and provider, so a ciphertext copied elsewhere does not open. Only the last four characters are ever shown.

## The focus editor

::drawing name="focus" part="Focus editor" alt="A person's drag and the agent's edit become the same operations, pass the same lock and hash guards and produce one proposal" caption="One path for a mouse and a model."

A national focus tree is the graph of goals a country works through. The editor shows the tree from `hoi4.focus_inspect`, the same call the agent makes, with resolved positions, localised titles and diagnostics, and a preview, an offline render of the game view.

A drag, a cost change, a new prerequisite, a new focus or a new title becomes one of five operations: `move`, `set_cost`, `link`, `set_text` and `create`, at most 20 in a request. The agent's `focus_edit` tool takes the same operations. All of them for one task go through one lock, so a gesture and a model never interleave.

The rewrite runs only if every file the projection read still has its hash. Afterwards the host checks that no other file in the worktree became changed, and writes the localisation lines itself. A title change edits only its localisation line and leaves the script untouched byte for byte. Moving or relinking a focus whose position is relative is refused with a reason instead of converting it, and shared focuses are not edited here at all.

## Check, review and publish

::drawing name="publish" part="Check, commit and pull request" alt="Proposals are checked by the engine against a baseline, a person approves their hashes, then commit, push and pull request follow as separate operations" caption="Nothing reaches a branch without a person naming it."

A **proposal** is the stored record of one change that is not committed yet: the actor, the operations, the hashes of the files before and after, the changed paths, a summary, diffs and a hash over it. Each focus edit, by a person or the agent, creates one, and the files an agent wrote with `write_file` are recorded as one more. A reviewer commits named proposals by their hashes. If a proposal changed after it was read, the request fails.

Before the commit the server runs `hoi4-engine`, the Rust analysis engine of HOI4 Agent Tools, linked from the same release as the tools in the image. It checks references, lints and overrides of game files and compares them with a **baseline** of findings the project already had, so an imported mod is not blocked by old problems. The verdict is `pass`, `fail` or `incomplete`. Incomplete means that something could not be decided, such as an unknown reference, and it is never reported as a pass. A new failing finding blocks a commit that contains agent work. A person committing only their own work sees the same report and decides. An incomplete verdict has to be accepted explicitly.

The commit stages exactly the reviewed paths on the expected parent. Its message carries a `Factory-Publication` line with the id of a record written beforehand, so a lost reply is resolved by searching the branch. A restore undoes one such commit path by path and keeps any path that someone edited since. Pushing and opening a pull request each need a **publication grant**. It is separate from the grant of the agent run, issued to a person whose role may publish, names only those two operations, is limited to the task's branch and the linked repository and expires after two hours. The pull request goes from the task branch to the default branch, and the Factory never merges it. Task branches are named under `hoi4factory/`.

## The game reference

Checks and previews need the game's own files. The server mounts one installation read-only. Three parts read it. HOI4 Agent Tools receives its path as `HOI4_GAME_ROOT` and reads definitions for lookups, inspections and previews. The check before a commit reads it to resolve commands and vanilla names, and without it the verdict is at best `incomplete`. The `game-ref` crate reads only its identity: version fields, the revision and branch files, a hash of the checksum manifest and the names of the DLC folders. The server reports that identity to the browser and takes the default supported game version in Setup from it. The check before a commit records the game version it ran against. Game files are not part of the images, the exports or the repository.

## Events in the browser

Every state change of a task writes an **event** in the same transaction as the change. Events are numbered per task without gaps, because the number comes from a counter on the task row that a rollback gives back. The task page follows them over server-sent events and resumes after a disconnect from the last number it saw. Model turns, tool calls, refusals, budget stops and recovery all appear there with a plain sentence each.

## Running it

```sh
scripts/compose.sh up -d --build --wait
```

The app answers at `http://127.0.0.1:8080`. It needs Docker and a Hearts of Iron IV installation, which the script finds in the Steam libraries. A model provider key and a GitHub App are optional, but the Compose file mounts the App's private key, so without an App create an empty file at `.work/github-app/private-key.pem` or point `FACTORY_GITHUB_APP_KEY_FILE` at one. The matching features then report themselves unavailable and the rest works. `/healthz` says the process answers. `/readyz` reports the database, migrations, storage, game reference and agent separately. The same repository also builds an accounts-only server that carries sign-in and project sync for Setup.

## Limits

The agent's HOI4 tools read. Writing goes through `write_file` and the focus editor. Other visual editors are not built.

Static checks and previews are not the game. The server never runs Hearts of Iron IV, so whether an event fires or an AI takes a focus stays a test in the running game, for which there is [Live Tools](/blog/hoi4-live-tools).

One attempt runs per task, and two people cannot edit the same file live. Conflicts surface as a stale hash and a new read.

The context bundle has no compaction yet, so a long task is bounded by the model's context window and the turn limit.

The default models are small ones, Claude Haiku and a GPT nano model. A user's own key can pay for the same built-in profiles or for a probed endpoint.
