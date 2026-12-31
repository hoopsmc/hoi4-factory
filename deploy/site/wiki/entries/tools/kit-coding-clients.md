[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Runtimes](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/runtimes.md)

Skills, agents and instructions are written once for Claude Code under `.claude/` and `CLAUDE.md`. Other clients read generated copies. Never edit a copy by hand. Edit the source and run `python .tools/sync/generators.py`. `--check` exits with status 1 when a copy is out of date.

## Instruction files

| Client | Instruction file |
|---|---|
| Claude Code | `CLAUDE.md` |
| Codex, Cursor, Qoder, OpenCode | `AGENTS.md` |
| Gemini CLI | `GEMINI.md`, which imports `AGENTS.md` |
| GitHub Copilot in VS Code | `AGENTS.md` and `.github/instructions/` |

Cline, Devin Desktop, Augment and Continue keep MCP servers in their own settings. Aider has no MCP support. Only Claude Code runs the kit hooks, so other clients run the completion check as a command, `python -B .tools/check.py gate`.

## By hand

Setup does this for you and can repair it later. Without it, follow [manual setup](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/manual-setup.md).

1. Put the mod in a Git repository with a `descriptor.mod` in its root.
2. Copy `CLAUDE_template.md` as `CLAUDE.md` and fill its placeholders.
3. Copy `.claude/skills/`, `.claude/agents/`, `.claude/settings.json`, `.mcp.json`, the whole `.tools/` folder and `hoi4_wiki/`. A partial copy makes the hooks block prompts and commands.
4. Install Python 3.13 and Node.js 22.19 or later in 22, or Node 24.
5. Run `python -I .tools/mcp/bootstrap_hoi4_agent_tools.py`, approve the server and check that it connects.
6. Run `python -B .tools/check.py setup`, then commit.

## Other clients by hand

For Codex copy `.codex/` into the mod. For any other client copy its files from `.tools/clients/` to the same paths, for example `.tools/clients/.cursor/` to `.cursor/` and `.tools/clients/opencode.json` to `opencode.json`. Gemini CLI also needs `GEMINI_template.md` as `GEMINI.md`. Then generate the files from the Claude sources, here for Gemini CLI.

```sh
python .tools/sync/sync_instructions.py
python .tools/sync/sync_agents.py --runtime gemini
python .tools/sync/sync_skills.py --target agents
python -B .tools/check.py setup
```

The `--runtime` keys are `codex`, `cursor`, `qoder`, `opencode`, `gemini`, `antigravity`, `kilo`, `kiro`, `qwen`, `devin` and `augment`. The `--target` values are `agents` (Codex, Gemini CLI, Antigravity, Kilo Code, Devin Desktop), `qoder`, `grok`, `kiro` and `qwen`. A client without a skills target reads `.claude/skills/`.

The shipped `.mcp.json` starts a Windows command. On Linux and macOS write the registration from the [Linux](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/linux.md) or [macOS](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/macos.md) guide.

## Generation

![Canonical instructions, skills and subagents are generated into the files of other clients and checked with exit codes 0, 1 and 2](/img/wiki/tools/flow-kit-clients.png "Sources, generated copies and the check.")

| Generator | Reads | Writes |
|---|---|---|
| `sync_instructions.py` | `CLAUDE.md` | `AGENTS.md` |
| `sync_skills.py` | `.claude/skills/<name>/` | `.agents/skills/`, `.qoder/skills/`, `.grok/skills/`, `.kiro/skills/`, `.qwen/skills/` |
| `sync_agents.py` | `.claude/agents/<name>.md` | `.codex/agents/*.toml` and `[agents.*]` in `.codex/config.toml`, `.cursor/agents/`, `.opencode/agent/`, `.gemini/agents/` and further client folders |

`.tools/sync/generators.json` lists every generator with inputs and outputs. In Claude Code a hook runs them after each edit and refuses edits of generated files. With a `docs/mod/ledger.json`, the `Stop`, `SessionStart` and `UserPromptSubmit` hooks run `check.py gate`.
