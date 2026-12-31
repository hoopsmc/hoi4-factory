[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Learning](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/learning.md)

`.tools/learn/learn.py` stores the items below. In a client without hooks, say `remember` with the rule and check it with `learn.py list`.

| What | Where |
|---|---|
| Your preferences | `~/.hoi4-agent/user.md`, on your computer, used in every mod |
| Lessons about this mod | `docs/mod/lessons.md`, committed with it |
| Research with sources | `docs/mod/findings.md` |
| Lessons useful to others | `.hoi4-agent/learning/kit-candidates.md`, a drafted issue you can file |

## Look at it

```sh
python -B .tools/learn/learn.py list
python -B .tools/learn/learn.py digest
```

`digest` prints what a session loads at its start. Ask the agent to correct or remove a rule.

## Capture

In Claude Code a hook at the end of a turn asks the agent to save a standing statement. `HOI4_LEARN_CAPTURE` can be `enforce` (default), `extract`, which uses two small model calls with your own sign-in, or `off`. Other clients run no hooks and rely on their instruction file.

Notes with a secret, an email address or a home folder path are refused. Nothing leaves your computer apart from the calls of `extract`.

## Data flow

![A correction passes a secret scan into user, lesson or findings files, which the next session prints at its start](/img/wiki/tools/flow-kit-learning.png "Where a rule goes and when it is read.")

Every file is capped in size and each item has an id, date and evidence. `learn.py patch`, `supersede` and `archive` change an item by id, `learn.py findings <topic>` returns earlier research. A rule that forbids or requires text is stored with a bad and a good sample, and `check.py` runs it on every build.
