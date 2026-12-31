[HOI4 Engine Accelerator](/wiki/tools/accelerator) · design at 3d719d3f · [Project page](https://github.com/hoopsmc/hoi4-engine-accelerator/blob/3d719d3f9620045eafe98baef3ece63b5c49035a/README.md)

> [!LIMIT]
> There is no source code or downloadable release yet. Everything here is the published design and test plan.

## How acceleration would run

Each optimization is a module with its own switch, so a changed result can be traced to one module. A game build that is not verified runs the plain game and records why. The Windows side starts from the upstream HOI4-Perf-Accelerator plugin.

| Module class | May change |
|---|---|
| timing | Timing, input, output and drawing |
| order-preserving | How state is computed, with the same results in the same order |
| can-change-results | Game state or the random number stream |

## Profiles

The **fast** profile is for throwaway runs that are neither compared nor published. The **safe** profile turns off all 60 simulation switches and the thread pool tuning, and is meant for long test runs such as balancing and regression. Crash tests and compared results run without any profile. One open point in the design is whether the safe profile also turns off the replaced parallel loop, flag index and supply cache.

## The check before a build is trusted

Four runs of 365 game days from one start: two plain, then two accelerated, with monthly saves compared as text.

| Id | Passes when |
|---|---|
| C0 | The two plain runs are identical |
| C1 | The accelerated runs equal the plain ones |
| C2 | Every run reaches day 365 without crashes or new error types |
| C3 | A game year takes at most 1/1.2 of the plain time |
| C4 | The accelerator log names the installed game build |

A target is verified only when C0, C1, C2 and C4 pass.

## Release form for Setup

A tag `vX.Y.Z`, a zip with `version.dll`, the plugin files, licences and `accelerator.json` with a SHA-256 for every file, and a `SHA256SUMS` asset. Setup would extract it to a folder under `%LOCALAPPDATA%` and never touch the game folder. [Live Tools](/wiki/tools/live-tools) would copy the files in for one session and remove them.

## Licence

The accelerator changes the running game in memory. The project has not assessed whether the game licence permits that, and each user decides.

## Comparison runs

![One start state is played twice plain and twice accelerated, and the monthly saves are compared against criteria C0 to C4](/img/wiki/tools/flow-accelerator-check.png "The planned correctness check.")
