import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { esc, headTags } from '../blog/blog.mjs';
import { letter, loadWiki, pictures } from './content.mjs';
import { bundle, fingerprint } from './edition.mjs';

const here = import.meta.dirname;
const arrow = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
const count = n => `${n.toLocaleString('en')} ${n === 1 ? 'entry' : 'entries'}`;
const date = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeZone:'UTC'});
const longDate = new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'});
const time = d => `<time datetime="${d}">${date.format(new Date(d))}</time>`;
const wiki = {url:'/wiki', title:'Wiki'};
const title = 'HOI4 Factory Wiki';
const link = item => `<a href="${item.url}">${esc(item.title || item.name)}</a>`;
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

function page({books, art, mod, topic, entry, url, title, description, body}) {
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
</head>
<body>
{{>icons}}
{{>header}}
<main id="main" class="wiki">
  <div class="wrap wbar">
    ${trail.length ? `<nav class="wtrail" aria-label="Breadcrumb">${trail.map(link).join('<span aria-hidden="true">/</span>')}</nav>` : '<span class="eyebrow">Hearts of Iron IV</span>'}
    ${search(books, mod, entry ? undefined : topic)}
  </div>
  <div id="browse">${body}</div>
</main>
{{>footer}}
<script src="/site.js"></script>
${entry ? '<script src="/blog.js"></script>' : ''}
<script type="module" src="/wiki.js"></script>
</body>
</html>`;
}

function rows(heading, entries, recent = false, origin, incoming = false) {
  if (!entries.length) return '';
  return `<section class="wsection"><h2>${heading}</h2><div class="wrows">${list(entries,e => {
    const type = !incoming && origin?.mod === e.mod && origin.connections?.[e.slug];
    const target = incoming ? e.url + (e.sectionsByURL.get(origin.url) || '') :
      origin?.links.find(link => link.startsWith(e.url+'#')) || e.url;
    return `<a href="${target}"><span><small>${esc(e.mod.name)} · ${esc(e.category)}${type ? ' · ' + type : ''}</small><strong>${esc(e.title)}</strong></span>${recent ? time(e.updated) : ''}${arrow}</a>`;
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

function library(books, art) {
  const cards = list(books, m => `<a class="bcard" href="${m.url}">
    <span class="bpic ${m.key}">${art.img(m.image, m.alt, false)}</span>
    <span class="bbody"><span class="wline"><strong>${m.name}</strong>${arrow}</span><span class="bshort">${esc(m.text)}</span>
    <span class="wmeta">${count(m.entries.length)} · ${m.topics.length} ${m.topics.length === 1 ? 'topic' : 'topics'}</span></span>
  </a>`);
  return `<div class="wrap"><h1>${title}</h1><div class="wbooks">${cards}</div>${updates(books.flatMap(m => m.entries))}</div>`;
}

function topics(mod, current) {
  return `<nav class="wtopics" aria-label="Browse topics">${list(mod.topics,t => `<a href="${t.url}"${current === t ? ' aria-current="page"' : ''}>${esc(t.title)}<span>${t.entries.length}</span></a>`)}</nav>`;
}

function home(mod, art) {
  const first = mod.entries.find(e => e.slug === mod.feature) || mod.entries.find(e => e.image) || mod.entries[0];
  const paths = mod.paths.filter(([slug]) => slug !== first.slug && mod.entries.some(e => e.slug === slug));
  const tutorial = mod.topics.find(t => ['tutorial','tutorials','lessons'].includes(t.key));
  // A card picture made for this place replaces the article picture: one file and one line in content.mjs.
  const src = mod.card?.image || (mod.key === 'tools' ? mod.image : first.image || mod.image);
  const alt = mod.card?.alt || (src === mod.image ? mod.alt : first.alt);
  return `<div class="wrap">
    <div class="wline"><h1>${mod.name}</h1><span class="wmeta">${edition(mod)}</span></div>
    <p class="wlead">${esc(mod.text)}</p>
    <a class="bcard wfeature" href="${first.url}">
      <span class="bpic${src === mod.image ? ' ' + mod.key : ''}">${art.img(src, alt, false)}</span>
      <span class="bbody"><span class="eyebrow">${esc(first.category)}</span><strong>${esc(first.title)}</strong><span class="bshort">${esc(first.summary)}</span><span class="wopen">Full article ${arrow}</span></span>
    </a>
    ${paths.length || tutorial ? `<nav class="wpaths" aria-label="Selected subjects">${tutorial ? link(tutorial) : ''}${list(paths, ([slug, title]) => `<a href="${mod.url}/${slug}">${esc(title)} ${arrow}</a>`)}</nav>` : ''}
    <section class="wsection"><div class="wline"><h2>Topics</h2><span class="wmeta">${count(mod.entries.length)}</span></div>${topics(mod)}</section>
    ${updates(mod.entries.filter(e => e !== first))}
    ${mod.key === 'zin' ? '<a class="wopen" href="/blog/how-zin-is-built">ZIN development ' + arrow + '</a>' : ''}
  </div>`;
}

const routes = {
  gameplay: ['how-zin-plays','tutorial','economy','armies','man-from-the-ice','bosses','trade'],
  comics: ['comics-aenor-1748','comics','comics-coldor-1748'],
  spells: ['magic','runes'],
  products: ['setup','modding-kit','agent-tools','live-tools','script-extender'],
  scenarios: ['scenario-zombies','scenario-clones','scenario-soviets'],
  clusters: ['cluster-wars','cluster-peace','cluster-disasters'],
  history: ['lore-ages','lore-first-age','lore-second-age','lore-third-age','lore-fourth-age','lore-aoaz-1748'],
  places: ['lore-aoaz','lore-middle-lands','lore-cold-lands','lore-great-wall','lore-parim'],
  mythology: ['lore-worship-of-twelve','lore-faiths-of-the-north','lore-faiths-of-the-sea','lore-faiths-of-the-east'],
  legends: ['lore-aen','lore-volgan','lore-arelon'],
  'peoples-and-origins': ['lore-men','lore-dragons','lore-forest-elves','lore-folk-of-middle-lands'],
  events: ['random-war','aggressive-policies','political-power'],
  campaign: ['settings','event-log','countdown','chaos-meter','scenarios']
};
// Tiles take the middle shape of the topic's pictures and show each one whole.
// Entries without a picture follow as an even list of names, never as an empty frame.
function grid(entries, art) {
  const shown = entries.filter(e => e.image), rest = entries.filter(e => !e.image);
  const ratios = shown.map(e => { const [w,h] = art.dimensions(art.poster(e.image)); return w / h; }).sort((a,b) => a - b);
  const ratio = ratios[Math.floor(ratios.length / 2)].toFixed(3);
  return `<div class="wgrid" style="--tile:${ratio}">${list(shown, e => `<a href="${e.url}">${art.img(e.image, e.alt)}<strong>${esc(e.title)}</strong></a>`)}</div>${
    rest.length ? `<nav class="wnames" aria-label="More entries">${list(rest, link)}</nav>` : ''}`;
}
function directory(mod, topic, art) {
  const picks = (routes[topic.key] || []).map(s => topic.entries.find(e => e.slug === s)).filter(Boolean);
  const feature = picks.find(e => e.image) || topic.entries.find(e => e.image) || picks[0] || topic.entries[0];
  // A small picture (report card, flag) is not blown up to a feature: that card stands as text.
  const small = feature.image && art.dimensions(art.poster(feature.image))[0] < 500;
  const src = feature.image || mod.image;
  const paths = picks.filter(e => e !== feature);
  const intro = `<a class="bcard wfeature wintro${small ? ' wtext' : ''}" href="${feature.url}">
    ${small ? '' : `<span class="bpic${src === mod.image ? ' ' + mod.key : ''}">${art.img(src,feature.alt || mod.alt,false)}</span>`}
    <span class="bbody"><span class="eyebrow">${mod.name} · ${esc(topic.title)}</span><strong>${esc(feature.title)}</strong><span class="bshort">${esc(feature.summary)}</span><span class="wopen">Full article ${arrow}</span></span>
    </a>${paths.length ? `<nav class="wpaths" aria-label="Suggested reading">${list(paths,e => link(e))}</nav>` : ''}`;
  const sections = Object.entries(Object.groupBy(topic.entries.filter(e => e.subtopic),e => e.subtopic));
  if (sections.length && topic.entries.some(e => !e.subtopic)) sections.push(['Other entries',topic.entries.filter(e => !e.subtopic)]);
  const bySubject = sections.length ? `<section class="wsection"><h2>By subject</h2>${list(sections, ([name,items]) =>
    `<details class="wmore"><summary>${esc(name)} (${items.length})</summary><div class="wgroup"><div>${list(items,link)}</div></div></details>`)}</section>` : '';
  const groups = Object.groupBy(topic.entries, e => letter(e.title));
  // Topics that are mostly pictured show their art instead of a list of names.
  const pictured = topic.entries.filter(e => e.image).length * 2 >= topic.entries.length;
  const cards = pictured && topic.entries.length > 3;
  const alpha = !cards && topic.entries.length > 24;
  const alphabet = Object.keys(groups);
  const contents = cards ? grid(topic.entries, art) : alpha ? `<nav aria-label="Jump to letter" class="wletters">${list(alphabet, a => `<a href="#letter-${a}">${a}</a>`)}</nav>
    ${list(alphabet, a => `<section id="letter-${a}" class="wgroup"><h2>${a}</h2><div>${list(groups[a], link)}</div></section>`)}`
    : `<div class="wrows">${list(topic.entries, e => `<a href="${e.url}"><span><strong>${esc(e.title)}</strong>${esc(e.summary)}</span>${arrow}</a>`)}</div>`;
  return `<div class="wrap"><div class="wline"><h1>${esc(topic.title)}</h1><span class="wmeta">${count(topic.entries.length)}</span></div>
    ${intro}${bySubject}${topic.entries.length > 1 ? `<section class="wsection"><h2>By name</h2>${contents}</section>` : ''}
    <section class="wsection"><h2>All topics in ${mod.name}</h2>${topics(mod,topic)}</section></div>`;
}

function article(e, art) {
  const status = e.status && !e.mod.build.startsWith(e.status) ? `<span class="btopic">${esc(e.status)}</span>` : '';
  const reviewed = e.updated && !e.mod.build.endsWith(longDate.format(new Date(e.updated)));
  const toc = list(e.headings, h => `<li><a href="#${h.id}">${esc(h.title)}</a></li>`);
  const body = `${e.image ? art.figure(e, false) : ''}${e.html}`;
  const back = e.back.filter(x => !e.near.includes(x)).sort((a,b) => Number(a.mod === e.mod) - Number(b.mod === e.mod));
  const more = back.length > 5 ? `<details class="wmore"><summary>${back.length - 5} more references</summary><div class="wgroup"><div>${list(back.slice(5),link)}</div></div></details>` : '';
  return `<article class="post">
    <header class="phead wrap">
      <h1>${esc(e.title)}</h1><p class="lead">${esc(e.summary)}</p>
      <div class="bmeta">${status}<span>${edition(e.mod)}</span>${reviewed ? `<span>Updated ${time(e.updated)}</span>` : ''}<span>${Math.ceil(e.body.split(/\s+/).length / 220)} min read</span></div>
    </header>
    <div class="wrap pgrid${toc ? '' : ' notoc'}">
      ${toc ? `<nav class="toc" aria-label="On this page"><details open><summary>On this page</summary><ol>${toc}</ol></details></nav>` : ''}
      <div class="prosebody">${body}</div>
    </div>
    <div class="wrap wafter">
      <div class="wline">${link(e.topic)}<a href="#main">Back to top ↑</a></div>
      ${rows('Related entries',e.near,false,e)}${rows('Links here',back.slice(0,5),false,e,true)}${more}
    </div>
  </article>`;
}

export async function buildWiki(dist, render, root = join(here, 'entries')) {
  const art = pictures(dist);
  const books = await loadWiki(root, art);
  const write = (url, data) => writeFile(join(dist, url), data);
  const save = opts => write(opts.url + '.html', render(page({books, art, ...opts})));
  for (const file of ['wiki.css', 'wiki.js', 'search.mjs']) await copyFile(join(here, file), join(dist, file));
  await mkdir(join(dist,'wiki'), {recursive:true});
  await save({url:'/wiki', title, description:'Reference articles on ZIN, a fantasy total conversion of Hearts of Iron IV, on Chaos Redux, a mod whose events change the whole world, and on the HOI4 Factory modding tools.', body:library(books, art)});
  const editions = [];
  for (const mod of books) {
    const {key,name,url,build,revision,source,entries} = mod;
    const digest = await fingerprint(bundle(mod, art),dist);
    editions.push({key,name,summary:mod.text,url,canonical:canonical(url),build,revision,source,index:`${url}/index.json`,count:entries.length,digest});
    await mkdir(join(dist,mod.url,'topics'), {recursive:true});
    await save({url:mod.url, mod, title:`${mod.name} Wiki`, description:mod.text, body:home(mod, art)});
    const index = mod.entries.map(({url,title,titles,slug,category,subtopic,summary,aliases,updated,status,headings,terms,links,references,connections,topic}) =>
      ({mod:mod.key,build:mod.build,url,canonical:canonical(url),title,titles,slug,category,subtopic,topic:topic.key,summary,aliases,updated,status,headings,terms,links,references,connections}));
    await write(`${mod.url}/index.json`, JSON.stringify(index));
    for (const topic of mod.topics) {
      await save({url:topic.url, mod, topic, title:`${topic.title} | ${mod.name} Wiki`, description:`${topic.title} in ${mod.name}. ${count(topic.entries.length)}.`, body:directory(mod, topic, art)});
    }
    for (const entry of mod.entries) {
      await save({url:entry.url, mod, topic:entry.topic, entry, title:entry.title, description:entry.summary, body:article(entry, art)});
    }
    console.log(`wrote ${mod.url}, ${mod.topics.length} topics, ${count(mod.entries.length)}`);
  }
  await write('/wiki/index.json',JSON.stringify(editions));
}
