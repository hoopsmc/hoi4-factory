# Entry fields

All fields are optional and sit in the entry's JSON object. Types: `picture` = site path `/img/wiki/<mod>/<kind>/<name>.(png|jpg|webp)`, name of `[A-Za-z0-9_-]`, file under `deploy/site/src/img/...`. `ref` = slug of an entry in the same mod. `refs` = array of `ref`.

## Every entry

| Field | Type | Example |
| --- | --- | --- |
| `image` | picture, needs `alt` | `"/img/wiki/zin/realms/realm-aenor.jpg"` |
| `alt` | text | `"Parim above the Great Lake"` |
| `caption` | text | `"Parim, capital of Aenor"` |
| `icon` | picture, square, for index, lists and search | `"/img/wiki/zin/spells/strike-fireball-icon.png"` |
| `art` | picture, wide scene of 1200 px or more, for portals and tiles | `"/img/wiki/zin/scenes/siege.jpg"` |
| `gallery` | array of `{"image": picture, "alt": text, "caption": text}` | |
| `facts` | object, key to text, wiki slug or array of either | `{"capital": "Parim", "ruler": "hero-golden-king"}` |
| `media` | object, below | |

`image` is large WebP. A small one beside it, same name ending `-s.webp`, is used in lists and tiles.

## `facts`

Labelled keys: `kind`, `realm`, `ruler`, `capital`, `people`, `school`, `when`, `lair`, `year`, `overlord`. Any other key is shown as a row under its own name. Missing keys show nothing. Facts already in an article's first table are read from the body.

## `media`

| Key | Type |
| --- | --- |
| `flag` | picture |
| `portrait` | `{"image": picture, "alt": text, "caption": text}` |
| `figure` | picture |
| `abilities` | array of `{"name": text, "image": picture}` |
| `counter` | picture |
| `locator` | `/img/wiki/zin/locator/<slug>.svg` |

## Per mod (atlas)

| File | Type | Content |
| --- | --- | --- |
| `deploy/site/wiki/atlas.json` | `{"zin": {"url": text, "image": picture, "alt": text}}` | the world map: its page and a wide preview of 1600 px or more |
