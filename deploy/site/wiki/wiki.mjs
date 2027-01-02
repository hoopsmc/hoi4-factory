import { atlasBlock, writeAtlas, mapText, placesOnMap } from './atlas.mjs';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { esc, headTags } from '../blog/blog.mjs';
import { letter, loadWiki, pictures } from './content.mjs';
import { bundle, fingerprint } from './edition.mjs';
import { arrange, fullIndex, neighbours, sidebar, tree } from './nav.mjs';
import { portal, start, topicPage } from './portal.mjs';
import { infobox } from './infobox.mjs';
import { existsSync, readFileSync } from 'node:fs';

const here = import.meta.dirname;
const arrow = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
const count = n => `${n.toLocaleString('en')} ${n === 1 ? 'entry' : 'entries'}`;
const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeZone:'UTC'});
const longDate = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'});
const time = d => `<time datetime="${d}">${date.format(new Date(d))}</time>`;
const wiki = {url:'/wiki', title:'Wiki'};
const title = 'HOI4 Factory Wiki';
const link = item => `<a href="${item.url}">${esc(item.shown || item.title || item.name)}</a>`;
const canonical = url => `https://hoi4factory.app${url}`;
const edition = mod => mod.source ? `<a href="${mod.source}">${esc(mod.build)}</a>` : esc(mod.build);
const list = (items, render) => items.map(render).join('\n');

function search(books, mod, topic) {
  const name = mod ? (mod.key === 'tools' ? 'Search tools' : `Search ${mod.name}`) : 'Search the wiki';
  const options = mod ? mod.topics : books;
  return `<form id="search" role="search" data-index="${mod?.url || '/wiki'}/index.json" data-mod="${mod?.key || ''}" hidden>
    <label class="wquery"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
    <input type="search" name="q" placeholder="${esc(name)}" aria-label="${esc(name)}" autocomplete="off" maxlength="160" enterkeyhint="search"></label>
    <select name="scope" aria-label="Filter by ${mod ? 'topic' : 'collection'}">
      <option value="">${mod ? 'All topics' : 'Everything'}</option>
      ${list(options, o => `<option value="${o.key}"${o === topic ? ' selected' : ''}>${esc(o.title || o.name)}</option>`)}
    </select>
  </form>
  <section id="results" aria-labelledby="matches" hidden>
    <div class="wline"><h2 id="matches" role="status" aria-live="polite"></h2><button class="btn small" type="button" id="reset">Clear search</button></div>
    <div class="wrows"></div><button class="btn small" type="button" id="more" hidden>Show more</button>
  </section>`;
}

function page({books, art, mod, topic, entry, url, title, description, body, wide}) {
  const atlas = body.includes('data-atlas');
  const side = mod && !wide ? sidebar(mod, entry?.topic || topic, entry, url) : '';
  const trail = [wiki, mod, topic].filter(item => item && item.url !== url);
  const image = art.poster(entry?.image || mod?.image || books[0].image);
  const meta = headTags({title:mod ? `${title} | ${entry ? mod.name + ' Wiki' : 'HOI4 Factory'}` : title, text:description, url, image, size:art.dimensions(image)});
  const schema = {
    '@context':'https://schema.org',
    '@type':entry ? (mod.key === 'tools' ? 'TechArticle' : 'Article') : 'CollectionPage',
    name:title, description, url:canonical(url), image:canonical(image), dateModified:entry?.updated,
    isPartOf:mod ? { '@type':'WebSite', name:'HOI4 Factory Wiki', url:canonical('/wiki') } : undefined,
    breadcrumb:trail.length ? { '@type':'BreadcrumbList', itemListElement:[...trail,{title:entry?.title || topic?.title || mod.name,url}]
      .map((item,i) => ({'@type':'ListItem',position:i+1,name:item.title || item.name,item:canonical(item.url)})) } : undefined
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${meta}
<meta property="og:image:alt" content="${esc(entry?.alt || mod?.alt || books[0].alt)}">
<meta name="twitter:image:alt" content="${esc(entry?.alt || mod?.alt || books[0].alt)}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<link rel="alternate" type="application/json" title="Wiki index" href="${mod?.url || '/wiki'}/index.json">
<meta name="theme-color" content="#070a16">
<link rel="icon" href="/brand-mark.png" type="image/png">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/blog.css">
<link rel="stylesheet" href="/wiki.css">
<link rel="stylesheet" href="/nav.css">${atlas ? '\n<link rel="stylesheet" href="/atlas.css">' : ''}
</head>
<body>
{{>icons}}
{{>header}}
<main id="main" class="wiki">
  ${wide ? '' : `<div class="wrap wbar">
    ${trail.length ? `<nav class="wtrail" aria-label="Breadcrumb">${trail.map(link).join('<span aria-hidden="true">/</span>')}</nav>` : '<span class="eyebrow">Hearts of Iron IV</span>'}
    ${search(books, mod, entry ? undefined : topic)}
  </div>`}
  <div class="wframe${side ? '' : ' noside'}">${side}<div class="wmain"><div id="browse">${body}</div></div></div>
</main>
{{>footer}}
<script src="/site.js"></script>
${entry ? '<script src="/blog.js"></script>' : ''}
${wide ? '' : '<script type="module" src="/wiki.js"></script>'}${atlas ? '\n<script type="module" src="/atlas.js"></script>' : ''}
<script src="/nav.js" defer></script>
</body>
</html>`;
}

function rows(heading, entries, recent = false, origin, incoming = false) {
  if (!entries.length) return '';
  return `<section class="wsection"><h2>${heading}</h2><div class="wrows">${list(entries,e => {
    const type = !incoming && origin?.mod === e.mod && origin.connections?.[e.slug];
    const target = incoming ? e.url + (e.sectionsByURL.get(origin.url) || '') :
      origin?.links.find(link => link.startsWith(e.url+'#')) || e.url;
    return `<a href="${target}"><span><small>${esc(e.mod.name)} · ${esc(e.category)}${type ? ' · ' + type : ''}</small><strong>${esc(e.shown)}</strong></span>${recent ? time(e.updated) : ''}${arrow}</a>`;
  })}</div></section>`;
}

function updates(entries) {
  const dated = entries.filter(e => e.updated).sort((a,b) => b.updated.localeCompare(a.updated));
  // When whole batches change on one day, show a mix of collections and subjects.
  const picked = [];
  while (dated.length && picked.length < 5) {
    const sameDay = dated.filter(e => e.updated === dated[0].updated);
    const next = sameDay.find(e => !picked.some(p => p.mod === e.mod)) ||
      sameDay.find(e => !picked.some(p => p.topic === e.topic)) || sameDay[0];
    picked.push(next);
    dated.splice(dated.indexOf(next),1);
  }
  return rows('Recently updated', picked, true);
}

function article(e, {box, lead, html, gallery}) {
  const status = e.status && !e.mod.build.startsWith(e.status) ? `<span class="btopic">${esc(e.status)}</span>` : '';
  const reviewed = e.updated && !e.mod.build.endsWith(longDate.format(new Date(e.updated)));
  const toc = e.headings.length > 2 ? `<nav class="wtoc" aria-label="On this page"><details open><summary>Contents</summary><ol>${list(e.headings, h => `<li><a href="#${h.id}">${esc(h.title)}</a></li>`)}</ol></details></nav>` : '';
  const back = e.back.filter(x => !e.near.includes(x)).sort((a,b) => Number(a.mod === e.mod) - Number(b.mod === e.mod));
  const more = back.length > 5 ? `<details class="wmore"><summary>${back.length - 5} more references</summary><div class="wgroup"><div>${list(back.slice(5),link)}</div></div></details>` : '';
  return `<article class="post">
    <header class="phead"><h1>${esc(e.name)}</h1><p class="lead">${esc(e.summary)}</p>
      <div class="bmeta">${status}<span>${edition(e.mod)}</span>${reviewed ? `<span>Updated ${time(e.updated)}</span>` : ''}<span>${Math.ceil(e.body.split(/\s+/).length / 220)} min read</span></div>
    </header>
    <div class="agrid${box ? '' : ' nobox'}">${box}
      <div class="atext">${toc}<div class="prosebody">${e.slug === 'lore-aoaz' && e.mod.key === 'zin' ? atlasBlock(true) : ''}${lead}${html}${gallery}</div></div>
    </div>
    <div class="wafter">
      {{>discord}}
      ${rows('Related entries',e.near,false,e)}${rows('Links here',back.slice(0,5),false,e,true)}${more}
      ${neighbours(e)}
      <div class="wline">${link(e.topic)}<a href="#main">Back to top ↑</a></div>
    </div>
  </article>`;
}

export async function buildWiki(dist, render, root = join(here, 'entries')) {
  const art = pictures(dist);
  const books = await loadWiki(root, art);
  books.forEach(arrange);
  const atlasFile = join(here, 'atlas.json');
  const atlas = existsSync(atlasFile) ? JSON.parse(readFileSync(atlasFile, 'utf8')) : undefined;
  const write = (url, data) => writeFile(join(dist, url), data);
  const save = opts => write(opts.url + '.html', render(page({books, art, ...opts})));
  for (const file of ['wiki.css', 'wiki.js', 'search.mjs', 'nav.css', 'nav.js']) await copyFile(join(here, file), join(dist, file));
  await mkdir(join(dist,'wiki'), {recursive:true});
  await save({url:'/wiki', title, description:'Reference articles on the Hearts of Iron IV mods ZIN and Chaos Redux and the HOI4 Factory development tools.', body:start(books, art, updates(books.flatMap(m => m.entries)))});
  const editions = [];
  for (const mod of books) {
    const {key,name,url,build,revision,source,entries} = mod;
    const digest = await fingerprint(bundle(mod, art),dist);
    editions.push({key,name,summary:mod.text,url,canonical:canonical(url),build,revision,source,index:`${url}/index.json`,count:entries.length,digest});
    await mkdir(join(dist,mod.url,'topics'), {recursive:true});
    await save({url:mod.url, mod, title:`${mod.name} Wiki`, description:mod.text, body:portal(mod, art, atlas, updates(mod.entries))});
    const bySlug = new Map(mod.entries.map(e => [e.slug, e]));
    await write(`${mod.url}/tree.json`, JSON.stringify(tree(mod)));
    // A part that moved into the info box leaves the contents and the search index too.
    // A place shows where it lies, if the atlas has drawn it.
    for (const e of entries) if (key === 'zin' && art.has(`/img/wiki/zin/locator/${e.slug}.svg`)) e.media = {...e.media, locator:`/img/wiki/zin/locator/${e.slug}.svg`};
    const named = key === 'zin' ? await placesOnMap() : new Map();
    for (const e of entries) if (named.has(e.url) && !e.slug.startsWith('comics-')) e.onMap = `${mod.url}/map#${encodeURIComponent(named.get(e.url))}`;
    const boxes = new Map(entries.map(e => [e, infobox(e, art, bySlug)]));
    for (const [e, {html}] of boxes) e.headings = e.headings.filter(h => html.includes(`id="${h.id}"`));
    await save({url:`${mod.url}/all-articles`, mod, title:`All articles | ${mod.name} Wiki`, description:`Every article of the ${mod.name} wiki by topic and from A to Z.`, body:fullIndex(mod)});
    const index = mod.entries.map(({url,title,titles,slug,category,subtopic,summary,aliases,updated,status,headings,terms,links,references,connections,topic,icon,image}) =>
      ({thumb:icon || (image && art.small(image)),mod:mod.key,build:mod.build,url,canonical:canonical(url),title,titles,slug,category,subtopic,topic:topic.key,summary,aliases,updated,status,headings,terms,links,references,connections}));
    await write(`${mod.url}/index.json`, JSON.stringify(index));
    for (const topic of mod.topics) {
      await save({url:topic.url, mod, topic, title:`${topic.title} | ${mod.name} Wiki`, description:`${topic.title} in ${mod.name}. ${count(topic.entries.length)}.`, body:topicPage(mod, topic, art)});
    }
    for (const entry of mod.entries) {
      await save({url:entry.url, mod, topic:entry.topic, entry, title:entry.title, description:entry.summary, body:article(entry, boxes.get(entry))});
    }
    if (key === 'zin') {
      await writeAtlas(dist);
      await save({url:`${mod.url}/map`, mod, wide:true, title:'Map of Aoaz, the world of ZIN', description:mapText, body:`<div class="wrap atlaspage">${atlasBlock(false)}</div>`});
    }
    console.log(`wrote ${mod.url}, ${mod.topics.length} topics, ${count(mod.entries.length)}`);
  }
  await write('/wiki/index.json',JSON.stringify(editions));
}
