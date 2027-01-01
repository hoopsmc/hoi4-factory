[HOI4 Imagegen](/wiki/tools/imagegen) · v1.1.0 · [ComfyUI how-to](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.1.0/docs/how-to.md#8-comfyui-on-runpod-or-on-your-own-computer)

## RunPod list

Set `RUNPOD_API_KEY`, then write a list.

::service name="runpod" alt="Four leader portraits painted by the portrait workflow" text="Rents the graphics card that draws the batch. The run starts a Pod, collects the portraits and stops it."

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

## The run

![A list is priced against the cap, rendered on one Pod that is recorded and terminated, and written as PNG, DDS and a contact sheet](/img/wiki/tools/flow-imagegen-comfy.png "The life of one portrait batch.")

Two limits are checked before any request. `--max-usd` caps this run alone. The saved spend cap, set with `hoi4-imagegen comfy cap <usd>`, covers this run and everything spent before, and `--max-usd` does not raise it. A run whose worst case passes either is refused with `spend_cap_reached`. Other error codes include `missing_key`, `key_scope_missing`, `pod_create_failed`, `pod_boot_timeout`, `max_minutes_reached`, `workflow_pin_mismatch`, `render_failed` and per item `source_too_small`, `prompt_missing`, `bad_out` and `duplicate_id`. The key needs pods read and write, catalogue read, templates read and serverless read, and is sent only to `api.runpod.io`.

Before creating anything the tool saves the ids of your existing endpoints, templates and Pods to `baseline.json`. `cancel`, `stop` and `remove` act only on ids it recorded, never on a name or prefix. With `--candidates 2` or `3`, extra files are `.hoi4-imagegen/batch/<name>_candidate<N>.png` and candidate 1 becomes the PNG and DDS.

## Limits

The saved spend cap is USD 1.00 in total by default. A Pod bills by the second at the price RunPod lists. The portraits use FLUX.2 Klein.
