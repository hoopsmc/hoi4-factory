[HOI4 Blender Tools](/wiki/tools/blender) · v0.1.1 · [Python examples](https://github.com/hoopsmc/hoi4-blender-tools/blob/v0.1.1/docs/python.md)

Run these in a source checkout with Python 3.11 or newer.

```sh
python -m hoi4_blender_tools.cli check unit.mesh --gfx unit.gfx
python -m hoi4_blender_tools.cli check unit_move.anim --rig unit.mesh --fps 30
python -m hoi4_blender_tools.cli roundtrip unit.mesh --out unit_copy.mesh
```

Each prints JSON and exits with code 1 on a blocking error. Without `--fps` the rate in the file is accepted. The writer needs a separate destination.

## From Python

```python
import json
from hoi4_blender_tools import api, wire

model = wire.read("unit.mesh")
motion = wire.read("unit_move.anim")
print(json.dumps(api.check_pair(model, motion, expected_fps=30)))
```

`api.check(model)` covers geometry, weights and materials, and `roots=[folder]` checks texture files on disk. A pair check compares the track list with the skeletons. `api.save` writes a changed mesh and returns a result with issues and a SHA-256.

## Inside Blender

Run a script with `--background --factory-startup --offline-mode --python-exit-code 1 --python`, import with `blender_export.import_meshfile`, call `check_scene` and export. Use an explicit `target` when two armatures share bone names.

## Format

The [format notes](https://github.com/hoopsmc/hoi4-blender-tools/blob/v0.1.1/docs/format.md) describe the binary layout the reader and writer use.
