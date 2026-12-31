[HOI4 ComfyUI Portrait Workflow](/wiki/tools/portraits) · v1.0.4 · [Output layout](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/v1.0.4/docs/output-layout.md)

Every workflow writes a 1024x1365 master PNG, a 156x210 game PNG and an uncompressed 32-bit BGRA DDS. Manual and Cloud installs write under `ComfyUI/output/hoi4_portraits/`. The Windows installer uses the folders you chose, by default under `Documents\hoi4-portraits`.

## Names and folders

Image workflows keep the input file name, and source candidates add `_1`, `_2` and `_3`. Text portraits use `text_to_image`. Game sizes are in `156x210/`, DDS files in `156x210/dds/`, and a batch gets its own `<batch_name>/` folder. Prepared and restored images sit in `processed/` and `restored/`.

## Use it in a mod

Put the DDS in `gfx/leaders/TAG/` and check the portrait reference of the character. Keep the old file until the new one shows in the game.

## Problems

| Symptom | Fix |
|---|---|
| A loader is red | Install the exact file name listed in `models.json` and restart ComfyUI |
| Out of memory | Use FP8 or GGUF, or a larger GPU |
| Wrong person | Use the manual crop, or turn face processing off |
| Weak style | Keep `hoi4_portrait style` in the prompt and the style LoRA strength at 1.00 |
| Unwanted colour change | Turn off the restoration switch |
| Game crashes on the DDS | Check that it is 156x210 and 32-bit BGRA |

## Folder tree

```text
output/1024x1365/                     master PNG
output/1024x1365/processed/           prepared source
output/1024x1365/restored/            restored source
output/1024x1365/<batch_name>/        batch masters, with processed/ and restored/
output/156x210/                       game PNG
output/156x210/dds/                   DDS
output/156x210/<batch_name>/dds/      batch DDS
```

Game size uses a center crop with Lanczos resampling and never stretches. Numbered counters keep repeated runs from overwriting files. The batch workflow reads its input folder again on every queue, in case insensitive filename order, one image at a time.
