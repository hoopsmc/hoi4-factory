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

## Arguments and output

| Argument | Meaning |
|---|---|
| `check FILE` | inspect a `.mesh` or `.anim` |
| `roundtrip FILE --out NEW` | read and write again, `--out` must be a different file |
| `--gfx FILE` | sprite definitions with texture overrides, may repeat |
| `--texture-root DIR` | further folder to search for textures, may repeat |
| `--rig FILE` | reference mesh whose skeleton an animation is checked against |
| `--fps N` | expected frame rate, finite and positive |

The result is one JSON object with `ok` and a list of `issues`, each with `severity`, `code`, `where` and `message`. Exit code 0 means `ok`, 1 means an error, including a bad argument or an unreadable file.

## File format

A binary file starts with `@@b@`. Open brackets give the level of a block name that ends in a zero byte. A property is `!`, a one byte name length, the name, a type and a little endian 32 bit count. Integers and floats take four bytes and strings carry their own byte count. A skin has four slots per vertex, an inverse bind is four columns of three floats, quaternions are XYZW and animation samples are stored frame major by channel. Text files start with `@@t@`.
