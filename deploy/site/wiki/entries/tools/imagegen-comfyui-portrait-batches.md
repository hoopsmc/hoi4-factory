[HOI4 Imagegen](/wiki/tools/imagegen) · v1.0.3 · [ComfyUI how-to](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/docs/how-to.md#8-comfyui-on-runpod-or-on-your-own-computer)

## RunPod list

Set `RUNPOD_API_KEY`, then write a list.

```json
{
  "schema": 1,
  "workflow": "comfyui-hoi4-portraits@v1.0.4",
  "items": [
    {"id": "envoy", "mode": "text_to_image", "prompt": "hoi4_portrait style, a grey-haired envoy in a dark suit", "seed": 42, "name": "envoy", "out": "gfx/leaders/XXX", "role": "advisor"}
  ]
}
```

```sh
hoi4-imagegen comfy batch check portraits.json
hoi4-imagegen comfy batch run portraits.json --max-usd 1.00 --max-minutes 60
```

`check` reads every item and prices the run without spending. `run` writes the PNG and DDS files and a contact sheet at `.hoi4-imagegen/batch/contact-sheet.png`. A photo item renders one style candidate, and `--candidates 3` renders three.

## Watch and stop

`comfy progress` shows the stage and dollars so far, `comfy cancel` ends the Pod early, `comfy stop` ends every Pod the tool recorded and `comfy remove` deletes what it made. It acts only on ids it created.

## Own computer

`hoi4-imagegen comfy use local`, then `comfy status` to list missing model files and `comfy test` for one small picture. The tool installs no models or nodes.

## Limits

The default spend cap is USD 1.00 in total. A Pod bills by the second at the price RunPod lists. The portraits use FLUX.2 Klein under the FLUX Non-Commercial License, so check that it fits before publishing them.
