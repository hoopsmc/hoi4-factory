// The tree of a mod (topic, group, article), the full index, group boxes and previous/next.
import { readFileSync } from 'node:fs';
import { esc } from '../blog/blog.mjs';
import { letter } from './content.mjs';

export const slugKey = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
// Chaos Redux clusters hold only a third of the events, so the event list is grouped by kind.
const kind = new Map(Object.entries(JSON.parse(readFileSync(new URL('./chaos-redux-event-kinds.json', import.meta.url), 'utf8')))
  .flatMap(([name, slugs]) => slugs.map(slug => [slug, name])));
// What a ZIN player is doing decides the order of the gameplay and tutorial articles, a new one stands last until it is sorted in.
const play = JSON.parse(readFileSync(new URL('./zin-gameplay-groups.json', import.meta.url), 'utf8'));
const inPlayOrder = (key, entries) => {
  const left = new Map(entries.map(e => [e.slug, e]));
  const take = slugs => slugs.flatMap(slug => { const e = left.get(slug); left.delete(slug); return e ? [e] : []; });
  const groups = Object.entries(play[key]).map(([name, slugs]) => ({name, entries:take(slugs)}));
  return [...groups, {name:'More', entries:[...left.values()]}].filter(g => g.entries.length);
};
const list = (items, render) => items.map(render).join('');
const ages = ['Before Aen', 'The First Age', 'The Second Age', 'The Third Age', 'The Fourth Age'];
const a = (e, current, text = e.name) => `<a href="${e.url}"${e === current ? ' aria-current="page"' : ''}>${esc(text)}</a>`;

function ranges(entries) {
  const out = [];
  for (const e of entries) {
    const l = letter(e.title);
    let g = out.at(-1);
    if (!g || (g.entries.length >= 24 && g.to !== l)) out.push(g = {from:l, to:l, entries:[]});
    g.to = l;
    g.entries.push(e);
  }
  return out.map(g => ({name:g.from === g.to ? g.from : `${g.from} to ${g.to}`, entries:g.entries}));
}

function byName(entries, name, small) {
  const groups = new Map();
  for (const e of entries) {
    const key = name(e) || 'Other';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }
  if (small) {
    const other = [];
    for (const [key, items] of groups) if (items.length < small || key === 'Other') { other.push(...items); groups.delete(key); }
    if (other.length) groups.set(groups.size ? 'Other realms' : 'Other', other.sort((x, y) => x.title.localeCompare(y.title, 'en')));
  }
  // Ages keep their order in time, everything else goes by name with the rest last.
  const rank = k => ages.includes(k) ? ages.indexOf(k) : /^Other/.test(k) ? 1000 : /^Free/.test(k) ? -1 : 500;
  return [...groups].sort(([x], [y]) => rank(x) - rank(y) || x.localeCompare(y, 'en')).map(([name, entries]) => ({name, entries}));
}

// Topics follow what a reader asks first: play, then the world, then its past. Others keep their order by name.
const order = ['gameplay', 'tutorial', 'heroes', 'spells', 'units', 'towers', 'encounters', 'disasters', 'realms', 'peoples-and-origins', 'places', 'history', 'legends', 'mythology', 'comics',
  'campaign', 'events', 'evolutions', 'clusters', 'scenarios', 'start-here', 'products', 'setup'];
const rankOf = t => order.includes(t.key) ? order.indexOf(t.key) : order.length;

// A small sign for each topic, drawn on a 24 grid.
const signs = {
  gameplay:'M8 5l11 7-11 7z', tutorial:'M3 8l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5', heroes:'M4 18h16M5 15L4 7l5 4 3-6 3 6 5-4-1 8z',
  spells:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z', units:'M5 19L19 5M14 5h5v5M5 5l14 14M5 10V5h5', towers:'M6 21V9h12v12M6 9V4h3v2h6V4h3v5M10 21v-5h4v5',
  encounters:'M4 4c2 4 3 5 8 5s6-1 8-5c1 8-2 12-8 16C6 16 3 12 4 4zM9 12h1M14 12h1', disasters:'M13 2L5 14h6l-1 8 9-13h-6z',
  realms:'M5 21V3h13l-3 4 3 4H5', 'peoples-and-origins':'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 100-6M18 14c2 1 3 3 3 6',
  places:'M3 20l6-11 4 6 3-4 5 9z', history:'M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18', legends:'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9h5',
  campaign:'M12 3v2M5 5l2 2M19 5l-2 2M4 19h16M7 19a5 5 0 1110 0M12 12v3', events:'M6 4h12v16H6zM9 8h6M9 12h6M9 16h3', evolutions:'M4 18l6-6 4 4 6-10M15 6h5v5',
  clusters:'M7 10a3 3 0 100-6 3 3 0 000 6zM17 10a3 3 0 100-6 3 3 0 000 6zM12 20a3 3 0 100-6 3 3 0 000 6zM9 10l2 4M15 10l-2 4', scenarios:'M5 4l14 8-14 8z',
  'agent-tools-mcp':'M14 6a4 4 0 00-5 5l-6 6 4 4 6-6a4 4 0 005-5l-3 3-4-4z', 'blender-tools':'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', 'chaosx-bot':'M5 8h14v11H5zM12 4v4M9 13h1M14 13h1',
  'engine-accelerator':'M4 18a8 8 0 1116 0M12 18l4-6', 'imagegen-mcp':'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h1', 'kit-reference':'M4 8h16v12H4zM9 8V4h6v4M4 13h16',
  'live-tools':'M12 21a9 9 0 100-18 9 9 0 000 18zM10 8l6 4-6 4z', portraits:'M5 3h14v18H5zM12 12a3 3 0 100-6 3 3 0 000 6zM8 18c0-3 2-4 4-4s4 1 4 4', 'script-extender':'M9 4h4v3a2 2 0 104 0h3v5h-3a2 2 0 100 4h3v4H4v-6h3a2 2 0 100-4H4V7h5z',
  setup:'M12 3v10M8 9l4 4 4-4M4 17h16v4H4z', products:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', 'start-here':'M6 3v18M6 4h12l-3 4 3 4H6',
  'windows-mcp':'M3 4h18v13H3zM8 21h8M12 17v4', 'native-mcp':'M3 4h18v13H3zM8 21h8M12 17v4', 'linux-mcp':'M3 4h18v13H3zM7 9l3 3-3 3M12 15h5',
  mythology:'M12 4v2M12 18v2M4 12h2M18 12h2M12 8a4 4 0 100 8 4 4 0 000-8z', comics:'M3 5h8v14H3zM13 5h8v6h-8zM13 13h8v6h-8z'
};
export const sign = key => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="${signs[key] || 'M5 4h14v16H5zM9 9h6M9 13h6'}"/></svg>`;

/** Gives every topic its groups and every entry its group. */
export function arrange(mod) {
  // Inside its own group a realm needs no "(realm)". Mixed lists keep it where another article has the same name.
  const names = new Set(mod.entries.map(e => e.title));
  for (const e of mod.entries) {
    e.name = e.topic.key === 'realms' ? e.title.replace(/ \(realm\)$/, '') : e.title;
    e.shown = names.has(e.name) ? e.title : e.name;
  }
  mod.topics.sort((x, y) => rankOf(x) - rankOf(y) || x.title.localeCompare(y.title, 'en'));
  for (const topic of mod.topics) {
    let groups;
    if (mod.key === 'chaos-redux' && topic.key === 'events') {
      groups = byName(topic.entries, e => kind.get(e.url.split('/').at(-1)) || 'Other events');
    } else if (mod.key === 'zin' && play[topic.key]) {
      groups = inPlayOrder(topic.key, topic.entries);
    } else if (topic.entries.some(e => e.subtopic)) {
      groups = byName(topic.entries, e => e.subtopic, topic.key === 'heroes' ? 3 : 0);
    } else groups = [];
    if (groups.length < 2) groups = topic.entries.length > 30 ? ranges(topic.entries) : [{name:'', entries:topic.entries}];
    topic.groups = groups.map(g => ({...g, key:g.name ? slugKey(g.name) : 'all', url:`${topic.url}${g.name ? '#g-' + slugKey(g.name) : ''}`}));
    for (const group of topic.groups) for (const e of group.entries) e.group = group;
    topic.ordered = topic.groups.flatMap(g => g.entries);
  }
}

export const tree = mod => mod.topics.map(t => [t.key, t.title, t.groups.map(g => [g.key, g.name, g.entries.map(e => [e.slug, e.name])])]);

// Only the path to the present page is written into it. nav.js loads the rest from tree.json.
export function sidebar(mod, topic, entry, here) {
  const items = (group) => `<ul>${list(group.entries, e => `<li>${a(e, entry)}</li>`)}</ul>`;
  const topics = list(mod.topics, t => {
    const open = t === topic;
    let inner = '';
    if (open) {
      inner = t.groups.length === 1 && !t.groups[0].name ? items(t.groups[0]) : `<ul>${list(t.groups, g => {
        const on = entry && entry.group === g;
        return `<li data-group="${g.key}"${on ? ' class="open"' : ''}><a class="tgroup" href="${g.url}">${esc(g.name)}<span>${g.entries.length}</span></a>${on ? items(g) : ''}</li>`;
      })}</ul>`;
    }
    return `<li data-topic="${t.key}"${open ? ' class="open"' : ''}><a class="ttopic" href="${t.url}"${here === t.url ? ' aria-current="page"' : ''}>${sign(t.key)}<b>${esc(t.title)}</b><span>${t.entries.length}</span></a>${inner}</li>`;
  });
  return `<aside class="wside">
    <details class="wnav" open data-tree="${mod.url}/tree.json" data-mod="${mod.url}">
      <summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Index</summary>
      <nav aria-label="${esc(mod.name)} index">
        <p class="whome"><a href="${mod.url}"${here === mod.url ? ' aria-current="page"' : ''}>${esc(mod.name)}</a></p>
        <p class="wall"><a href="${mod.url}/all-articles"${here === mod.url + '/all-articles' ? ' aria-current="page"' : ''}>All ${mod.entries.length.toLocaleString('en')} articles, A to Z</a></p>
        <p class="wletters" aria-label="Jump to a letter">${list([...new Set(mod.entries.map(e => letter(e.title)))].sort(), l => `<a href="${mod.url}/all-articles#az-${l}">${l}</a>`)}</p>
        <p class="wfind"><input type="search" aria-label="Find an article in ${esc(mod.name)}" placeholder="Find an article" autocomplete="off" hidden></p>
        <ul class="wfound" hidden></ul>
        <ul class="wtree">${topics}</ul>
      </nav>
    </details>
  </aside>`;
}

export function fullIndex(mod) {
  const az = Object.groupBy([...mod.entries].sort((x, y) => x.title.localeCompare(y.title, 'en', {numeric:true})), e => letter(e.title));
  const names = (items, text = e => e.name) => `<ul>${list(items, e => `<li>${a(e, undefined, text(e))}</li>`)}</ul>`;
  return `<h1>All articles</h1>
    <p class="wlead">${mod.entries.length.toLocaleString('en')} articles of the ${esc(mod.name)} wiki, by topic and by name.</p>
    <div class="ixbar">
      <label><span class="sr">Filter the list</span><input type="search" id="ixfilter" placeholder="Type to filter the list" autocomplete="off"></label>
      <nav aria-label="Order"><a href="#by-topic">By topic</a><a href="#a-to-z">A to Z</a></nav>
      <output id="ixcount" aria-live="polite"></output>
    </div>
    <section id="by-topic" class="ix"><h2>By topic</h2>
      <p class="chips">${list(mod.topics, t => `<a href="#t-${t.key}">${esc(t.title)}<span>${t.entries.length}</span></a>`)}</p>
      ${list(mod.topics, t => `<section class="ixpart" id="t-${t.key}"><h3><a href="${t.url}">${esc(t.title)}</a></h3>${list(t.groups, g =>
        `<div class="ixgroup">${g.name ? `<h4>${esc(g.name)}</h4>` : ''}${names(g.entries)}</div>`)}</section>`)}
    </section>
    <section id="a-to-z" class="ix"><h2>A to Z</h2>
      <p class="chips">${list(Object.keys(az), l => `<a href="#az-${l}">${l}</a>`)}</p>
      ${list(Object.entries(az), ([l, items]) => `<section class="ixpart ixgroup" id="az-${l}"><h3>${l}</h3>${names(items, e => e.shown)}</section>`)}
    </section>`;
}

const groupTitle = (e) => {
  const {name} = e.group;
  const topic = e.topic.title;
  if (!name) return `All ${topic.toLowerCase()}`;
  if (e.topic.key === 'heroes') return name === 'Free heroes' || name === 'Other realms' ? `${name === 'Free heroes' ? name : 'Heroes of other realms'}` : `All heroes of ${name}`;
  if (e.topic.key === 'realms') return `All realms: ${name}`;
  return `${topic}: ${name}`;
};

export function neighbours(e) {
  const items = e.group.entries;
  const i = items.indexOf(e);
  const step = (x, label, cls) => x ? `<a class="${cls}" href="${x.url}"><small>${label}</small>${esc(x.name)}</a>` : '<span></span>';
  const bar = items.length > 1 ? `<nav class="wprev" aria-label="Previous and next">${step(items[i - 1], 'Previous', 'prev')}${step(items[i + 1], 'Next', 'next')}</nav>` : '';
  const box = items.length > 1 ? `<nav class="navbox" aria-label="${esc(groupTitle(e))}"><h2><a href="${e.group.url}">${esc(groupTitle(e))}</a></h2><ul>${list(items, x => `<li>${a(x, e)}</li>`)}</ul>
    <p>${list(e.mod.topics, t => `<a href="${t.url}">${esc(t.title)}</a>`)}</p></nav>` : '';
  return bar + box;
}
