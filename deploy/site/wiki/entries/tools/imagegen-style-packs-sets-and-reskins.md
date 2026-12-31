[HOI4 Imagegen](/wiki/tools/imagegen) · v1.1.0 · [Style packs](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.1.0/docs/reference.md#style-packs)

A plan picks style references from your own pinned styles and assets first, then the kit shelf, then vanilla art.

## Derive a pack from a mod

```sh
hoi4-imagegen --project-root path/to/your-mod pack derive tfr --from-mod "path/to/The Fire Rises"
```

It finds the mod canvas, drops copies of vanilla, picks 8 references per family and writes contact sheets. Look at them and swap bad picks by running the command again with the change.

```sh
hoi4-imagegen --project-root path/to/your-mod pack derive tfr --from-mod "path/to/The Fire Rises" --replace --swap focus:3=a2
```

`--drop leader_portrait:4` removes one instead. Then run `hoi4-imagegen pack validate tfr` and name the pack with `"style_pack": "tfr"`. References from another mod stay in your working folder, and that mod terms decide what you may publish.

## A whole focus tree

`hoi4.image_set` takes a `focus_tree` file and makes one asset per distinct sprite in one shared style, with briefs from the focus names. It plans first and generates only when asked, and generating needs `made_by`.

## Batch review

Give every call of a round the same `batch` name. The tool keeps `.hoi4-imagegen/batches/<name>.json`, a review page writes picks, and `hoi4-imagegen batch <name> --apply-picks --made-by "your name"` applies them. The name is needed when a pick asks for a new candidate. A pick approves nothing, so run the review for the picked file. `hoi4.image_regenerate` makes a candidate again with a stated reason and `made_by`.

## Window reskin

`hoi4.image_reskin` makes the game window skin as one set: tiles, tooltips, buttons, tabs and scrollbars at vanilla size and frames, installed over vanilla textures, with a check of the set.

## Files of a pack and a batch

| File | Written by | Content |
|---|---|---|
| `packs/<name>/pack.toml` | `pack derive`, `pack import` or you | canvas, form lines, processing switches, references |
| `packs/<name>/<family>/<name>_<family>_ref_<n>.png` | derive or import | pinned references with source path and SHA-256 |
| `packs/<name>/derive.json` | `pack derive` | rules, counts, picks, alternates, reasons for skips |
| `batches/<batch>.json` | every step of an asset in the batch | rebuilt from the ledger, safe to delete |
| `batches/<batch>.picks.json` | review page | `pick` needs `candidate_id`, `regenerate` needs a `reason` of 3 to 1000 characters |

All paths are under `.hoi4-imagegen/`. A pick file with one stale entry is refused as a whole with `stale_pick`. An applied file is renamed to `<batch>.picks.applied-<timestamp>.json`. A batch name is letters, digits, `_`, `-` and `.`, at most 64 characters.

`hoi4.image_set` plans only icons the game cannot show yet (undefined sprite or missing texture) unless `only_missing: false`, and generates each under `<idempotency_key>-<asset>`, so a rerun repeats nothing that finished.

![A pack is derived from a mod, used by a batch, and picks are applied only when every entry is current](/img/wiki/tools/flow-imagegen-packs.png "From pack derive to an applied picks file.")

## Limits

The first derive run can take ten minutes or more because it reads the game art and the mod art. A measurement cannot see what a picture shows, so someone must look at the sheets.
