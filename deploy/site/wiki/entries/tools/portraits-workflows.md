[HOI4 ComfyUI Portrait Workflow](/wiki/tools/portraits) · v1.0.4 · [Workflow guide](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/v1.0.4/docs/workflows.md)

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

One clearly visible person, head and shoulders inside the frame, the face at least about 200 pixels tall and little blur.

## Source pipeline

![One photo is cropped, restored by two Adonis passes, styled by three samplers and saved in two sizes](/img/wiki/tools/flow-portraits-source.png "The source workflow from photo to DDS.")

## Stages of the source graph

The source canvas has 82 nodes, text to image 21, processing only 45 and batch 59. Preparation scales to 1.7 MP in steps of 16. Adonis Base and Post each run six steps with `exponential/res_2s`, seed 42, eta 0.8 and 0.5. ComfyUI caches that result while source and settings stay the same. The three style samplers use seeds `757254001619850`, `629907966167866` and `42`.
