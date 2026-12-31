[HOI4 Portraits for ComfyUI](/wiki/tools/portraits) · v1.0.4 · [Workflow guide](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/v1.0.4/docs/workflows.md)

| Workflow | Input | What comes out |
|---|---|---|
| `hoi4_portrait_source.json` | One photo | Three styled candidates and the restored image |
| `hoi4_portrait_text_to_image.json` | A description | One fictional portrait |
| `hoi4_portrait_batch.json` | A folder of photos | Portraits per photo, one candidate by default |
| `hoi4_portrait_processing_only.json` | One photo | Crop, upscale and restoration without the style |

## Controls

**Face zoom** starts at 1.00 and lower values keep more body. **Preserve hat/headwear** is on. **Toggle face processing** off keeps a group composition. **Use Adonis restoration** is one red switch for the two restoration passes, which also colourize black and white sources. Background replacement is off by default. Manual crop picks one person in a group.

## Prompts and seeds

The source prompt is `make this portrait hoi4_portrait style`. Add only deliberate changes. A text example is `hoi4_portrait style, a soviet soldier with the head of a brown bear wearing a soviet hat, ears still visible. No military uniform decorations.` Do not describe background, lighting or framing.

The source workflow uses three fixed seeds so a run repeats. Set **Control after generate** to randomize, increment or decrement for other results.

## Good source photos

One clearly visible person, head and shoulders inside the frame, the face at least about 200 pixels tall and little blur. Portraits of real people raise personal rights questions, so think about them before publishing.
