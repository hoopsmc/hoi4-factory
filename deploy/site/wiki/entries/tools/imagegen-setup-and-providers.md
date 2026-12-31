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

## Limits

The ChatGPT route calls a backend that OpenAI does not document for other tools, so it can change or be blocked without notice. Images count against your plan. The route starts at 3 requests at once and 24 per 10 minutes and halves on a rate limit. `hoi4-imagegen login-status` shows the account and `logout` removes the tokens. The tokens go to the Windows Credential Manager, a private file on macOS or the Linux Secret Service. See [ChatGPT login](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/docs/chatgpt-login.md).
