[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [First run](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/first-run.md)

## Check the agent

1. Open the mod folder in your coding client and approve the project MCP server.
2. In Claude Code run `/mcp`. `hoi4_agent_tools` should show as connected.
3. Ask `Use hoi4_mod_index on this mod.` It should return an index without errors.
4. Describe what you want, such as `Add a focus tree for my country`. For a whole mod the `hoi4-new-mod` skill writes a brief, asks one batch of questions with suggested answers and builds feature by feature, with the plan in `docs/mod/brief.md` and progress in `docs/mod/ledger.json`.

If a step fails, open Setup, choose **Manage an existing project**, then **Update and repair**, and reconnect the client.

## Update

Back up and commit the mod first. [Update and repair](/wiki/tools/setup-update-repair-undo) shows changes to managed files and keeps your own. Keep your design in `docs/mod/brief.md`, outside managed kit files. By hand, copy the new files over and run `python .tools/sync/generators.py`.

## Accounts and costs

Setup, the kit and the HOI4 tools are free. The coding client needs its own account. Generated images use a ChatGPT sign-in or an API key, and 3D units use your Tripo account.

## Known limits

- HOI4 Live Tools 1.7.0 is experimental and reads one game build. Treat its results as a second opinion and check the error log. The kit does not install it on Linux.
- Intel Macs are not supported by the kit bootstrap or the 3D workflow.
- Unit sounds are wired from base-game effects and have not been listened to in the game.
- The benchmark proof mod, built from one prompt on Sonnet, had untuned balance, placeholder art without an image route and no run in the game by the agent, which writes an in-game checklist for you.

The full list is in [known limits](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/known-limits.md).

## Requirements and checks

Windows and macOS use Python 3.13. macOS needs no Node.js, and on Windows the HOI4 Agent Tools bootstrap installs Node.js 24 when it is missing. Linux needs Node.js 22.19 or later in 22, or Node.js 24, from the package manager. `python -B .tools/check.py setup` installs the check dependencies, `python -B .tools/check.py doctor` starts the MCP server and compares the version it answers with the version the kit pins. A `SessionStart` hook in Claude Code prints one line when the installed tools are older than the pin.
