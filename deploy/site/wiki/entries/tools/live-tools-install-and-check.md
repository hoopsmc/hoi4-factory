[HOI4 Live Tools](/wiki/tools/live-tools) · v1.6.0 · [Install guide](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.6.0/docs/INSTALL.md)

Windows 10 or 11, or an Apple silicon Mac with about 16 GB of memory, HOI4 **1.20.3.0.bb4c (9926)** from Steam and Python 3.9 or newer. Linux has its own [reader](/wiki/tools/live-tools-linux), and the 1.6.0 reader for Linux still waits for verification on this build.

## Install

Windows, in PowerShell

```powershell
irm https://github.com/hoopsmc/HOI4-Live-Tools/releases/download/v1.6.0/install.ps1 | iex
```

macOS

```sh
curl -fsSL https://github.com/hoopsmc/HOI4-Live-Tools/releases/download/v1.6.0/install.sh | sh
```

Or use [Setup](/wiki/tools/setup). The installer is per user and needs no administrator rights. It registers Claude Code, Codex, Cursor and OpenCode, backing up each file once.

## Check

Run `hoi4-live doctor`. It names each missing item with one step to fix it. On macOS turn on Developer mode, add your user to the `_developer` group and give the client Accessibility and Screen Recording. Use a 1920x1080 window at UI scale 1.0. On Windows the English OCR component is needed.

## Test mode

Both servers start in play mode, which refuses the console, effects and events. For mod testing on Windows write `{"mode": "test"}` to `%LOCALAPPDATA%\hoi4-live-tools\config.json` and restart the client. A tool call cannot switch it on. A campaign refuses the test tools.

## Update and remove

`hoi4-live update`, `hoi4-live status` and `hoi4-live uninstall` (`--purge` also removes the configuration). From 1.5.2 run the install command again, because the old updater can miss the Windows reader.

## Problems

`unsupported_build` means the game build is not the one the reader knows. `no_session` appears before a single player map has loaded. More in [troubleshooting](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.6.0/docs/TROUBLESHOOTING.md).
