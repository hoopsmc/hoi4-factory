[HOI4 Live Tools](/wiki/tools/live-tools) · v1.7.0 · [Campaign guide](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.7.0/docs/CAMPAIGN_GUIDE.md)

`hoi4-live play` runs campaigns on a Mac with Apple silicon. Run `hoi4-live doctor` first and start a new campaign, paused on the first day.

## Start

```sh
hoi4-live play ITA "conquer Ethiopia before 1937"
```

Reviewed plans ship for Italy, Ethiopia, Germany and China under FAIR rules and Poland under META rules. The command prints a run folder and a line for your coding client. Give that line to the agent. Do not click in the game while it plays. `--until 1938.01.01` sets an end date.

## Other countries

A plan for another country, date or mod is written first by the `hoi4-strategist` skill from a copy of the repository and reviewed by a second model. It typically takes 20 to 60 minutes and costs model usage. Then run with `--plan FOLDER`.

## Rules

FAIR and META refuse console, effects, save editing and memory writes. FAIR also limits enemy information. `hoi4-live report` prints what was done, failed actions, pauses, the war and the save to continue from. `hoi4-live play --continue` carries the plan and memory into the next segment.

## Run lifecycle

![A campaign command creates a run folder, the agent plays while a supervisor watches, and a saved game and report allow the next segment](/img/wiki/tools/flow-live-campaign.png "One segment of a campaign and how it continues.")

## End reasons

| Reason | Cause |
|---|---|
| `goal_reached` | the goal of the plan is reached |
| `deadline`, `end_date` | the plan deadline or `--until` |
| `game_memory` | game memory above 10 GB, restart the game and continue |
| `player_silent` | no agent call for 45 minutes |
| `stopped_by_player`, `stopped_by_user` | the agent stopped or `hoi4-live stop` |
| `game_closed`, `game_stalled` | the game closed or stopped moving |
| `system_dialog` | a macOS prompt stayed for 5 minutes |

At its own ends the program pauses and saves through the game. `report.md` in the run folder lists reason, dates, pace, agent calls, each action as verified or not applied, repeated failures, war state, save name and whether your game files changed. `hoi4-live report` adds `audit.txt` with research slots left idle, unspent political power, equipment shortages and open alerts.

## Limits

The game is paused after 15 minutes without a call from the agent and the run ends after 45. Game memory above 10 GB ends a segment. At speed 3 a free machine plays about 9 to 11 game days a minute. The program does not change settings, mods or playset and saves only through the game at the end of a run.
