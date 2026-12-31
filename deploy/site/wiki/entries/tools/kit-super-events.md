[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Package guide](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/docs/super_events/README.md)

It is installed only when the **Super Events** workflow is selected in Setup. Installed names use your project prefix.

## What you get

The window, sprite, scripted GUI, effects and localisation files, an example event, a background, a default preview, an example image and editable Photoshop templates.

## Check it

Start HOI4 with `-debug`, load the mod, open the console and run `event <prefix>_super_event.1`. Closing the window clears its flag.

## Register your own

1. Reserve a new integer ID and never reuse it for another moment.
2. Add one sprite to the `.gfx` file.
3. Add the ID branch to all five `defined_text` blocks of the scripted localisation.
4. Add title, description, quote and response text.
5. From the caller run `set_variable = { global.<prefix>_super_event_id = <ID> }` and `<prefix>_show_super_event = yes`.

Audio stays optional until its source and usage rights are checked. Updating from an older package changes several files together. Check files you had edited, as the guide describes.

## Files

| Path | Content |
|---|---|
| `interface/<prefix>_super_events.gui`, `.gfx` | window and sprites |
| `common/scripted_guis/<prefix>_super_events.txt` | open and close behaviour |
| `common/scripted_effects/<prefix>_super_events.txt` | `<prefix>_show_super_event` |
| `common/scripted_localisation/<prefix>_super_events.txt` | five `defined_text` blocks keyed by the ID |
| `localisation/english/<prefix>_super_events_l_english.yml` | title, description, quote, response |
| `gfx/super_events/` | background, preview, example image, Photoshop templates |

Each branch of a `defined_text` block tests `check_variable = { global.<prefix>_super_event_id = <ID> }`. Older packages passed the ID as the value of the visibility flag, so update every caller and all five blocks together. One old part beside a new one shows the default texts.

![A new ID gets a sprite, localisation branches and text, then a caller sets the ID and opens the window](/img/wiki/tools/flow-super-events.png "Registering one Super Event and showing it.")
