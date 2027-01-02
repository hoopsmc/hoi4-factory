# HOI4 Factory Wiki

The [tool collection](https://hoi4factory.app/wiki/tools) follows a mod change from setup to a check in the game. It shares a search index format with the two campaigns. A command and its example can link to each other even when the pages belong to different collections.

A Workshop description can link straight to [ZIN](https://hoi4factory.app/wiki/zin) or [Chaos Redux](https://hoi4factory.app/wiki/chaos-redux). Keep that address and each subject’s slug when the name changes. The edition on the page tells readers which rules apply. A source revision alone does not establish a Workshop release.

## Correct one page

At the start of a feature, find the controlling source and the last verified edition. Record the source revision, subject keys, affected pages and media in the feature task. A rule change can also invalidate the answer in a tutorial, a caption or a translation. Follow incoming and outgoing links. Compare the text with the changed files and the result in the supported build. Give a second reader the source and page to check for accuracy and disclosure. Have a separate reader try the route from the collection home and review the illustrations on a phone. Keep incomplete coverage visible in the task.

Find its slug in `entries/<mod>/*.json`. Change the text, review the related pages in both directions and set `updated` to the review date. Keep the old name in `aliases`. For a cost change, check the worked example, failure case, prerequisites, caption and other pages that quote the cost. For a retired rule, explain which version it applied to and link to its replacement. Preserve old URLs.

Each file contains an array. A minimal new page looks like this.

```json
[
  {
    "slug": "harbour",
    "title": "The harbour",
    "category": "Places",
    "subtopic": "Crossings",
    "summary": "The ferry runs until the first frost.",
    "body": "## Crossing in winter\n\nWait for the ice to thicken before moving a second unit across.",
    "aliases": ["The old ferry"],
    "titles": {"de": "Der Hafen"},
    "updated": "2026-12-30"
  }
]
```

- A slug consists of lowercase Latin letters and digits separated by single hyphens. Reserve `index` and `topics`. Use an existing category spelling. A `subtopic` groups entries by player task, period or subject within it. Use `status` for exceptions such as a planned mechanic. Omit unused fields.
- Write the `body` as Markdown or omit it and write `<slug>.md` beside the JSON. The title appears once, above the body. Use unique `##` and `###` headings, paragraphs, lists, emphasis and quotes. Keep linked headings stable. When a heading is renamed, end it with `{#old-id}` so its address stays. Link directly in the text, for example `[the pass](/wiki/zin/lore-great-wall)`. Copy exact anchor IDs from the index.
- `related` lists other slugs in the same mod. For a specific relationship, use `"connections": {"other-slug": "requires"}`. Read it from this page to the target. Other types are `starts`, `follows`, `affects`, `prevents`, `unlocks`, `explains`, `mentions` and `related`. Readers also see links back to the referring page. Include only public relationships.
- Add a picture with `image`, `alt` and `caption`. Put new files under `src/img/wiki/<mod>/` and refer to them by site path, for example `/img/wiki/chaos-redux/cover.png`. Reuse shared pictures by URL. To illustrate a paragraph, place `![Alt text](/img/wiki/chaos-redux/settings_tour.mp4 "Choose Trigger Events to find a specific event.")` on a separate line. A GIF or MP4 needs a still with the same base name and `.jpg`. Show what a control changes and say when a picture is a staged example.
- Put `{icon:/img/wiki/<mod>/icons/name.webp}` in front of a name in the first cell of a table, or in front of a paragraph, to show the small picture the game uses for that thing. Use only icons from the released mod.
- A drawing of a mechanism is a program in `drawings/` using `blog/draw/kit.py` (see `drawings/_flow.py`). Run `python deploy/site/blog/draw/draw.py deploy/site/wiki`, save each SVG at its own size as `src/img/wiki/tools/flow-<name>.png` and commit the program and the PNG only.
- Keep source notes and unpublished material outside this tree. Check every title, alias, filename, image, heading and connection for spoilers and permission to publish. Never import an entire project or a source inventory as content.

## Document a tool

Use `entries/tools`. Begin with a real task and the applicable release. Link the product to its architecture, installation instructions and individual operations. Show the exact operation name, arguments, side effects, result, failure and recovery. Add older command names as aliases. Describe the data crossing each process boundary in the text as well as in a diagram.

Link the example where the reader needs it. For example, `[the attack](/wiki/chaos-redux/random-war#orders-have-already-gone-out)` also creates a link back to the section that mentions the attack. Cite a published `/blog/<slug>`, the relevant page under `https://docs.hoi4factory.app/` or a public source revision under `https://github.com/hoopsmc/`. The build checks local targets and the permitted external origins. Check external pages and release versions directly during review.

When a tool changes, compare its released command inventory with the documented commands. Check affected guides, examples, diagrams, aliases and links from other collections. Export the toolkit with `node deploy/site/wiki/export.mjs tools ./toolkit-export`. Include linked collections when moving a whole site.

## Write a player guide

Start with a decision the player faces. Explain where to find it, what it costs, how much time is available and why the outcome matters. Show how to recognise success, failure and recovery. Trace each event to its prerequisites, alternatives, interactions and sequels. Keep in-world beliefs distinct from established history and possible campaign outcomes.

Give each tutorial lesson an address. Link the objective to the relevant rule and show the actual controls, checkpoint and expected result. Include the ways to retry, skip, exit and resume that the edition supports. Check the path in play. A screenshot from a staged example needs a caption that says so.

## Starting a mod

Add a permanent key, display name, edition, public cover, recommended entry and reader questions to `mods` in `content.mjs`. Supply reviewed entries, including a way into each subject and answers to the questions. Set up suggested reading in `routes` in `wiki.mjs`. Adapt the expected library keys in the site test. At each change to the mod, review the affected rules, lore, names, media and incoming links against the applicable release. Check distinct subjects against the mod’s own inventory and keep a record of what still needs an article. A link check cannot confirm facts or coverage.

## Check and export

From the repository root with Node 22 or newer, set `SITE_OFFLINE=1` for a local preview. The normal build also reads tool releases.

```sh
node deploy/site/build.mjs
node --test deploy/site/site.node-test.mjs
node deploy/site/wiki/export.mjs zin ./zin-wiki-export
```

Serve `deploy/site/dist` with clean URLs mapping `/wiki/zin` to `/wiki/zin.html`. Check navigation, filters, a name in another language, an absent name, reload, back, keyboard and phone at 390 px. Review the text and artwork independently before publishing. Check the same URLs on the released site.

The export takes a new destination directory. It writes the mod description and public media list, editable entries with Markdown included, and only the referenced assets in their site-relative locations. Move those paths together or map them to the new host. Retain the applicable rights for each asset. The [Workers static asset limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets) apply to the complete deployment, including the browser edition. Count files after combining the two.

## Link contract for readers and bots

1. Read `/wiki/index.json`. Match `key`, then check `build` and the optional public `revision` and `source`. Follow `index`, for example `/wiki/chaos-redux/index.json`. The collection key for the tool suite is `tools`. Source links outside the wiki appear under `references`.
2. Each row has a host-independent `mod` and `slug`, a site-relative `url` and an absolute `canonical`. Use `title`, optional localized `titles`, `aliases`, `category`, `summary` and `headings` to match a question. A page or heading can include `terms` extracted from its published prose. Exact titles rank first. The site uses `prepare(rows)` and `search(prepared, query)` from `search.mjs`.
3. Link a matching section with `canonical + "#" + heading.id`. Follow `links` for all references, and `connections` for explicitly named relationships. Reverse the links to find incoming references. Use the actual page for the explanation and do not infer an outcome from an untyped link.
4. Refresh both indexes after an update. The collection `digest` changes when the exported text, edition or referenced media change. Export compares the source and build with that digest before writing. It checks consistency only. Confirm the facts against the actual mod or tool release separately.
