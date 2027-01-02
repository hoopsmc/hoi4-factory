[HOI4 Live Tools](/wiki/tools/live-tools) · v1.7.0 · [Install guide](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.7.0/docs/INSTALL.md)

Windows 10 or 11, or an Apple silicon Mac with about 16 GB of memory, HOI4 **1.20.3.0.bb4c (9926)** from Steam and Python 3.9 or newer. Linux has its own [reader](/wiki/tools/live-tools-linux) with two session operations and eight game reads.

## Install

Windows, in PowerShell

```powershell
irm https://github.com/hoopsmc/HOI4-Live-Tools/releases/download/v1.7.0/install.ps1 | iex
```

macOS

```sh
curl -fsSL https://github.com/hoopsmc/HOI4-Live-Tools/releases/download/v1.7.0/install.sh | sh
```

Or use [Setup](/wiki/tools/setup). The installer is per user and needs no administrator rights. It registers Claude Code, Codex, Cursor and OpenCode, backing up each file once.

## Check

Run `hoi4-live doctor`. It names each missing item with one step to fix it. On macOS turn on Developer mode, add your user to the `_developer` group and give the client Accessibility and Screen Recording. Use a 1920x1080 window at UI scale 1.0. On Windows the English OCR component is needed.

## Test mode

Both servers start in play mode, which refuses the console, effects and events. For mod testing on Windows write `{"mode": "test"}` to `%LOCALAPPDATA%\hoi4-live-tools\config.json` and restart the client. A tool call cannot switch it on. A campaign refuses the test tools.

## Update and remove

`hoi4-live update`, `hoi4-live status` and `hoi4-live uninstall` (`--purge` also removes the configuration). From 1.5.2 run the install command again, because the old updater can miss the Windows reader.

### What 1.7.0 changes after an update

- Tool replies carry their JSON without spaces and line breaks. If a script or a scenario `expect` pattern of yours matched the indented text, adjust it.
- Every tool that changes something is now marked as such. A client that runs read-only tools without asking therefore asks before the clock, the playset, settings, standing orders, log marks and files.
- [hoi4_clock](/wiki/tools/live-tools-windows-campaign-loop#hoi4-clock) tells the date, pauses and resumes without the telemetry mod.
- START in the lobby is pressed once it is lit, and again while the lobby stays up, three times in all. Loading a save from the main menu works the same way.

The new START press was checked against recorded screens. Version 1.7.0 itself has not been run in the game yet, so look at the first start and the first save with your own eyes.

## Problems

`unsupported_build` means the game build is not the one the reader knows. `no_session` appears before a single player map has loaded. More in [troubleshooting](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.7.0/docs/TROUBLESHOOTING.md).

## Paths and clients

| Item | Windows | macOS |
|---|---|---|
| Install folder | `%LOCALAPPDATA%\hoi4-live-tools` | `~/Library/Application Support/hoi4-live-tools` |
| MCP server | `hoi4-live`, `app\hoi4-live-tools.cmd` | `hoi4-live-play`, `hoi4-live mcp` |

The installer edits `~/.claude.json`, `~/.codex/config.toml`, `~/.cursor/mcp.json` and `~/.config/opencode/opencode.json` atomically and keeps `<file>.hoi4live.bak`. `--register claude,codex` or `none` picks clients. A Codex entry needs a long `tool_timeout_sec`, such as 1800, because a wait for a game date can take minutes. Release files can be checked with `SHA256SUMS.txt` and `gh attestation verify <file> --repo hoopsmc/HOI4-Live-Tools`.

Test mode is read before the server starts. `HOI4_TEST_MODE=1` in the client entry works for both servers. On macOS `{"test_mode": true}` in `<run folder>/test_mode.json` also works. In play mode `hoi4_console`, `hoi4_eval_effect`, `hoi4_fire_event` and `hoi4_check_trigger` refuse with `test_mode_required`, and results omit what the player's screens do not show, named in `hidden_by_fog`.
