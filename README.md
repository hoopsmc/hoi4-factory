# HOI4 Factory

<p align="center">
  <a href="https://hoi4factory.app"><img src="https://hoi4factory.app/img/workshop/cards/website.gif" width="100%" alt="HOI4 Factory website"></a>
  <a href="https://hoi4factory.app/wiki"><img src="https://hoi4factory.app/img/workshop/cards/docs.gif" width="100%" alt="Documentation"></a>
  <a href="https://discord.gg/rAXesGcT2t"><img src="https://hoi4factory.app/img/workshop/cards/discord.gif" width="100%" alt="HOI4 Factory Discord"></a>
  <a href="https://www.youtube.com/@ChaosRedux"><img src="https://hoi4factory.app/img/workshop/cards/youtube.gif" width="100%" alt="Chaos Redux on YouTube"></a>
</p>

<p align="center">
  <a href="https://ko-fi.com/hoopsmccann"><img alt="Ko-fi" src="https://img.shields.io/badge/Ko--fi-Support%20the%20Project-ff5e5b?logo=kofi&logoColor=white"></a>
  <a href="https://github.com/hoopsmc/hoi4-factory/issues"><img alt="Issues" src="https://img.shields.io/badge/Bugs%20%26%20Ideas-Issues-24292f?logo=github&logoColor=white"></a>
</p>

Create a Hearts of Iron IV mod in [Setup for the browser](https://hoi4factory.app/setup/) and download the project as a ZIP. To work directly in an existing mod folder, [download desktop Setup](https://hoi4factory.app/downloads).

[![Selecting Super Events and adding a second coding client in the browser edition of Setup](https://hoi4factory.app/img/workshop/parts.gif)](https://hoi4factory.app/blog/hoi4-agentic-setup/parts.mp4)

The clip shows how to add Super Events and a second coding client. It shortens the waits and highlights the pointer.

## HOI4 Factory tools

The wiki has a [guide to each tool](https://hoi4factory.app/wiki/tools).

| Tool | What it does | How to get it |
| --- | --- | --- |
| [HOI4 Agentic Setup](https://github.com/hoopsmc/HOI4-Mod-Setup) | Prepares a new or existing mod for AI agents, installs the tools and keeps them updated. | [Desktop app](https://hoi4factory.app/downloads) or [browser ZIP export](https://hoi4factory.app/setup/) |
| [Agentic HOI4 Modding](https://github.com/hoopsmc/Agentic-HOI4-Modding) | Teaches a coding agent to plan, build and test a whole mod, with skills, specialist agents, an offline wiki and checks. | [Desktop](https://hoi4factory.app/downloads) or [browser Setup](https://hoi4factory.app/setup/) |
| [HOI4 Agent Tools](https://github.com/hoopsmc/hoi4-agent-tools) | Looks up script, finds errors, edits and draws maps, focus trees, technologies, windows and events, and tests mechanics. | [Desktop Setup](https://hoi4factory.app/downloads) |
| [HOI4 Imagegen](https://github.com/hoopsmc/hoi4-imagegen-mcp) | Makes all the art of a mod: icons, portraits, flags, event pictures, unit counters, buildings, interface skins and animated sprites. | [Desktop Setup](https://hoi4factory.app/downloads) |
| [HOI4 Portraits for ComfyUI](https://github.com/hoopsmc/comfyui-hoi4-portraits) | Makes painted leader portraits from photos or descriptions, restores old photos and exports single pictures or whole folders. | [Desktop Setup](https://hoi4factory.app/downloads) with ComfyUI or RunPod |
| [HOI4 Blender Tools](https://github.com/hoopsmc/hoi4-blender-tools) | Opens, edits, checks, previews and exports the game’s 3D models and animations. | [Desktop Setup](https://hoi4factory.app/downloads)’s 3D workflow or separate add-on |
| [HOI4 Live Tools](https://github.com/hoopsmc/HOI4-Live-Tools) | Lets an agent use the running game: test a mod, read the campaign, give orders like a player and play whole campaigns. | [Desktop Setup](https://hoi4factory.app/downloads) on Windows and macOS. Separate Linux reader |
| [HOI4 Script Extender](https://github.com/hoopsmc/hoi4-script-extender) | Gives mods abilities the game’s own script does not have: new moments to react to, map changes, light and weather, camera scenes, windows and rules. | [Downloads and supported platforms](https://github.com/hoopsmc/hoi4-script-extender/releases/latest) |
| [HOI4 Engine Accelerator](https://github.com/hoopsmc/hoi4-engine-accelerator) | Explores a faster game simulation for test campaigns with the same outcome. | Experimental, no release yet |
| [ChaosX Bot](https://github.com/hoopsmc/chaosx-discord-bot) | Answers questions about Chaos Redux and Factory tools in Discord. | Separate Discord bot |

## Develop the hosted workspace

This repository also contains the HOI4 Factory app, an open-source platform in development for making a whole mod in one place: idea and plan, building by people and AI agents, checks, tests in the running game, publishing and upkeep. Mods stay native game files in Git. In the development version you can import a mod, run Setup, give an agent a task on its own branch and edit focus trees visually. [What HOI4 Factory will be](https://docs.hoi4factory.app/hoi4-factory/) explains the whole and marks what exists, what is being built and what is planned. The [focus editor](evidence/S04/handoff.md) has its own report.

See the [implementation status](docs/PACKAGE_STATUS.md) for what runs locally and the [roadmap](docs/04-implementation-stages/ROADMAP.md) for planned features.

## Planned product

| Part | Choice |
|---|---|
| Delivery | Public web application, used in a browser |
| Server and agent | Rust web server with a native Rust agent loop, no Node worker |
| Client | React with TypeScript |
| Deployment | Docker images and Compose, portable to any Linux host |
| Source of truth | Native mod files and Git history in server workspaces, downloadable or pushed to GitHub |
| Accounts | Sign in with GitHub or verified email, invite collaborators, private or public projects |
| Collaboration | GitHub issues, pull requests, reviews and merges fully inside the app, no need to open GitHub |
| Models | Claude and OpenAI, a free monthly allowance, your own API key, or any reachable OpenAI-compatible endpoint |
| Game data | A server-side read-only reference copy, latest build with all DLC, never redistributed |
| License | AGPL-3.0 with attribution terms, see [LICENSE](LICENSE) and [NOTICE](NOTICE) |

## Start here

1. Follow the [developer setup](docs/07-developer-workflow/DEVELOPER-SETUP.md) to install the tools, create the local configuration and start the stack with `docker compose up -d --build --wait`. The app runs at http://127.0.0.1:8080.
2. Read the [documentation index](docs/README.md), [master goal](docs/MASTER_GOAL.md) and [current status](docs/PACKAGE_STATUS.md).
3. Review the [architecture options](docs/02-architecture/options-and-decisions.md) and [implementation roadmap](docs/04-implementation-stages/ROADMAP.md).

[CLAUDE.md](CLAUDE.md) holds the project instructions. [AGENTS.md](AGENTS.md) is its generated identical copy for clients that read that name. Project settings and skills are already in their working locations.

## Contributing and license

[HOI4 Factory](https://hoi4factory.app) is licensed under the GNU Affero General Public License version 3 with two additional terms under its section 7. Modified versions must keep the author attributions in [NOTICE](NOTICE), and must be marked as changed and not presented as the original. If you run a modified version as a network service, you must offer its source to its users. Hearts of Iron IV and its DLC belong to Paradox Interactive. No game files are in this repository.

## Project organization

| Location | Purpose |
|---|---|
| `docs/` | All research, goals, requirements, architecture, specifications, stage packets, verification plans, handoffs and engineering documentation |
| `crates/` | Rust server, workspaces, task execution, agent and tool integrations |
| `web/` | React and TypeScript browser client, built with Vite |
| `migrations/` | PostgreSQL migrations, numbered by owning crate |
| `docker/`, `compose.yaml` | Server image, Linux test image, database setup and the development stack |
| `probes/` | S01 architecture probes, kept byte-exact because evidence records their hashes |
| `evidence/` | Stage evidence, handoffs and the maintainer question list |
| `scripts/` | Package validator, skill synchronization, Linux test runner and the live onboarding flow |
| `CLAUDE.md` | Canonical project instructions |
| `AGENTS.md` | Generated identical copy of CLAUDE.md |
| `.claude/` | Claude project settings and skills |
| `.codex/` | Codex project settings and portable skill copies |
| `.agents/` | Codex discovery copies of the same skills |
| `.mcp.json` | Claude MCP definitions, disabled until their setup is reviewed |

Stage evidence is written to project-root `evidence/SNN/`. Detailed navigation and the full file inventory are in [docs/README.md](docs/README.md) and [docs/MANIFEST.md](docs/MANIFEST.md).

## Check the planning and guidance files

Run commands from this project root with Python 3.11 or newer. `scripts/py.sh` picks a suitable Python on Windows (Git Bash), macOS and Linux and sets `PYTHONUTF8=1`, because the validator otherwise reads files in the locale encoding on Windows and fails on UTF-8 text.

```bash
scripts/py.sh scripts/sync_skills.py --check
scripts/py.sh scripts/validate_package.py --root . --working-tree
```

The working-tree check validates the maintained planning and guidance files without comparing them to the frozen distribution hashes. The frozen hashes in `docs/MANIFEST.json` describe the original v02 package, which is the first commit of this repository, so the default distribution mode no longer matches the revised files. Run the stage's own tests for product behavior. See the [quality review](docs/05-verification/PLANNING-PACKAGE-QUALITY-REVIEW.md) for exact validation scope.

When an approved workflow-body change is needed, update its canonical source in `docs/07-developer-workflow/skill-workflows/`, then run `scripts/py.sh scripts/sync_skills.py --write` and the check again. The generator preserves correct links in all three client locations.
