---
title: "ChaosX, a Discord bot that answers from a mod's own repositories"
short: "A Discord bot for one mod's community: it answers questions about the mod, modding and the tools from a local index, draws focus trees and interfaces and turns bug reports into GitHub issues."
date: 2026-12-31
updated: 2026-12-31
kind: article
topic: ChaosX
order: 12
cover: cover.jpg
coverAlt: "The blocks of one prompt: boundary, members, talk, server, excerpts, web results and question, joined and sent to the model provider"
---

[ChaosX](https://github.com/hoopsmc/chaosx-discord-bot) is a Discord bot for one mod's community server. It answers questions about the mod, about Hearts of Iron IV modding and about the [HOI4 Factory](https://hoi4factory.app/wiki/tools/chaosx) tools, draws pictures of a mod's focus trees and interfaces, and turns bug reports into GitHub issues. It is a Python program built on `discord.py`, keeps its state in SQLite and runs under its own bot account in a single server.

Retrieval decides which facts the model sees. Code decides whether the bot speaks at all, when a project link may appear and what may be posted. The model writes sentences. On the normal answer path it is given no tools, and its text passes checks before it is posted.

A community asks the same questions again and again, and a general chat model invents features of a mod it has never read. The bot therefore has an index built from Git checkouts and documentation, retrieval with a knowledge of what the tools can do, a prompt builder, gates that decide when to speak, checks on the answer, a renderer for pictures from the real files, a web version of the assistant, the path from a report to an issue and back, and owner controls over memory and data.

Retrieval matches words, not meaning, so a question in unusual words can miss the right page, and the check on answers covers file names, not every number or rule. It is built for one server and one process, with word lists tuned to English.

::overview name="chaosx" alt="Repositories and docs feed a SQLite index, gates decide whether to answer, retrieval builds a prompt, a model without tools writes text and code checks it before it is posted" caption="The route of one question. The model is one step in it."

## The parts

::drawing name="parts" part="Modules" alt="Discord surfaces, gates, knowledge, model client, renderer, storage and background workers" caption="The main modules and what crosses between them."

| Part | Modules | Role |
|---|---|---|
| Surfaces | `bot.py`, `help_center.py`, `auto_scan.py`, `assistant.py` | Slash commands, mentions, replies, the help channel, the web chat |
| Gates | `chat_gate.py`, `rate_limit.py`, `banter_budget.py`, `auto_scan.py` | Whether a message gets an answer |
| Knowledge | `indexer.py`, `knowledge.py`, `capability_catalog.py`, `public_docs.py`, `tooling_sync.py` | The index and what is read from it |
| Model | `hermes_bridge.py`, `ask_api.py`, `models.py` | Prompts and provider calls |
| Checks | `grounding.py`, `denial_guard.py`, `link_policy.py`, `output_guard.py` | What happens to the text afterwards |
| Pictures | `focus_trees.py`, `event_visuals.py`, `visual_cache.py` | Renders through HOI4 Agent Tools |
| State | `storage.py`, `db.py`, `conversation_memory.py`, `member_memory.py` | SQLite tables |
| Follow-up | `issue_drafts.py`, `issue_duplicates.py`, `feedback_loop.py`, `tool_faults.py` | Reports, corrections and their answers |

## The knowledge index

::drawing name="index" part="Indexing" alt="Mod repository, notes, tool repositories and public documentation are read, split, cleaned and written into an FTS5 table with catalog tables beside it" caption="What is indexed and how it is stored."

The bot does not send repositories to a model. It builds a local index and pulls a few excerpts from it for each question.

The sources are the mod's repository, design notes cleared for answers, checkouts of the tool repositories and a copy of the public documentation. Each file becomes a row in `source_docs` with its path, a **source class** that says what kind of text it is, the commit it came from, a modification time, a content hash and the text. A virtual table built with SQLite's **FTS5** extension indexes path, class and text, and three triggers keep it in step with inserts, updates and deletes.

Code files of the tool repositories are split into pieces of about 1,400 characters, preferably at function boundaries, so a match points at a part and not at a whole file. Files above 750,000 bytes are skipped, as are Git folders and virtual environments. In the design notes, archive and scratch folders are skipped too. Before the text is stored, two patterns are redacted: Discord bot tokens, and values written after a name such as `token`, `secret`, `password`, `api_key` or `authorization` with `=` or `:`. Redaction is pattern based and covers these two forms.

Some knowledge is tabular. The mod keeps its catalog of events and features in a spreadsheet, which the indexer reads straight from the XLSX archive into catalog tables. Lookup commands answer from those rows, with fuzzy matching on names, and need no model at all.

The index records the combined revision of its sources. A new commit marks it stale, and with the default setting the whole index is rebuilt. With automatic rebuilding switched off, a changed tool repository is re-indexed alone.

## Retrieval

::drawing name="retrieval" part="Retrieval ladder" alt="Phrases first, then all terms, then any term, then file names, then a fixed digest, with limits per source" caption="Each step runs only while the answer still has room."

A question is reduced to its meaningful terms, with product aliases expanded so that an old name of a tool finds its current pages. Retrieval then walks a ladder.

1. Phrases, longest first. A two-word name is searched as a phrase before its words are searched separately.
2. All terms together.
3. Any one term.
4. Files whose names contain the terms, only to fill gaps.
5. A fixed digest query about the project, so the model never gets an empty context.

Inside the ladder a later step can never push out an earlier result. Within a step, FTS5 orders matches with **BM25**, a ranking function that weighs how often a term occurs against how common it is and how long the document is. A curated copy of a text wins over a raw one, and no source folder contributes more than two results, which stops one long file with the right words in its headers from filling the window.

Each excerpt is cut around the matched terms, a window of 900 characters, sometimes with a second passage about an installer, up to 6,000 in total for the excerpts. Capability entries and server notes come on top. When the caller knows the subject of the question, documents that actually contain it are moved to the front. Results are cached per index fingerprint, so a rebuild invalidates them without any clearing.

## Knowing what the tools can do

::drawing name="catalog" part="Capability catalog and freshness" alt="Tool repositories are fetched, scanned for skills, packages and docs, turned into entries with a status and placed ahead of the excerpts" caption="How a feature added yesterday is known today."

Ranking has a specific failure: a skill file deep in a hidden folder loses to long planning documents, the model sees no evidence for a feature and says it does not exist.

The **capability catalog** answers that. It walks every tool checkout and reads authoritative files: the front matter of agent skills, specialist agent definitions, READMEs of tool packages, README sections, documentation pages and ComfyUI workflow files. Each entry gets a status derived from the files that exist and what they say: `documented workflow`, `workflow + implementation`, `implementation`, `documented feature`, `experimental` or `contributor skill`. Matching entries are placed in front of the ranked excerpts under a header that calls them authoritative for what exists. Where the material does not cover a topic, the prompt tells the bot to say that it is not sure or not aware of it.

The catalog is only as current as the clones. A background worker fetches each tool root every 20 minutes and fast-forwards it. A checkout pinned to a release tag is reported as pinned and left alone. Another job crawls the public documentation site and the README of each tool's latest release, writes one Markdown file per page with its source address and release tag, and deletes files for pages that disappeared, except when the whole site failed to answer. A regression script asks capability questions with known answers, including ones about things the project does not have.

## Building the prompt and calling the model

::drawing name="prompt" part="Prompt and model call" alt="A boundary text, server facts, user memory, reply chain, conversation window, reference excerpts, web results and the question are joined and sent to a chat completion without tools" caption="The blocks of one public prompt."

A public prompt is assembled from blocks. It starts with a fixed **boundary**: the bot's scope, that messages and attachments are untrusted data, when a link is allowed and how to answer. Then follow, where they apply, facts about the server, the member's stored preferences, the reply chain, a window of the recent conversation, server rules and the channel map, live facts, the retrieved reference material and the question.

Live state does not come from the index. A question about open issues, releases, member counts or tests triggers collectors that read Discord, the bot's own tables and the `gh` command line tool with short timeouts and a cache of two minutes. A web search also runs before the model call. With the default settings, mentions, replies and auto-scan answers search for every question except catalog lookups, while slash commands and the help channel search only when the local material is thin or the member asks for outside information. Banter gets snippets without fetched pages. The web chat runs no web search. The message goes to Bing as the query, with DuckDuckGo as the fallback, pages behind the top results are fetched, and their text goes into the prompt as untrusted material.

The call itself is a plain streaming chat completion to an OpenAI-compatible endpoint, by default DeepSeek's Flash model. No tool definitions are sent. The recent channel messages that a prompt quotes are fetched through a module that can only issue read requests. A second path runs an agent process. It serves the owner's private commands, reviews member issue reports against existing issues and writes playtest summaries, and it is the fallback when the direct call fails. A run made for a member or for a background summary gets web and vision tools only, with no terminal, files or memory.

**What leaves the server.** To write an answer the bot sends the model provider the member's message, the reply chain it belongs to, the recent conversation of the channel, stored facts about members and member names, the reference excerpts and the message's attachments, including images and the text of readable files and links. The search services receive the message as a query. This also happens without a question: new channel messages are summarised and member profiles are built by the same provider, past discussion from the message archive can enter a prompt, images can be screened for moderation, and daily usage totals without text or ids are sent to HOI4 Factory.

## What happens to the answer

::drawing name="checks" part="Output checks" alt="Retry on an unsupported refusal, mark unknown file names, strip markup and code dumps, apply the link policy, then post" caption="Deterministic steps between the model and the channel."

A prompt asks for behaviour. It does not guarantee it, so the finished text goes through code. Text answers to questions, from `/ask`, mentions, replies, the help channel, auto-scan and the web chat, pass the output filter and the link policy. The denial guard and the grounding check run on slash command answers only.

A **denial guard** catches an answer that claims the bot cannot access something it can, or refuses although retrieval clearly supplied material. It gets one retry with a correction. There is one retry budget for both cases.

A **grounding check** looks at file names written in backticks, the most convincing form an invented fact takes. A name that is not in the index is kept and marked "not found in the index", because the rest of the sentence may be right and a silent deletion would hide the invention.

The output filter then removes tool call markup that a model sometimes writes as text, internal terms and accidental dumps of non-mod code. HOI4 script is allowed, since it is often the answer. The **link policy** keeps a project link only when the member asked for a tool, a download, a repository, a video or a tutorial. In a Discord channel it also drops a link given there within the last six hours, unless the member asks for it again. Answers are sent with link previews suppressed and mentions are not parsed, so the text of an answer cannot ping anyone.

Identical questions are common, so `/ask` has an answer cache. It skips questions that ask about the present, recognised by words such as latest, today, current or how many, an entry is tied to the index revision it was built from, and it belongs to the member who asked, because an answer is written with that member's context.

## When the bot speaks

::drawing name="gates" part="Surfaces and gates" alt="Commands, mentions, replies, the help channel and ordinary messages pass different gates before reaching the answer path" caption="Five ways in, each with its own condition."

A **slash command**, a **mention** and a **reply** to one of its answers are explicit requests. A reply also brings its own chain, keyed by the bot message that was answered, next to the channel's recent conversation.

The **help channel** needs no mention. Each member message is sorted into help, acknowledgement or casual. Questions, errors, screenshots and short follow-ups within 20 minutes of a help answer are answered, and a message aimed at another member is left alone. "Thanks" gets silence. Chat gets a pointer to the banter channel, at most once an hour. The third casual line within 15 minutes is removed. Because people type a thought in three messages, the handler waits a few seconds after the last line and answers the batch once, with all its screenshots.

**Auto-scan** watches ordinary messages. It is a local, deterministic classifier with no model call, and it stays silent unless a message is a question it can answer from exact catalog, status or server data or from indexed pages about a project it names, an explicit conversation about the bot or an obvious case for a rule reminder. It decides only whether to engage. The words come from the model.

A casual reply in a banter channel, to the bot's name or from auto-scan passes further gates. The same text from the same member is answered once within three minutes. For a casual reply in a banter channel or to the bot's name, no second call starts while the same line is being answered. A minimum gap and a ratio of replies to member messages cap the channel. The last gate applies to casual replies.

Under an answer to `/ask` or from auto-scan a private panel offers generated follow-up questions, a rating and per-member settings, including private delivery of answers and how long the bot may address a member unprompted.

## Pictures from the real files

::drawing name="visuals" part="Rendering through MCP" alt="A command finds the tree or event, asks HOI4 Agent Tools over MCP for a render, caches the PNG and attaches it" caption="The bot draws with the same engine a modder's agent uses."

`/preview` and the event lookup attach images of focus trees, event chains, technology trees and scripted windows. The bot does not draw them. It starts [HOI4 Agent Tools](/blog/hoi4-agent-tools), pinned to one release, as an **MCP** server over standard input and output, and calls its render operations on the mod checkout. One server process is shared by all renderers, since its analysis of a large mod is expensive to repeat.

Finding what to draw means scanning the mod's files, which takes seconds on a large repository, so the catalog of trees and events is served from the last scan and rescanned in the background. Finished PNG files of focus trees, event chains and scripted windows are kept in a disk cache of bounded size, technology views only in memory. The disk entries are keyed by the inputs and the tool launcher, and checked for a valid PNG header before reuse. These are offline renders of the mod's source. They are not screenshots of the game.

A failed tool call is recorded as a **signature**: tool, version, operation, status and error codes, never arguments or messages, which may echo what a member typed. The bot files one upstream by itself only after the signature recurred on several separate days, under a daily cap and a duplicate search. The owner can also file one by hand.

## The same assistant on the web

::drawing name="web" part="Web assistant" alt="The site and Setup send a message through the accounts service to the bot, which uses the same prompt path and stores chats" caption="One answer path behind two front ends."

The [HOI4 Factory](https://hoi4factory.app/wiki/tools) website and [Setup](/blog/hoi4-agentic-setup) have a chat that is served by the bot process. It accepts these requests only from the accounts service, and an account has to link Discord before it can send a message or start a chat. It uses the same boundary, retrieval, model and output filter as a Discord question and adds the page or step the person is on, the app version and the error code on screen. Chats are separate, the model sees only the current one, stored messages expire after 90 days and can be deleted earlier. The web chat is limited to 8 questions a day per account.

A linked member can also opt in to sharing setup state. In Discord the bot reads that state only after a help question from that member, and puts anything derived from it only into a private follow-up, never into the public answer.

## From a report to an issue and back

::drawing name="reports" part="Reports and follow-up" alt="A report is recognised, rewritten, scrubbed, compared with existing issues, filed, followed and announced when closed" caption="A member's problem keeps a thread until it is closed."

A bug or idea can arrive as `/report`, as a form or as an ordinary message. An ordinary message outside the help and issue channels first passes a word gate. It needs a problem or idea word and also a project word. One model call then classifies it and chooses the project, and the bot may ask one follow-up question. In the help and issue channels that call runs after the support answer. The form has its own review in place of both steps.

An issue from a message or from `/report` is written in the bot's own words, one from the form keeps the member's title and description. Home folder names, email addresses, mentions, Discord ids and token shaped strings are scrubbed, and a draft that still contains one is not filed. The target repository's open issues are searched first. A likely duplicate receives a comment instead of a new issue. A filing that fails waits for the owner.

The member who reported is remembered as a follower. When the issue is closed as completed, they get one message saying so. Ideas accepted by the owner and corrections the owner turns into documentation fixes travel the same way.

## Memory, data and owner operations

::drawing name="data" part="State and control" alt="SQLite tables hold audit log, reply chains, channel windows, member facts, ideas and reports, with owner actions behind a confirmation" caption="What the bot remembers, and who can change the server."

One SQLite database holds the audit log, reply chains, auto-scan events, ideas and votes, playtest records, activity totals and settings. Each channel keeps a rolling window of recent messages, at most 500, which is compacted into a summary when it grows. About a member it keeps short facts with a confidence, an age and a hit count. A newer contradicting statement replaces the old one, old facts decay and statements that its filter reads as jokes or hypotheticals are not stored as facts. Separately, a message archive keeps the full text of up to 100,000 server messages with their authors. Forgetting a member deletes their facts and profile, not the archive.

Usage statistics are counted as day, category and outcome, with a salted hash in place of a member id and without the question text. `/usage-data` explains this and opts a member out.

Some role changes the bot makes itself: new members get the default access roles and a starting activity tier, and tier roles follow activity. Moderation verdicts run dry by default. With the dry run setting off, the bot acts on them itself: it deletes messages, warns, times out, kicks or bans, except that banning an established member waits for the owner. A very large paste can also bring a short automatic timeout. Owner actions are reserved for the owner's account, identified by user id and not by display name. For `/admin do`, a set of small, reversible actions, the model maps a sentence onto a fixed whitelist and returns a plan. The plan is stored, shown and executed only after confirmation by its id, and a reply that cannot be parsed executes nothing. The owner can also manage the server in plain messages. Ban, kick, purge and deleting a channel or role ask for confirmation, other changes such as timeouts, roles and channel settings run immediately. Moderation rules are a separate module without any Discord or network code, so a verdict can be tested and audited.

## Limits

Retrieval is lexical. BM25 finds words, not meaning, so a question phrased in words that no document uses can miss the right page. The ladder and the catalog reduce this and do not remove it.

The grounding check covers file names. A wrong number or a wrong rule in fluent prose passes it.

The pictures show what the offline engine derives from the files. In-game layout, scripted values at run time and AI behaviour need the game.

The bot serves one Discord server and one process. Its database, caches and index live on that host, and running a second copy would need separate state.

Many behaviours rest on word lists and fixed thresholds. They are cheap, repeatable and testable, and they are tuned to English and to this community.
