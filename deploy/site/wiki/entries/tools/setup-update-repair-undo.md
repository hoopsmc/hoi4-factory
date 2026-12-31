[HOI4 Agentic Setup](/wiki/tools/setup) · v1.0.6 · [User guide](https://github.com/hoopsmc/HOI4-Mod-Setup/blob/v1.0.6/docs/USER_GUIDE.md#update-repair-or-add-workflows-later)

Open **Manage an existing project**, select the mod folder and choose **Update and repair**.

## Update

Unchanged setup files are replaced. Files you edited are never overwritten silently, and files you added, renamed or deleted in your own mod are left alone. A file that you and the package both changed is shown for review with **Keep current**, **Use new**, **Merge**, **Keep both** or **Skip**. A merge is refused when both sides changed the same lines. The default source is the latest verified one, also for a project installed from an older pin.

## Repair

**Repair installation** restores missing or damaged setup files and keeps the installed revision.

## Undo and remove

**Undo changes** is offered only while a setup or update is unfinished. After it has finished there are two ways back.

- Git. Commit before setup or update, then use `git status`, `git diff` and `git restore`. New files show as untracked, so delete the ones you do not want.
- **Remove components**. It deletes the files setup added that you have not edited, and keeps edited files and your mod content. It does not bring back an earlier version of a file that an update changed.

Programs installed outside the mod folder, such as Node.js or HOI4 Agent Tools, stay on the computer.

## Interrupted installation

![The Setup stopped screen says no project files were changed and offers to discard the prepared files](/blog/hoi4-agentic-setup/recovery.webp "This run stopped before any project file changed.")

Reopen the folder after the app was closed or the computer slept. **Undo changes** returns the mod to how it was, including removing the folders setup created. Run setup again and keep the app open until it finishes.
