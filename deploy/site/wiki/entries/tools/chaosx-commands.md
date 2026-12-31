[ChaosX Bot](/wiki/tools/chaosx) · public source 5a0e93ff · [Project page](https://github.com/hoopsmc/chaosx-discord-bot/blob/5a0e93ff7e223629ff2bbe7ad6b31b7137415397/README.md)

The commands work in the Chaos Redux Discord server.

## Ask and look up

| Command | Gives |
|---|---|
| `/help` | The current command guide |
| `/ask` or a mention | An answer from the local search index. A reply keeps the thread context |
| `/docs query:add_political_power` | Script documentation |
| `/event`, `/cluster`, `/scenario` | Chaos Redux catalogue entries. `/event` adds focus tree, event chain and window previews when found |
| `/preview` | A focus tree, event chain, technology tree or window drawn from the source |
| `/status` | The latest release of each tool, cached for an hour |

## Ideas and reports

`/suggestion` and `/event-idea` turn a rough idea into a draft, and an approved event idea goes to the ideas forum. `/report` with a kind and a description files a bug or idea after checking open issues. `/issue` opens a form, and bug reports need the relevant `error.log` lines. `/playtest report` records an observation, `/playtest queue` shows the testing queue and `/playtest summary` the recent reports.

| Command | Options |
|---|---|
| `/preview` | type, such as focus tree, event chain, technology or interface window, and the source to draw |
| `/status` | none, release data is cached for one hour |
| `/report` | `kind`, `description` |
| `/playtest` | `queue`, `report`, `summary` |

`/report` searches open issues before filing.

## Limits

Scripted lookup commands are limited to 20 per user and hour. The web and app chat is capped at 8 questions a day with up to 2,000 characters each. Previews are drawn offline from mod files and are not screenshots of the game. Answers can be public, so leave private paths and files out.
