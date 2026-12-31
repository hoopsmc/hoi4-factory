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
| `info` | object, the fields below | `{"flag": "/img/wiki/zin/flags/aenor.png"}` |

## `info` by category (category = the entry's `category`)

| Category | Field | Type | Example |
| --- | --- | --- | --- |
| Realms | `flag` | picture | `"/img/wiki/zin/flags/realm-aenor.png"` |
| Realms | `ruler` | text | `"King Edranel the Golden"` |
| Realms | `ruler_image` | picture | `"/img/wiki/zin/rulers/realm-aenor.png"` |
| Realms | `capital` | text | `"Parim"` |
| Realms | `locator` | picture (atlas) | `"/img/wiki/zin/locator/realm-aenor.png"` |
| Realms | `overlord` | ref | `"realm-aenor"` |
| Realms | `heroes` | refs | `["hero-golden-king"]` |
| Heroes | `realm` | ref | `"realm-aenor"` |
| Heroes | `figure` | picture, the figure on the field | `"/img/wiki/zin/figures/hero-golden-king.png"` |
| Heroes | `powers` | array of `{"name": text, "image": picture}` | `[{"name": "Rally", "image": "/img/wiki/zin/powers/rally.png"}]` |
| Units | `counter` | picture | `"/img/wiki/zin/units/zin_men_archers-counter.png"` |
| Units | `model` | picture, the figure on the map | `"/img/wiki/zin/units/zin_men_archers-model.png"` |
| Spells | `school` | ref | `"school-fire-and-blood"` |
| Towers | `ranks` | array of `{"name": text, "image": picture}` | |
| Encounters | `lair` | text | `"Roka's Hall"` |
| Places, History, Legends, Mythology, Peoples and origins | `locator` | picture (atlas) | `"/img/wiki/zin/locator/lore-parim.png"` |
| Places, History, Legends | `when` | text | `"4A 96"` |
| Events (Chaos Redux) | `year` | text | `"1936"` |
| Events (Chaos Redux) | `kind` | text | `"War"` |
| any | `facts` | array of `[label text, value text]` | `[["Seat", "Parim"]]` |

Facts already in an article's first table (people, population, unit values, hero health) are read from the body and are not repeated in `info`.

## Per mod (atlas)

| File | Type | Content |
| --- | --- | --- |
| `deploy/site/wiki/atlas.json` | `{"zin": {"url": text, "image": picture, "alt": text}}` | the world map: its page and a wide preview of 1600 px or more |
