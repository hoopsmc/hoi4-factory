[Agentic HOI4 Modding kit](/wiki/tools/modding-kit) · package-2026-12-30 · [Sources and revisions](https://github.com/hoopsmc/agentic-hoi4-modding/blob/package-2026-12-30/hoi4_wiki/SOURCES.json)

The `hoi4_wiki/` folder holds 64 pages on engine syntax, such as effects, triggers, scopes, events, focus trees, maps and interfaces. The agent reads them from the project, so no browser is needed.

## Use

Ask the agent about a rule, for example how a scripted trigger behaves, or search the folder yourself. [Agent Tools](/wiki/tools/agent-tools) can also search local references and the documentation of the installed game with `hoi4.reference_search` and `hoi4.reference_read`.

## Sources and licence

Most pages are adapted from the Hearts of Iron IV Wiki under CC BY-SA 3.0, with navigation removed and the kit own notes added. `SOURCES.json` lists the source page, revision and capture date of each. Kit pages use the same licence, and images in `media/` keep their own terms.

`SOURCES.json` has `license`, `notice` and a `pages` list, each entry with `file`, `title`, `source`, `wiki_page`, `url`, `revision`, `revision_url` and `captured`. The pages include `effects.md`, `triggers.md`, `scopes.md`, `modifiers.md`, `defines.md`, `on_actions.md`, `scripted_gui_modding.md`, `map_modding.md`, `entity_modding.md`, `localisation.md` and `troubleshooting.md`.

## Limits

A page describes the game at its capture date. Compare a doubtful rule with the game files of the build you target. This reference covers the game engine. A guide for your own mod is what [hoi4-mod-wiki](/wiki/tools/modding-kit-skills#hoi4-mod-wiki) writes.
