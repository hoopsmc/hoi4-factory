# HOI4 Factory instructions

HOI4 Factory is a free, open-source hosted web app where people and AI agents build Hearts of Iron IV mods. It reuses HOI4 Agentic Setup and the existing domain tools, keeps native mod files and Git as the source of truth, and runs its own Rust agent loop. Keep the domain tools usable on their own.

The users are hobbyist modders. Prefer simple features over enterprise practice: no MFA, lockouts, extra sign-up steps or compliance programs unless the maintainer asks. Protect mod source and data, isolation between accounts, secrets, cost and the core flows.

## Read this when you start that kind of work

| Work | Page |
|---|---|
| Where any kind of knowledge lives, current plan, open problems | [Knowledge map](docs/07-developer-workflow/KNOWLEDGE-MAP.md) |
| What the maintainer decided on a subject, how to record a decision | [Decisions in force](docs/decisions/README.md), then one topic page |
| Rust code, Rust tests, tests that need Linux, the Agent Tools pin | [Rust notes](docs/07-developer-workflow/RUST-NOTES.md) |
| Pull requests, CI, releases, the kit, Setup and Agent Tools repositories | [GitHub and releases](docs/07-developer-workflow/GITHUB-AND-RELEASES.md) |
| A new machine | [Developer setup](docs/07-developer-workflow/DEVELOPER-SETUP.md) |
| A mod, tool, feature or release that changes what people can do | [HOI4 Factory Wiki](deploy/site/wiki/README.md) |
| A repeated workflow | Use the matching skills in `.claude/skills/` or `.agents/skills/` and helper profiles in `.claude/agents/`. `validate-stage` holds the definition of done and the review of visual work |

## Commands and formats

Use Docker Desktop for the server and Python 3.11 or newer for the scripts.

```bash
scripts/compose.sh up -d --build --wait          # the whole stack
cargo test --no-fail-fast -p <crate>             # set CARGO_TARGET_DIR to the main checkout's target/
scripts/linux-tests.sh -p factory-server --test setup_gates   # tests that need Linux, in Docker
web/scripts/docker-npm.sh run check              # browser client
scripts/py.sh <script>                           # Python 3.11+ on both machines
scripts/py.sh scripts/validate_package.py --root . --working-tree
scripts/py.sh scripts/sync_skills.py --check     # --write after editing AGENTS.md, a skill or a worker
```
- Edit AGENTS.md. The sync script writes the one-line import in CLAUDE.md. Skill sources are `docs/07-developer-workflow/skill-workflows/<name>/BODY.md`.
- The validator rejects semicolons and em dashes in Markdown outside code fences, inline code included.
- Do not run `cargo fmt` on a crate, because the code is not rustfmt-clean. Format only your own new files with `rustfmt --edition 2024 <file>`.
- Text files are LF. On Windows pass `-c core.autocrlf=false` to every Git command that checks out or commits another repository or a fixture, and write files from Python with `newline="\n"`.
- Work in your own worktree: `git worktree add -b <branch> ../hoi4-factory-wt-<name> main`.

## Keep the wiki with each feature

Start a mod or tool with an illustrated guide. When a rule, story, command, interface, translation or release changes, update the affected entries, examples and links with the feature. Preserve permanent addresses. Check the result against the applicable build. Keep confidential material out of public sources and indexes. Follow the [article and release guide](deploy/site/wiki/README.md) for coverage, review and export.

## Working on the website

- Before you add a screen, field or step, ask whether the app or the agent can do it without the modder, from what the mod files already say. Treat "the browser cannot" and "the model cannot" as unproven until tried, and look for another way to the same result.
- Keep changes within the agreed scope. Check visual changes at the sizes people use and have another reviewer inspect the result.
- Use synthetic fixtures. Keep user data, account settings, keys, local paths and unreleased mod content out of commits, test output and public messages.
- Never read or edit `.env`. Use `.env.example` to document configuration. Leave user and system settings alone.
- Keep project MCP servers disabled until reviewed. Use pinned, reviewed servers for verification.
- Run website tests without launching the game, installers or real sign-in flows. Ask before using a paid service or publishing anything.
- Automated tests write only to `hoopsmc/hoi4-factory-test-mod`. Report what ran and what could not run. Label replayed failures.

## Git and cleanup

- Never reset, clean, stash or overwrite changes that are not yours, delete a branch with unmerged work, or remove a worktree with uncommitted work.
- Stage changed files by name. Check line endings before committing. Never force push or skip a failing check.
- Open pull requests with `gh pr create --repo hoopsmc/hoi4-factory --base main`. Merge only after required checks pass.
- Remove your merged worktrees and temporary output. Check that cleanup paths stay inside your workspace. Stop only processes and containers you started. Leave shared Docker resources in place.

## Changing these instructions

Put reusable guidance in the relevant tool, check, skill or topic. Keep these instructions for rules that apply across the project. Record changes in the [knowledge changelog](docs/07-developer-workflow/KNOWLEDGE-CHANGELOG.md).
