[HOI4 Imagegen](/wiki/tools/imagegen) · v1.0.3 · [Style packs](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/docs/reference.md#style-packs)

A plan picks style references from your own pinned styles and assets first, then the kit shelf, then vanilla art.

## Derive a pack from a mod

```sh
hoi4-imagegen --project-root path/to/your-mod pack derive tfr --from-mod "path/to/The Fire Rises"
```

It finds the mod canvas, drops copies of vanilla, picks 8 references per family and writes contact sheets. Look at them and swap bad picks with `--replace --swap focus:3=a2` or `--drop leader_portrait:4`. Then run `hoi4-imagegen pack validate tfr` and name the pack with `"style_pack": "tfr"`. References from another mod stay in your working folder, and that mod terms decide what you may publish.

## A whole focus tree

`hoi4.image_set` takes a `focus_tree` file and makes one asset per distinct sprite in one shared style, with briefs from the focus names. It plans first and generates only when asked.

## Batch review

Give every call of a round the same `batch` name. The tool keeps `.hoi4-imagegen/batches/<name>.json`, a review page writes picks, and `hoi4-imagegen batch <name> --apply-picks` applies them. A pick approves nothing, so run the review for the picked file. `hoi4.image_regenerate` makes a candidate again with a stated reason.

## Window reskin

`hoi4.image_reskin` makes the game window skin as one set: tiles, tooltips, buttons, tabs and scrollbars at vanilla size and frames, installed over vanilla textures, with a check of the set.

## Limits

The first derive run can take ten minutes or more because it reads the game art and the mod art. A measurement cannot see what a picture shows, so someone must look at the sheets.
