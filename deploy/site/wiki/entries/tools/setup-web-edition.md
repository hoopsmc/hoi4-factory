[HOI4 Agentic Setup](/wiki/tools/setup) · v1.1.0 · [User guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.1.0/docs/USER_GUIDE.md#the-web-edition-lightweight-option-in-detail)

Open Setup on hoi4factory.app under `/setup/`. Choose a setup assistant (the free model when offered, OpenRouter sign-in, a local model or an API key for Claude, Gemini, Grok, DeepSeek or GLM). Start from a description or drop your mod folder on the page. Review every changed file and download a ZIP.

## What comes out

Unpack the ZIP over a **copy** or a Git checkout of the mod. The download page lists the steps for your system, including how to install HOI4 Agent Tools and hoi4-imagegen and approve their MCP servers. If you keep the mod's own `CLAUDE.md`, the kit's instructions are not merged into it. The last step says that Claude Code loads the kit's rules beside it, so nothing has to be copied by hand. To update later, drop the folder again and choose **Update**.

![The browser reads the mod into memory, an assistant and GitHub are asked, you review and download a ZIP](/img/wiki/tools/flow-setup-web.png "Data flow of the web edition, ending in the ZIP and its file names.")

## Privacy

Files stay in the browser tab and a key stays in the tab memory. The provider sees your description or a scan summary. The page downloads only the selected files from GitHub at one exact commit and checks each against its published SHA-256.

## Data flow

| Step | Leaves the browser tab |
|---|---|
| Setup assistant | your description or a scan summary, to the provider you chose |
| Component download | requests to GitHub for the selected files of one commit, checked against SHA-256 |
| Result | a ZIP built in the tab, which you download |

The same review as on desktop offers keep, replace, merge, rename or skip for every changed file. A folder with an existing setup can be updated, repaired, changed or have its setup removed. If the assistant call fails, **Fill in myself** lets you type the project ID, prefix and tags by hand.

## Limits

There is no backup or undo step, because nothing is written in place. Claude and Codex account sign-in, installing and checking Agent Tools, saving keys in the credential store, Git, HOI4 Live Tools, the 3D workflow and [**Install tools**](/wiki/tools/setup-components-and-clients#tools-without-a-mod) need the desktop app.
