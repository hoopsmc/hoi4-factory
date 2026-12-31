[HOI4 Agentic Setup](/wiki/tools/setup) · v1.0.6 · [User guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.0.6/docs/USER_GUIDE.md#choose-your-coding-clients-and-components)

## Coding clients

Pick one main client and add the others you use. Codex, Claude Code, Cursor, Qoder and OpenCode are supported, and packages in manifest format 6 add twelve more. Cline, Devin Desktop, Augment and Continue keep MCP servers in their own settings, so the Ready screen links their setup guide. Aider has no MCP support. See [kit coding clients](/wiki/tools/kit-coding-clients).

## Images

**Install hoi4-imagegen** is ticked by default and uses your ChatGPT sign-in. You can also tick an OpenAI, Gemini or fal key or a local ComfyUI server, and choose which one is first. Keys are stored in the operating system credential store. See [Imagegen setup](/wiki/tools/imagegen-setup-and-providers).

## Parts and versions

Instructions, skills, tools and the offline reference are separate parts. Recommended parts start ticked. **Latest** uses the current published kit package. You can instead choose a commit or release. An optional ChatGPT project-sources packager adds `.tools/package_chatgpt_project_sources.py`, a script you run yourself.

## Optional workflows

| Workflow | What it sets up | Systems |
|---|---|---|
| [3D models](/wiki/tools/kit-3d-units) | Blender, [Blender Tools](/wiki/tools/blender), an optional humanoid motion library, Tripo and optionally Meshy | Windows, Apple silicon, Linux |
| [Super Events](/wiki/tools/kit-super-events) | Popup, templates, example and guidance with your script prefix | All |
| [HOI4 ComfyUI Portrait Workflow](/wiki/tools/portraits) | Local ComfyUI or RunPod | All |
| [Script Extender](/wiki/tools/script-extender) | `winmm.dll` beside `hoi4.exe` | Windows |
| [Live testing](/wiki/tools/live-tools) | HOI4 Live Tools | Windows, macOS |

An item your computer cannot run says why and does not block the rest of the setup.

## Git

Initialize Git, keep the existing repository or skip. You can keep the mod local, connect a remote or create a public GitHub repository. Publishing and pushing ask for a separate confirmation.

## What each choice adds to the mod

| Choice | Files or configuration |
|---|---|
| Claude Code | `CLAUDE.md`, `.claude/skills/`, `.claude/agents/`, `.claude/settings.json`, `.mcp.json` |
| Codex | `AGENTS.md`, `.agents/skills/`, `.codex/` |
| Image generation | the `hoi4_imagegen` MCP entry, keys in the operating system credential store |
| Tripo MCP | one `tripo` entry with `https://msapi.tripo3d.ai/mcp` in the MCP file of each client that supports it |
| ChatGPT packager | `.tools/package_chatgpt_project_sources.py`, run with `--dry-run`, `--include`, `--exclude`, `--config` or `--output` |

The Tripo entry goes to Claude Code, Codex, Cursor, Antigravity, Gemini CLI, Kiro, Qwen Code, OpenCode, Kilo Code and Grok Build. Qoder, GitHub Copilot, Aider and the hand configured clients use the Tripo website route. Setup stores no Tripo key, each client signs in once. A project that already uses another image provider keeps it, and **Update and repair** offers to move it.
