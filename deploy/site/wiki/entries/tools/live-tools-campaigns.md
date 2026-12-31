[HOI4 Live Tools](/wiki/tools/live-tools) · v1.6.0 · [Campaign guide](https://github.com/hoopsmc/hoi4-live-tools/blob/v1.6.0/docs/CAMPAIGN_GUIDE.md)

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

## Limits

The game is paused after 15 minutes without a call from the agent and the run ends after 45. Game memory above 10 GB ends a segment. At speed 3 a free machine plays about 9 to 11 game days a minute. The program does not change settings, mods or playset and saves only through the game at the end of a run.
