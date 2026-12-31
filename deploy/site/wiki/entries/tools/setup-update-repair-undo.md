[HOI4 Agentic Setup](/wiki/tools/setup) · v1.1.0 · [User guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.1.0/docs/USER_GUIDE.md#update-repair-or-add-workflows-later)

Open **Manage an existing project**, select the mod folder and choose **Update and repair**.

## Update

Unchanged setup files are replaced. Files you edited are never overwritten silently, and files you added, renamed or deleted in your own mod are left alone. A file that you and the package both changed is shown for review with **Keep current**, **Use new**, **Merge**, **Keep both** or **Skip**. A merge is refused when both sides changed the same lines. The default source is the latest verified one, also for a project installed from an older pin.

## Repair

**Repair installation** restores missing or damaged setup files and keeps the installed revision.

## Undo and remove

**Undo changes** is offered only while a setup or update is unfinished. After it has finished there are two ways back.

- Git. Commit before setup or update, then use `git status`, `git diff` and `git restore`. New files show as untracked, so delete the ones you do not want.
- **Remove components**. It deletes the files setup added that you have not edited, and keeps edited files and your mod content. It does not bring back an earlier version of a file that an update changed.

Programs installed outside the mod folder stay on the computer. Agent Tools, Live Tools, Imagegen and the Script Extender can be updated, repaired and removed under [**Install tools**](/wiki/tools/setup-components-and-clients#tools-without-a-mod) on Home, unless they were there before Setup. Programs such as Node.js are not removed.

## Stalled download

A GitHub download that receives no data for 30 seconds is stopped and then retried or reported.

## Interrupted installation

![The Setup stopped screen says no project files were changed and offers to discard the prepared files](/blog/hoi4-agentic-setup/recovery.webp "This run stopped before any project file changed.")

Reopen the folder after the app was closed or the computer slept. **Undo changes** returns the mod to how it was, including removing the folders setup created. Run setup again and keep the app open until it finishes.

## How it works

![Three versions of a file, base, local and incoming, decide what an update does with it](/img/wiki/tools/flow-setup-update.png "The classification of one setup file during an update.")

## Merge rules

Merge compares line by line against the base (diff3). A region that one side changed takes that side, two different changes of one region are refused, and the line ending and final newline of your file are kept. TOML is compared by table and key, JSON with a schema aware object merge, and a binary file offers Keep, Use new, Rename or Skip. An MCP server ID that appears twice with different commands is a conflict.

`CLAUDE.md` and `AGENTS.md` are adaptations of package templates, so the lock holds only their hash. Update rebuilds the base from the recorded commit. Your additions in places the template did not change are merged without a question. A stored choice is reused only while base, local and incoming are the same three contents as before.

## Sources and versions

The default target is the current default branch of the kit, also for a project pinned earlier. A release tag may not move to another commit between two runs. **Repair installation** and reinstall stay on the revision in the lock.

## Rollback records

A rollback creates its own journal, backs up the bytes that are there now and then restores from the verified backups. It refuses to remove files you skipped, merged content and later edits. Git commits, publishing and programs installed outside the mod are not reversed.
