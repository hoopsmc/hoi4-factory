---
title: "The HOI4 Factory wiki: a static reference for mods and modding tools"
short: "A wiki for Hearts of Iron IV mods and tools whose pages are JSON and Markdown in Git, built into HTML with checked links, backlinks, search, an index for agents and an export."
date: 2026-12-31
updated: 2026-12-31
kind: article
topic: Wiki
order: 14
cover: cover.jpg
coverAlt: "A tool article of the wiki with its breadcrumb, collection search, topic filter and contents list"
---

The [HOI4 Factory wiki](https://hoi4factory.app/wiki) is a static reference site for Hearts of Iron IV mods and for the tools used to build them. Its source is a folder of JSON and Markdown files. A Node program validates every entry, resolves every link between pages and writes plain HTML, one JSON index for each collection and a fingerprint of the edition. There is no database, content management system or server code. A browser needs JavaScript only for search and for playing GIFs.

The library holds collections. Each collection is one mod or the [tool suite](https://hoi4factory.app/wiki/tools). In the public source at commit 920a884 of 31 December 2026 the three collections hold 1,305 entries. All of them go through the same generator, share one search function and can link to each other, so a tool command and an example of it can point at each other across collections.

A mod's facts are spread over script, localisation and release notes, and a wiki edited by hand drifts and collects dead links. Here a page change is a commit that the build validates: an entry with a missing field or a link to nothing stops it. The parts are the entry format, prose with anchors and media, the link graph, the written pages, search, the index that agents and bots read, fingerprinted editions with export, and tests.

The checks cover links and fields, so a page that passes them can still describe a rule that has since been removed. The build does not know which events or units of a mod still lack a page, and search matches substrings without correcting spelling or finding synonyms.

::overview name="wiki" alt="Author files pass through loading, validation and a link pass, then become HTML pages, JSON indexes and an export" caption="The route from an entry file to a reader, a script and another host."

## The parts

::drawing name="parts" part="Modules" alt="The generator modules and what each one reads and writes" caption="The modules in deploy/site/wiki of the site repository."

The generator lives in `deploy/site/wiki` of the public [site repository](https://github.com/hoopsmc/hoi4-factory/tree/main/deploy/site/wiki). Its work is split by responsibility.

| File | Responsibility |
|---|---|
| `entries/<collection>/` | The authored text: arrays of entries in JSON, optional Markdown bodies |
| `content.mjs` | Collection definitions, field validation, prose rendering, media handling, the link graph |
| `wiki.mjs` | Page templates for the library, a collection home, a topic and an article, plus the JSON indexes |
| `search.mjs` | Text folding, index preparation and ranking. Browser and command line clients import the same file |
| `wiki.js` | The browser side: lazy index loading, the result list, the query in the address |
| `edition.mjs` | The portable bundle of a collection and its SHA-256 fingerprint |
| `export.mjs` | Writes a collection with its referenced media into a new folder |

The wiki is one stage of the website build. `build.mjs` renders the blog first and calls `buildWiki` afterwards, because a wiki page may link to a heading inside a blog article and the generator checks that the heading exists in the built file. Prose goes through the Markdown renderer of the blog, so both sections of the site share one text format. The output is a directory of files that any static host can serve. The site uses Cloudflare Workers static assets.

## An entry and its fields

::drawing name="entry" part="Entry format" alt="An entry record with required identity fields, lookup fields, relation fields and media fields" caption="The fields an entry may carry. Anything else stops the build."

Each JSON file holds an array of entries. This is a complete page.

```json entries/tools/example.json
[
  {
    "slug": "harbour",
    "title": "The harbour",
    "category": "Places",
    "subtopic": "Crossings",
    "summary": "The ferry runs until the first frost.",
    "body": "## Crossing in winter\n\nWait for the ice to thicken.",
    "aliases": ["The old ferry"],
    "titles": {"de": "Der Hafen"},
    "updated": "2026-12-30"
  }
]
```

`slug`, `title`, `category`, `summary` and `body` are required. The body may be left out of the JSON, in which case the generator reads `<slug>.md` from the same folder. Short reference entries stay in one file with their siblings, and long articles get a Markdown file that an editor can work in comfortably.

The **slug** is the permanent identity of a page. It consists of lowercase Latin letters and digits joined by single hyphens, and `index` and `topics` are reserved because the generator uses those names for its own files. The address is `/wiki/<collection>/<slug>`. A title can change at any time. The old name moves into `aliases`, which search treats as a name of the page.

`category` creates a topic page. Its address is derived from the text: Unicode normalisation, removal of combining marks, lowercase, and a hyphen for every run of other characters. Two spellings that reduce to the same key are rejected as an ambiguous topic. `subtopic` groups entries inside a topic by task, period or subject. `titles` holds localised names under language codes. `status` marks an exception, for example a mechanic that is planned.

The validator accepts a closed set of fields. A misspelled `alias` fails the build with the field name and the slug, where a tolerant reader would drop it without a trace. `updated` must be a real calendar date: the string is parsed and printed again, and a result that differs, as it does for 30 February, is an error. An `image` needs an `alt` text, an `alt` text needs an image, and a `caption` needs both.

## Prose, anchors and media

::drawing name="prose" part="Rendering" alt="Markdown is rendered into HTML, headings become anchors, figures become images or video, and every link is classified" caption="What happens to one body during the build."

The body supports `##` and `###` headings, paragraphs, lists, emphasis, quotes and links. The blog's block directives and template braces are refused, so an entry stays plain Markdown that another tool can read.

Every heading becomes an anchor. Anchors must be unique on their page and must not collide with the ids `main`, `search` and `results`, which the page layout already uses. A heading may not contain a link. When a heading is renamed, a trailing `{#old-id}` keeps its previous address, so a link saved outside the wiki still lands on the right section.

A figure stands on its own line as `![alt text](/img/wiki/... "caption")`. The media type decides the markup:

- A still picture becomes a lazily loaded image with its width and height read from the file header, so the page does not shift while it loads. The accepted formats are JPEG, PNG, WebP and GIF, and the headers are parsed directly, without an image library.
- A GIF is shown as its first frame, a `.jpg` with the same base name, with a Play button. The animation loads when the reader presses it.
- An MP4 becomes a muted video element with controls, the same kind of poster and `preload="none"`.
- A picture narrower than 550 pixels is set as a small figure instead of being stretched across the column.

Each figure also gets a link to the full file. A media path that does not exist, or that lies outside `/img/` and `/blog/`, stops the build.

While rendering, the generator collects **terms** for search: capitalised names and name phrases such as a unit, a place or a command title, taken from the visible prose of each section. Figures, code blocks and addresses are stripped first. The terms let a reader find the section that mentions a name even when no title or heading contains it.

## The link graph

::drawing name="graph" part="Links and backlinks" alt="A first pass loads all entries, a second pass resolves links, adds backlinks and chooses related entries" caption="Why the generator loads everything before it renders anything."

Loading runs in two passes. The first reads every collection, renders each body and records its outgoing links with the heading under which each one appears. The second looks up every target in a map of all addresses. A link to a missing page or a missing section fails the build with both addresses. Because the whole library is in memory, a link from one mod to a tool page is checked like any other.

Links come from three places. Prose links are written in the text. `related` lists neighbouring slugs in the same collection. `connections` adds a type to a relationship, read from this page to the target:

```json
"connections": {"supply-depot": "requires", "winter-siege": "prevents"}
```

The nine types are `requires`, `starts`, `follows`, `affects`, `prevents`, `unlocks`, `explains`, `mentions` and `related`. The type is printed beside the target in the related list and published in the index, so a program can tell a prerequisite from a mention.

Allowed external targets are narrow: an existing blog article or heading, the documentation site at `docs.hoi4factory.app`, and repositories under `github.com/hoopsmc`. The address is parsed before the check, so a path that climbs out with `..` is rejected even though its text starts with an allowed prefix.

The second pass then builds the reverse edges. Every target learns which pages refer to it. An article shows two lists. **Related entries** holds the targets its author declared, plus every target in another collection, and falls back to the first four links when both are empty. **Links here** holds the remaining incoming references, other collections first, five visible and the rest folded. A link from prose points back at its section, a declared relation at the top of the page. Nobody maintains these lists by hand: removing a link from one page removes the backlink from the other in the next build.

## Pages the build writes

::drawing name="pages" part="Page types" alt="Library, collection home, topic directory and article with the paths between them" caption="Four page types and the ways a reader moves between them."

The generator writes four kinds of page.

The **library** at `/wiki` shows one card for each collection with its entry and topic counts and a list of recent updates. The list picks five dated entries and, when a whole batch changed on one day, mixes collections and topics so that one import does not fill it.

A **collection home** carries the edition label, one featured article, selected reading paths, a tutorial hub where the collection has a tutorial topic, all topics with counts and recent updates. The edition label says which rules the pages describe, either a dated state or a source revision with a link to that revision on GitHub.

A **topic page** features one entry, offers suggested reading, groups entries by subtopic in folding sections and lists all of them by name. Where at least half of a topic's entries have a picture and it has more than three, the names form a grid of pictures. In other topics a list above 24 entries is split by first letter with a jump bar, and up to 24 each row shows the summary. Titles sort with numeric collation, so item 2 precedes item 10.

An **article** has the title, the summary, the edition, the date of its last update as "Updated" unless the edition label ends with the same date, a reading time computed at 220 words a minute, an "On this page" list built from its headings, the body, the topic link and the two reference lists.

Every page has a canonical address, Open Graph and Twitter card data with a picture, and JSON-LD. Every page below the library has that picture from its own collection or entry and a breadcrumb trail. Tool articles are typed `TechArticle`, mod articles `Article`, and the directory pages `CollectionPage`. All text is in the HTML the server sends, so reading needs no script.

## Search

::drawing name="search" part="Search and ranking" alt="A query is folded, filtered by all words, ranked by where the phrase matches and linked to a section" caption="The ranking in search.mjs, from an exact title down to a loose word match."

Search runs in the browser over static JSON. The form stays hidden until the script runs. The index loads with the first query or filter, also one that arrives in the address, and not otherwise. A search inside a collection fetches that collection's index. A search from the library fetches the list of collections and then each index in parallel.

Both sides of a comparison are **folded** the same way: NFKD normalisation, combining marks removed, lowercase, apostrophes dropped, everything that is not a letter or digit turned into a space. A query without accents therefore finds a name written with them.

An entry is a candidate only when every word of the query occurs somewhere in its names, headings, summary, topic or collected terms. Candidates are then ranked by the best place the whole phrase matches.

| Rank | Match |
|---|---|
| 9 | The title equals the phrase |
| 8 | The title equals "the" plus the phrase |
| 7 | A localised title, alias or slug equals it |
| 6 | A heading equals it |
| 5 | A collected term equals it |
| 4 | A name starts with it |
| 3 | A name contains it |
| 2 | A heading or term contains it |
| 1 | All words occur, the phrase does not |

Below rank 8 the result links to a section when one matches, not only to the page, and shows the section title after the page title. Equal ranks keep the order of the index. Inside one collection that order is alphabetical by title. A search from the library joins the collection indexes one after another, so it is alphabetical only within each collection.

People also type questions. When a query begins with a question word and nothing reaches rank 4, the function removes stop words such as "how", "the" and "does" and searches again with what is left. This is a word list and two passes, with no language model and no stemming.

The result list shows 30 rows and a "Show more" button that moves focus to the first new row. The query and filter are written into the address with `history.replaceState`, so a search can be shared or survive a reload without filling the back history with keystrokes. A sequence number discards the answer to an old query that finishes loading after a newer one.

## The index for agents and bots

::drawing name="index" part="Machine access" alt="A client reads the collection list, then one index, matches a name, fetches a page and cites a section" caption="How a program answers a question from the published wiki without a browser."

The same build publishes a machine readable view. `/wiki/index.json` lists the collections, each with its key, name, summary, canonical address, edition label, source revision where there is one, the path of its index, its entry count and its digest. Each collection index has one row for each entry:

| Field group | Fields |
|---|---|
| Identity | `mod`, `slug`, `url`, `canonical`, `build` |
| Names | `title`, `titles`, `aliases`, `summary` |
| Placement | `category`, `topic`, `subtopic`, `status`, `updated` |
| Lookup | `headings` with their ids and terms, page `terms` |
| Graph | `links`, `references`, `connections` |

Bodies are left out. An agent resolves a name against the index, opens only the page it needs and cites `canonical` plus `#` and the heading id. It can import `search.mjs` and call `prepare(rows)` and `search(prepared, query)`, which gives it the ranking a person sees in the search of that collection.

Rules for a client: check the edition before quoting a number. Ask the person when two entries match a name equally well. Never read a cause into a link: `related` states that two pages belong together and nothing more.

## Editions, fingerprints and export

::drawing name="edition" part="Edition digest and export" alt="Entries and media are hashed into a digest, the export recomputes it from source and build before writing" caption="The check that stops an export from mixing two editions."

The wiki is meant to move with its mod. `edition.mjs` reduces a collection to a **bundle**: the collection data, every entry with its authored fields and the sorted set of media it refers to. The digest is a SHA-256 hash over that bundle as JSON, followed by the hash of each media file in order. Changing one word of a body or one byte of a picture changes it.

```sh Build, test and export
node deploy/site/build.mjs
node --test deploy/site/site.node-test.mjs
node deploy/site/wiki/export.mjs tools ./toolkit-export
```

The export computes the digest twice, once from the source tree and once from the built output, and compares both with the digest in the built index. If the source or a picture changed after the last build, it stops and asks for a rebuild. It then creates the target folder, which must not exist yet, and writes `mod.json` with the edition data and media list, `entries/<collection>/articles.json` with every body inlined, and each referenced file under its site path. Another host needs those paths kept together or mapped.

A digest proves that two copies hold the same text and pictures. It says nothing about whether the text is true of the mod.

## Tests

::drawing name="tests" part="Checks" alt="A full offline build is checked for reachability, anchors, canonical addresses and rejected bad input" caption="What the site test asserts about the wiki."

The tests need Node 22 or newer. The site test builds the whole site offline into a temporary directory and reads the result like a crawler. Every wiki address has to be reachable from a link, every wiki link has to lead to a page, every heading in an index has to exist as an id in its page, canonical and JSON-LD addresses have to agree, no unfilled template marker may remain and index rows must not contain bodies. It also runs real search phrases and asserts which entry comes first and that a section is offered.

A second test writes a tiny library to a temporary folder and breaks it on purpose: a duplicate address, a missing related entry, a missing anchor, an image without alt text, a link that escapes the allowed origin and a link to an unknown blog article. Each has to stop the loader. It also changes a media file and a body and asserts that the digest moves.

## Keeping pages true

::drawing name="upkeep" part="Maintenance" alt="A changed entry passes through the build, which fails on broken links and bad fields, recomputes backlinks and indexes and changes the digest" caption="What the build does when an entry changes."

Every page, list and index is regenerated from the entries on each build, so a change is made in one place. Backlinks, topic pages, counts, the search index and the export follow from it, and none of those views is written by hand.

A removed or renamed page breaks the links that point at it, and the build stops with both addresses until they are repaired. The same holds for a renamed heading without its `{#old-id}`. An old name listed in `aliases` keeps finding the page in search.

The `updated` date of an entry is shown on the article as "Updated", hidden when the edition label ends with the same date, and it orders the lists of recent updates. The edition label of a collection names the release or revision the pages describe. A changed body or picture changes the digest, so two copies of different age can be told apart.

The build checks structure. It cannot know that a cost went from 50 to 75.

## Limits

The link check covers structure, not facts. A page with every link intact can describe a rule that was removed.

Coverage is not measured by the build. It has no list of what a mod contains and cannot tell which events, units or commands have no page.

Search is substring matching with a fixed ranking. It does not correct spelling, stem words or find synonyms that no author wrote down as an alias. Term extraction relies on capital letters and on English function words, so it serves English prose.

The whole index of a collection is downloaded on the first search. That suits hundreds of entries. It grows linearly with the library, as does the build, which keeps every entry in memory and writes every page each time.

Connection types are shown from the page that declares them. A backlink appears on the target without an inverse label such as "required by".

Collections and their reading paths are declared in `content.mjs` and `wiki.mjs`, so adding a mod means editing code as well as writing entries.
