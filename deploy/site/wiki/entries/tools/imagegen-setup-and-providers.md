[HOI4 Imagegen](/wiki/tools/imagegen) · v1.0.3 · [Quick start](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/README.md#quick-start)

## Install

[Setup](/wiki/tools/setup) installs the server in the mod and opens the sign-in. By hand, download the archive for your platform from the release, check it with `SHA256SUMS` and put the programs on your `PATH`. The binaries are unsigned, so Windows and macOS may warn.

Then sign in once and check the project from the mod folder.

```sh
hoi4-imagegen login
hoi4-imagegen --project-root . doctor
```

`doctor` lists the providers, the game folder, the profile source and the ledger. A key is reported as present or not and never shown.

## Connect an agent

Setup writes this entry. By hand, add it to `.mcp.json` for Claude Code. Codex uses `.codex/config.toml`.

```json
{
  "mcpServers": {
    "hoi4_imagegen": {
      "command": "hoi4-imagegen-mcp",
      "args": ["--project-root", "."]
    }
  }
}
```

Every tool is also on the command line as `hoi4-imagegen call <tool> '<json>'`.

## Providers

| Provider | Needs |
|---|---|
| ChatGPT login (default) | `hoi4-imagegen login`, uses your ChatGPT plan |
| OpenAI API | `OPENAI_API_KEY` |
| Google Gemini API | `GEMINI_API_KEY` or `GOOGLE_API_KEY` |
| fal | `FAL_KEY` |
| ComfyUI on your computer | `hoi4-imagegen comfy use local` |
| ComfyUI on a RunPod Pod | `RUNPOD_API_KEY`, for [portrait batches](/wiki/tools/imagegen-comfyui-portrait-batches) |

A provider named in a plan, style profile or project config wins over the default. Keys come from the environment or the credential store and are never written into a project file.

## Project state

| Path | Content |
|---|---|
| `.hoi4-imagegen/config.toml` | providers, defaults, `[templates] dir`, `face_model` |
| `.hoi4-imagegen/styles/`, `packs/` | pinned style profiles and style packs |
| `.hoi4-imagegen/ledger.jsonl` | append only chain of references, settings, hashes, reviewer and outputs |
| `.hoi4-imagegen/batches/` | batch manifests and pick files |
| `docs/assets/<feature>/` | working files |

On a 429 the call is not retried inside itself. It returns `retry_class: wait_until` with `retry_after_secs` and `resets_at`, and no process sends before that time, 60 seconds when the server names none. Each further 429 within an hour doubles the hold, up to 30 minutes. `hoi4-imagegen end-rate-limit` ends the hold.

On macOS a quarantined download ends with `killed` (exit code 137) until you run `xattr -d com.apple.quarantine hoi4-imagegen hoi4-imagegen-mcp`.

## Limits

The ChatGPT route calls a backend that OpenAI does not document for other tools, so it can change or be blocked without notice. Images count against your plan. The route starts at 3 requests at once and 24 per 10 minutes and halves on a rate limit. `hoi4-imagegen login-status` shows the account and `logout` removes the tokens. The tokens go to the Windows Credential Manager, a private file on macOS or the Linux Secret Service. See [ChatGPT login](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/docs/chatgpt-login.md).
