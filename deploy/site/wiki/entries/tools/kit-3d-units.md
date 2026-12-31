[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Quick start](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/3d-quick-start.md)

## Set up

Tick **3D models workflow** in Setup, then check with `py -3.13 .tools/3d_pipeline/doctor.py` (on macOS and Linux `python .tools/3d_pipeline/doctor.py` inside the kit environment). It needs Python 3.11 to 3.13, about 6 GB free and a Tripo account. Apple silicon, Windows 10 or 11 and Linux x64 work. Intel Macs do not.

## Steps

1. Ask for a 3D unit from a picture. The agent asks a few questions, picks a preset such as `humanoid`, `tank`, `plane` or `building` and shows the credit cost before anything is spent.
2. Approve the reference picture Tripo will build from.
3. The agent writes a card. It can run through Tripo Studio MCP, your Chrome through Claude in Chrome, the website by hand or the Tripo Agentic Canvas.
4. The agent picks clips, converts to `.mesh`, `.anim` and textures with Blender, runs checks and has a separate reviewer look at map and close size.

## Limits

Tripo and Meshy charge credits, so approve the cap once and press each paid button once. Several presets are not proven, among them a winged four-legged beast, and a passed review offline is different from a load in the game. The current status of every preset is the table in [3D units](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/3d-units.md). This package names Blender Tools 0.1.0 in its setup guide, while [Blender Tools](/wiki/tools/blender) is at 0.1.1.
