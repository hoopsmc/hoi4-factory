[HOI4 Agentic Setup](/wiki/tools/setup) · v1.0.6 · [User guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.0.6/docs/USER_GUIDE.md#using-the-desktop-app-recommended)

## Requirements

You need a coding client with its own account, such as Claude Code or Codex. Most need a paid plan or API credit. Git, Python and Node.js are installed by Setup when they are missing, and the review lists each one with version and source before anything in your mod changes. On Linux the system asks for your password. The 3D models workflow needs Python 3.11, 3.12 or 3.13.

Desktop builds exist for Windows, macOS (Apple silicon and Intel) and Linux x64. On Intel Macs, HOI4 Agent Tools and the 3D workflow are not available. HOI4 Live Tools is not installed on Linux.

## A new mod

Choose **Create new mod**, pick a setup assistant and enter a name and a short description. **Expand description** rewrites a rough idea into a fuller one that you can edit or undo. The app suggests a project ID, script prefix, namespace, tags and starter folders. It creates both `descriptor.mod` files and a 600x600 black `thumbnail.png` that you can replace.

## An existing mod

Choose **Import existing mod** and select its folder. Import only reads. A valid `descriptor.mod`, `thumbnail.png` and `README.md` stay as they are, and `common/`, `events/`, `gfx/` and `localisation/` are never touched. Installation adds instructions, skills, subagents, tools, the offline reference, Git rules and `.hoi4-mod-setup/install.lock.json`, which records what the app owns.

## Review and finish

Nothing is applied until you choose **Start installation**. For a file you edited, choose to keep yours, use the new one, merge, keep both or skip. The Ready screen shows the project and tool checks and **Open in your primary client**. Approve the project tools when the client asks.

As a first check ask the agent to `Use hoi4_mod_index on this mod.` It should return an index of your mod without errors.

## How it works

![Setup reads the mod folder, builds a plan, records a journal and backups, applies it and writes the lock file](/img/wiki/tools/flow-setup-install.png "From the read only scan to the lock file.")

## Files Setup writes

| Path in the mod | Content |
|---|---|
| `.hoi4-mod-setup/install.lock.json` | The files the app owns, their hashes and your choices |
| `.hoi4-mod-setup/state.json` | Current state of the setup |
| `.hoi4-mod-setup/transactions/<id>/` | `journal.json`, `plan.json`, `readiness-report.json`, `rollback-record.json` |
| `.hoi4-mod-setup/backups/<id>/` | The previous lock as `install.lock.json.bak` |

Caches and file backups live outside the mod, in `%LOCALAPPDATA%/HOI4 Mod Setup/` on Windows and `~/Library/Application Support/HOI4 Mod Setup/` on macOS. Before a changed live file is touched, the journal records the intent, in groups of at most 64 operations. A recovery after a crash compares those records with the backups and the observed hashes.

After a plan that keeps `.tools/check.py`, the desktop app runs `python -B .tools/check.py setup --save-game-dir "<game folder>"` from the mod root, with a 20 minute limit and no credentials. The script hash is checked against the reviewed plan first.

## Limits

The setup assistant sends your description to the provider you pick. For an existing mod it also sends a scan summary with short excerpts and any documents you attach. The free model goes through a relay to Cloudflare or OpenRouter, may keep what you send and has one daily limit shared by all users. Choose **Local model** to keep everything on your computer. The Windows and macOS builds warn about an unknown publisher on first launch. The [Run anyway guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.0.6/docs/RUN_ANYWAY.md) shows the steps.
