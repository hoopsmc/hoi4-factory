[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Quick start](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/3d-quick-start.md)

## Set up

Tick **3D models workflow** in Setup, then check with `py -3.13 .tools/3d_pipeline/doctor.py` (on macOS and Linux `python .tools/3d_pipeline/doctor.py` inside the kit environment). It needs Python 3.11 to 3.13, about 6 GB free and a Tripo account. Apple silicon, Windows 10 or 11 and Linux x64 work. Intel Macs do not.

## Steps

1. Ask for a 3D unit from a picture. The agent asks a few questions, picks a preset such as `humanoid`, `tank`, `plane` or `building` and shows the credit cost before anything is spent.
2. Approve the reference picture Tripo will build from.
3. The agent writes a card. It can run through Tripo Studio MCP, your Chrome through Claude in Chrome, the website by hand or the Tripo Agentic Canvas.
4. The agent picks clips, converts to `.mesh`, `.anim` and textures with Blender, runs checks and has a separate reviewer look at map and close size.

## Tripo

Tripo makes the 3D model from your approved picture. Create an account there, connect it once, and let the agent show you the price in credits before it starts. The unit for the game is made afterwards in Blender, on your own computer.

::service name="tripo" alt="A reference picture of a tank beside the finished 3D model" text="Builds the 3D model, the skeleton and ready-made motions from your picture. The workflow uses it by default."

## Meshy

Meshy is another service for the same step, from a picture to a 3D model. You need only one of the two. Setup and the steps on this page are written for Tripo first.

::service name="meshy" alt="A walking robot as a 3D model and the same robot firing on the game map" text="The second generator the workflow supports, for a model from the same picture."

## Pipeline

![A picture becomes a preset with a credit cap, a Tripo or Meshy model, Blender game files, checks and a separate review](/img/wiki/tools/flow-kit-3d.png "From picture to unit, with the script of each step.")

## Presets and credits

| Preset | Credits listed by the kit |
|---|---|
| `humanoid` | 50 to 170 |
| `armed_humanoid` | 80 to 200 |
| `large_creature`, `winged_humanoid` | 50 to 200 |
| `winged_quadruped`, `quadruped` | 30 |
| `mount_with_rider` | 80 to 100 |
| `tank` | 65 to 130 |
| `artillery`, `plane`, `ship`, `building`, `landmark` | 20 to 120 |

The card lists every setting and price for the preset, and each unit's own made clip costs 20 credits. The Agentic Canvas route costs 15 credits more per model, and an MCP retarget about 10 credits per preset clip.

## Limits

Tripo and Meshy charge credits, so approve the cap once and press each paid button once. Several presets are not proven, among them a winged four-legged beast, and a passed review offline is different from a load in the game. The current status of every preset is the table in [3D units](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/3d-units.md). This package names Blender Tools 0.1.0 in its setup guide, while [Blender Tools](/wiki/tools/blender) is at 0.1.1.
