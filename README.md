# HOI4 Factory

<p align="center">
  <a href="https://hoi4factory.app"><img src="https://hoi4factory.app/img/workshop/cards/website.gif" width="100%" alt="HOI4 Factory website · Tools, downloads and tutorials"></a>
</p>

<p align="center">
  <a href="https://discord.gg/rAXesGcT2t"><img alt="Discord" src="https://img.shields.io/badge/Discord-Join%20Community-7289da?logo=discord&logoColor=white"></a>
  <a href="https://www.youtube.com/@ChaosRedux"><img alt="YouTube" src="https://img.shields.io/badge/YouTube-Chaos%20Redux-ff0000?logo=youtube&logoColor=white"></a>
  <a href="https://ko-fi.com/hoopsmccann"><img alt="Ko-fi" src="https://img.shields.io/badge/Ko--fi-Support%20the%20Project-ff5e5b?logo=kofi&logoColor=white"></a>
  <a href="https://github.com/hoopsmc/hoi4-factory/issues"><img alt="Issues" src="https://img.shields.io/badge/Bugs%20%26%20Ideas-Issues-24292f?logo=github&logoColor=white"></a>
</p>

<p align="center">
  <a href="https://hoi4factory.app/wiki"><b>Factory wiki</b></a> · <a href="https://hoi4factory.app/wiki/tools">All guides</a> · <a href="#hoi4-factory-tools">Compare</a>
</p>

Create a Hearts of Iron IV mod in [Setup for the browser](https://hoi4factory.app/setup/) and download the project as a ZIP. To work directly in an existing mod folder, [download desktop Setup](https://hoi4factory.app/downloads).

[![Selecting Super Events and adding a second coding client in the browser edition of Setup](https://hoi4factory.app/img/workshop/parts.gif)](https://hoi4factory.app/blog/hoi4-agentic-setup/parts.mp4)

The clip shows how to add Super Events and a second coding client. It shortens the waits and highlights the pointer.

<p align="center">
  <a href="https://discord.gg/rAXesGcT2t"><img src="https://hoi4factory.app/img/workshop/cards/discord.gif" width="100%" alt="Join the HOI4 Factory Discord"></a>
</p>

## HOI4 Factory tools

| Tool | What it does | How to get it |
| --- | --- | --- |
| [HOI4 Agentic Setup](https://github.com/hoopsmc/HOI4-Mod-Setup) | Creates a mod or updates an existing project. | [Desktop app](https://hoi4factory.app/downloads) or [browser ZIP export](https://hoi4factory.app/setup/) |
| [Agentic HOI4 Modding](https://github.com/hoopsmc/Agentic-HOI4-Modding) | Gives a coding agent HOI4 skills, specialist agents and an offline wiki. | [Desktop](https://hoi4factory.app/downloads) or [browser Setup](https://hoi4factory.app/setup/) |
| [HOI4 Agent Tools](https://github.com/hoopsmc/hoi4-agent-tools) | Checks scripts and previews focus trees, maps and interfaces. | [Desktop Setup](https://hoi4factory.app/downloads) |
| [HOI4 Imagegen](https://github.com/hoopsmc/hoi4-imagegen-mcp) | Makes icons, flags and event art in game formats. | [Desktop Setup](https://hoi4factory.app/downloads) |
| [HOI4 Portraits for ComfyUI](https://github.com/hoopsmc/comfyui-hoi4-portraits) | Turns reference photos into painted leader portraits. | [Desktop Setup](https://hoi4factory.app/downloads) with ComfyUI or RunPod |
| [HOI4 Blender Tools](https://github.com/hoopsmc/hoi4-blender-tools) | Imports, checks and exports models and animations. | [Desktop Setup](https://hoi4factory.app/downloads)’s 3D workflow or separate add-on |
| [HOI4 Live Tools](https://github.com/hoopsmc/HOI4-Live-Tools) | Lets an agent playtest a mod in the running game. | [Desktop Setup](https://hoi4factory.app/downloads) on Windows and macOS. Separate Linux reader |
| [HOI4 Script Extender](https://github.com/hoopsmc/hoi4-script-extender) | Lets scripts react to battles and change terrain. | [Downloads and supported platforms](https://github.com/hoopsmc/hoi4-script-extender/releases/latest) |
| [HOI4 Engine Accelerator](https://github.com/hoopsmc/hoi4-engine-accelerator) | Explores faster simulation for playtests. | Experimental, no release yet |
| [ChaosX Bot](https://github.com/hoopsmc/chaosx-discord-bot) | Answers questions about Chaos Redux and Factory tools in Discord. | Separate Discord bot |

## Develop the hosted workspace

This repository also contains the open-source modding workspace under development. It keeps mods as native game files in Git. You can import a mod, run Setup and give an agent a task on its own branch. The [focus editor](evidence/S04/handoff.md) brings visual editing into that workflow.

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
