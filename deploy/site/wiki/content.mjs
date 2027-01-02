import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { esc, markdown, sizeOf } from '../blog/blog.mjs';
import { whole } from '../whole.mjs';

export const mods = [
  {
    key: 'zin', name: 'ZIN', build: 'In development · 30 December 2026',
    feature: 'how-zin-plays',
    paths: [
      ['tutorial', 'Aenor tutorial'],
      ['heroes', 'Hero progression'],
      ['economy', 'Food and supply'],
      ['lore-aoaz', 'Geography of Aoaz'],
      ['lore-ages', 'Chronology'],
      ['lore-volgan', 'Volgan']
    ],
    text: 'ZIN is a fantasy total conversion of Hearts of Iron IV set in the world of Aoaz. It replaces the map, the peoples, the armies and the history, and adds heroes, magic, dragons and other great creatures, towers and sieges, hunts, trade, faith and a story that runs through the whole campaign.',
    image: '/img/wiki/zin/cover.png', alt: 'The ZIN rune, a silver square crossed by two diagonals and a vertical stroke on black'
  },
  {
    key: 'chaos-redux', name: 'Chaos Redux', build: 'Public version · 25 December 2026',
    revision: '2b1bc02278ca3ba7cb26f0d547efa225ce25aed2',
    source: 'https://github.com/hoopsmc/Chaos-Redux/tree/2b1bc02278ca3ba7cb26f0d547efa225ce25aed2',
    feature: 'how-chaos-redux-works',
    paths: [
      ['settings', 'Event settings'],
      ['event-log', 'Event eligibility'],
      ['countdown', 'Event timing'],
      ['chaos-meter', 'Chaos Meter']
    ],
    text: 'Chaos Redux is an event mod for Hearts of Iron IV that can change the entire world of a campaign. Disasters, plagues, uprisings, strange weapons and stranger creatures strike anywhere on the map and leave lasting marks on countries, peoples, the land and the war itself. A global Chaos Meter rises with wars and deaths. With it events evolve into larger ones, join into clusters and can end the world.',
    image: '/img/wiki/chaos-redux/cover.png', alt: 'A third eye on a red and gold Chaos Redux poster',
    card: {image: '/img/wiki/chaos-redux/card.jpg', alt: 'The super event Death in Chaos Redux, a full screen announcement over the world map'}
  },
  {
    key: 'tools', name: 'Modding tools', build: 'Tool guides · 30 December 2026',
    feature: 'modding-workflow',
    paths: [
      ['setup', 'Project setup'],
      ['agent-tools', 'Event previews'],
      ['live-tools', 'In-game testing']
    ],
    text: 'HOI4 Factory is a suite of tools with which AI coding agents and modders build Hearts of Iron IV mods from the first idea to the running game. It covers project setup, skills and checks for agents, maps, focus trees, events and windows, icons, portraits and 3D models, new abilities for mods, and testing in the running game.',
    image: '/img/wiki/tools/cover.png', alt: 'The HOI4 Factory mark, a blue gear with a white checkmark'
  }
];
const keyPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fields = new Set('slug title category subtopic summary body aliases related image alt caption updated status titles connections icon art gallery facts media'.split(' '));
const relationTypes = new Set(['requires','starts','follows','affects','prevents','unlocks','explains','mentions','related']);
const label = (v) => typeof v === 'string' && v.trim() && v === v.trim();
const clean = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '');
export const letter = (s) => clean(s)[0].toUpperCase().match(/[A-Z]/)?.[0] || '0–9';
const topicKey = (s) => clean(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const volumes = {
  'lore-deep-past.json':'Before Aen', 'lore-first-age.json':'The First Age',
  'lore-second-age.json':'The Second Age', 'lore-third-age.json':'The Third Age',
  'lore-fourth-age.json':'The Fourth Age', 'lore-orders.json':'Powers and alliances',
  'lore-faiths.json':'Worship and traditions', 'lore-order.json':'Gods and creation',
  'lore-figures.json':'People in the tales', 'lore-relics.json':'Magic and relics'
};

function validate(row) {
  const {slug, updated, related = [], aliases = []} = row;
  for (const field of Object.keys(row)) {
    if (!fields.has(field)) throw Error(`Unknown field ${field}${slug ? ' on ' + slug : ''}`);
    if (!['related', 'aliases','titles','connections','gallery','facts','media'].includes(field) && !label(row[field])) throw Error(`Invalid ${field} on ${slug}`);
  }
  for (const field of ['slug', 'title', 'category', 'summary', 'body']) {
    if (!label(row[field])) throw Error(`Missing ${field} on ${slug}`);
  }
  if (!keyPattern.test(slug) || ['topics', 'index', 'all-articles'].includes(slug)) throw Error(`Invalid slug ${slug}`);
  if (!Array.isArray(related) || !Array.isArray(aliases) || !aliases.every(label) ||
      !related.every(s => label(s) && keyPattern.test(s) && s !== slug)) throw Error(`Invalid references on ${slug}`);
  if (updated && (!/^\d{4}-\d\d-\d\d$/.test(updated) || !Number.isFinite(Date.parse(updated)) ||
      new Date(updated).toISOString().slice(0, 10) !== updated)) throw Error(`Invalid updated date on ${slug}`);
  if (!!row.image !== !!row.alt || (row.caption && !row.image)) throw Error(`Image needs alt text on ${slug}`);
  for (const [field, check] of [
    ['titles', (locale, title) => /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(locale) && label(title)],
    ['connections', (target, type) => keyPattern.test(target) && target !== slug && relationTypes.has(type)]
  ]) {
    const value = row[field];
    if (value !== undefined && (!value || typeof value !== 'object' || Array.isArray(value) ||
        Object.entries(value).some(([k,v]) => !check(k,v)))) throw Error(`Invalid ${field} on ${slug}`);
  }
}

export function pictures(dist) {
  const sizes = new Map();
  function dimensions(src) {
    if (!/^\/(?:img|blog)\/(?:[\w-]+\/)*[\w-]+\.(?:jpe?g|png|webp|gif)$/i.test(src)) throw Error(`Invalid picture ${src}`);
    if (!sizes.has(src)) sizes.set(src, sizeOf(join(dist, src)));
    return sizes.get(src);
  }
  const poster = src => src.replace(/\.(gif|mp4)$/i, '.jpg');
  // A large picture may come with a small one for lists and tiles.
  const small = src => {
    const s = src.replace(/\.\w+$/, '-s.webp');
    return existsSync(join(dist, s)) ? s : poster(src);
  };
  function img(src, alt, lazy = true) {
    src = poster(src);
    const [w, h] = dimensions(src);
    const keep = whole(src) || w < h * 1.3 ? ' data-whole' : '';
    return `<img src="${src}" width="${w}" height="${h}" alt="${esc(alt)}"${keep}${lazy ? ' loading="lazy"' : ''} decoding="async">`;
  }
  function figure({image, alt, caption}, lazy = true) {
    const [w,h] = dimensions(poster(image));
    if (!existsSync(join(dist, image))) throw Error(`Missing media ${image}`);
    const media = /\.gif$/i.test(image)
      ? `<button type="button" data-gif="${image}">${img(image, alt, lazy)}<span>Play</span></button>`
      : /\.mp4$/i.test(image)
      ? `<video class="loop" width="${w}" height="${h}" controls muted loop playsinline preload="none" poster="${poster(image)}" data-poster="${poster(image)}" src="${image}" aria-label="${esc(alt)}"></video>`
      : `<a class="zoom" href="${image}" data-zoom>${img(image, alt, lazy)}</a>`;
    const full = poster(image) !== image ? 'Open full video' : 'Open full image';
    const original = `<a class="wfull" href="${image}" aria-label="${full}: ${esc(alt)}">${full}</a>`;
    return `<figure class="fig${w < 550 ? ' small' : ' wide'}">${media}<figcaption>${caption ? esc(caption) + ' ' : ''}${original}</figcaption></figure>`;
  }
  const blog = new Map();
  function checkArticle(url, anchor) {
    if (!/^\/blog\/[a-z0-9-]+$/.test(url)) return false;
    if (!blog.has(url)) {
      const file = join(dist, url + '.html');
      if (!existsSync(file)) return false;
      blog.set(url, new Set([...readFileSync(file, 'utf8').matchAll(/ id="([^"]+)"/g)].map(m => m[1])));
    }
    return !anchor || blog.get(url).has(anchor);
  }
  const has = src => existsSync(join(dist, src));
  return {dimensions, img, figure, poster, small, checkArticle, has};
}

// Only visible names from the rendered prose. Omit URLs, attributes, code and image metadata.
function namedTerms(html) {
  const plain = html.replace(/<(figure|pre|code)\b[^>]*>[\s\S]*?<\/\1>/g,' ')
    .replace(/<[^>]+>/g,' ').replace(/&\w+;/g,' ').replace(/\s+/g,' ');
  const terms = new Set();
  for (const match of plain.matchAll(/\b\p{Lu}[\p{L}’'-]+(?: (?:(?:of|the|from|in) )*\p{Lu}[\p{L}’'-]+)*/gu)) {
    const term = match[0].replace(/[’']s$/,'').replace(/^(?:With|Read|Under|For|From|The|When|After|Before|During|Use|Open|Choose|See|Select|Follow|At|In) (?:the )?/, '');
    if (term.length < 3 || term.length > 72) continue;
    if (/^(?:And|Also|After|All|Any|At|But|Choose|During|Each|For|From|First|Here|His|Her|How|Its|More|Most|One|Only|Open|Other|Read|See|Select|Some|That|Their|Then|There|These|They|This|Those|The|Two|Under|Use|What|When|Where|While|With|You|Your)$/.test(term)) continue;
    terms.add(term);
  }
  return terms.size ? [...terms] : undefined;
}

// Wiki entries use the site's prose renderer. Keep blog file directives and arbitrary URLs out.
// The one exception is ::service, whose addresses are fixed in the renderer.
function prose(entry, art) {
  const {body, slug} = entry;
  if (/(?:^|\n)(?:>\s*)*::(?!service name=)|\{\{/.test(body)) throw Error(`Invalid markup on ${slug}`);
  // The blog normally defers links to future posts. Wiki links must resolve in this build.
  const ctx = {slug, toc: [], slugs: new Set([...body.matchAll(/\/blog\/([\w-]+)/g)].map(m => m[1]))};
  const source = body.replace(/\r/g, '');
  const sections = source.split(/(^!\[[^\n]*\]\([^\n]*\)$)/m);
  const html = sections.map((part, i) => {
    if (!(i % 2)) {
      if (part.includes('![')) throw Error(`Figure must be on its own line on ${slug}`);
      return markdown(part, ctx);
    }
    const m = part.match(/^!\[([^\]]+)\]\((\S+?)(?: "([^"]*)")?\)$/);
    if (!m) throw Error(`Invalid figure on ${slug}`);
    return art.figure({alt:m[1], image:m[2], caption:m[3]});
  }).join('\n')
    // {icon:/img/...} puts a small picture from the game in front of a name or paragraph.
    .replace(/\{icon:([^}\s]+)\}/g, (_, src) => {
      const [w, h] = art.dimensions(src);
      return `<img class="gicon" src="${src}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`;
    })
    // A renamed heading keeps its old address with a trailing {#old-id}.
    .replace(/<h([23]) id="[^"]*">(.*?) \{#([a-z0-9-]+)\}<a class="hlink" href="#[^"]*"/g,
      '<h$1 id="$3">$2<a class="hlink" href="#$3"');
  const ids = new Set(['main', 'search', 'results']);
  const headings = [];
  const blocks = html.split(/<h[23] id="[^"]*">.*?<\/h[23]>/g);
  const terms = namedTerms(blocks.shift());
  for (const [, id, title] of html.matchAll(/<h[23] id="([^"]*)">(.*?)<a class="hlink"/g)) {
    if (!id || ids.has(id) || title.includes('<a ')) throw Error(`Invalid or duplicate heading "${id}" on ${slug}`);
    ids.add(id);
    headings.push({id, title:title.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"'), terms:namedTerms(blocks.shift() || '')});
  }
  const targets = [...(entry.related || []), ...Object.keys(entry.connections || {})];
  const links = new Set(targets.map(s => `${entry.mod.url}/${s}`));
  const references = new Set();
  const sectionsByURL = new Map();
  let current = '';
  for (const [, heading, link] of html.replace(/<aside class="service"[\s\S]*?<\/aside>/g, "").matchAll(/<h[23] id="([^"]*)"|<a href="([^"]+)"/g)) {
    if (heading) {
      current = '#' + heading;
      continue;
    }
    if (link.startsWith('#')) {
      if (!ids.has(link.slice(1))) throw Error(`Unknown anchor ${link} on ${slug}`);
    } else if (/^\/wiki\/[\w-]+\/[\w-]+(?:#[\w-]+)?$/.test(link)) {
      links.add(link);
      const url = link.split('#')[0];
      if (!sectionsByURL.has(url)) sectionsByURL.set(url, current);
    } else if (art.checkArticle(...link.split('#')) || trustedSource(link)) {
      references.add(link.replaceAll('&amp;', '&'));
    } else throw Error(`Invalid reference ${link} on ${slug}`);
  }
  return {html, headings, terms, links:[...links], references:[...references], sectionsByURL};
}

function trustedSource(href) {
  if (!/^https:\/\/(?:docs\.hoi4factory\.app\/|github\.com\/hoopsmc\/)/.test(href)) return false;
  const url = new URL(href);
  return url.origin === 'https://docs.hoi4factory.app' ||
    (url.origin === 'https://github.com' && /^\/hoopsmc\/[\w.-]+/.test(url.pathname));
}

export async function loadWiki(root, art) {
  const byURL = new Map();
  const books = [];
  for (const info of mods) {
    const mod = {...info, url:`/wiki/${info.key}`, entries:[], topics:new Map()};
    const dir = join(root, info.key);
    for (const file of (await readdir(dir)).filter(f => f.endsWith('.json')).sort()) {
      const rows = JSON.parse((await readFile(join(dir, file), 'utf8')).replace(/^\uFEFF/, ''));
      if (!Array.isArray(rows)) throw Error(`Expected an array in ${file}`);
      for (const row of rows) {
        if (row.body === undefined && typeof row.slug === 'string' && keyPattern.test(row.slug)) {
          row.body = (await readFile(join(dir, row.slug + '.md'), 'utf8')).trim();
        }
        validate(row);
        const url = `${mod.url}/${row.slug}`;
        if (byURL.has(url)) throw Error(`Duplicate Wiki entry ${url}`);
        const key = topicKey(row.category);
        if (!mod.topics.has(key)) mod.topics.set(key, {key, title:row.category, url:`${mod.url}/topics/${key}`, entries:[]});
        const topic = mod.topics.get(key);
        if (!key || topic.title !== row.category) throw Error(`Ambiguous topic ${row.category}`);
        const entry = {subtopic:info.key === 'zin' ? volumes[file] : undefined, ...row, mod, url, topic, back:[]};
        Object.assign(entry, prose(entry, art));
        if (entry.image) art.dimensions(art.poster(entry.image));
        topic.entries.push(entry);
        mod.entries.push(entry);
        byURL.set(url, entry);
      }
    }
    if (!mod.entries.length) throw Error(`Empty Wiki for ${mod.name}`);
    mod.topics = [...mod.topics.values()].sort((a,b) => a.title.localeCompare(b.title, 'en'));
    for (const group of [mod, ...mod.topics]) group.entries.sort((a,b) => a.title.localeCompare(b.title,'en',{numeric:true}));
    books.push(mod);
  }
  for (const e of byURL.values()) {
    for (const link of e.links) {
      const [url, anchor] = link.split('#');
      const target = byURL.get(url);
      if (!target || (anchor && !target.headings.some(h => h.id === anchor))) throw Error(`${e.url} links to missing entry or section ${link}`);
      if (target !== e && !target.back.includes(e)) target.back.push(e);
    }
    const all = [...new Set(e.links.map(link => byURL.get(link.split('#')[0])))].filter(x => x !== e);
    e.near = all.filter(t => t.mod !== e.mod || e.related?.includes(t.slug) || e.connections?.[t.slug]);
    if (!e.near.length) e.near = all.slice(0, 4);
  }
  return books;
}
