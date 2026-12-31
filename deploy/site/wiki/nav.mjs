// The tree of a mod (topic, group, article), the full index, group boxes and previous/next.
import { esc } from '../blog/blog.mjs';
import { letter } from './content.mjs';

export const slugKey = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'other';
const list = (items, render) => items.map(render).join('');
const ages = ['Before Aen', 'The First Age', 'The Second Age', 'The Third Age', 'The Fourth Age'];
const a = (e, current) => `<a href="${e.url}"${e === current ? ' aria-current="page"' : ''}>${esc(e.title)}</a>`;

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

/** Gives every topic its groups and every entry its group. */
export function arrange(mod) {
  // Chaos Redux events are grouped by the first cluster page that links to them.
  const cluster = new Map();
  for (const c of mod.entries.filter(e => e.category === 'Clusters')) {
    for (const link of c.links) {
      const url = link.split('#')[0];
      if (!cluster.has(url)) cluster.set(url, c.title);
    }
  }
  for (const topic of mod.topics) {
    let groups;
    if (mod.key === 'chaos-redux' && topic.key === 'events') {
      groups = byName(topic.entries, e => cluster.get(e.url) || 'Other events');
    } else if (topic.entries.some(e => e.subtopic)) {
      groups = byName(topic.entries, e => e.subtopic, topic.key === 'heroes' ? 3 : 0);
    } else groups = [];
    if (groups.length < 2) groups = topic.entries.length > 30 ? ranges(topic.entries) : [{name:'', entries:topic.entries}];
    topic.groups = groups.map(g => ({...g, key:g.name ? slugKey(g.name) : 'all', url:`${topic.url}${g.name ? '#g-' + slugKey(g.name) : ''}`}));
    for (const group of topic.groups) for (const e of group.entries) e.group = group;
    topic.ordered = topic.groups.flatMap(g => g.entries);
  }
}

export const tree = mod => mod.topics.map(t => [t.key, t.title, t.groups.map(g => [g.key, g.name, g.entries.map(e => [e.slug, e.title])])]);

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
    return `<li data-topic="${t.key}"${open ? ' class="open"' : ''}><a class="ttopic" href="${t.url}"${here === t.url ? ' aria-current="page"' : ''}>${esc(t.title)}<span>${t.entries.length}</span></a>${inner}</li>`;
  });
  return `<aside class="wside">
    <details class="wnav" open data-tree="${mod.url}/tree.json" data-mod="${mod.url}">
      <summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>Index</summary>
      <nav aria-label="${esc(mod.name)} index">
        <p class="whome"><a href="${mod.url}"${here === mod.url ? ' aria-current="page"' : ''}>${esc(mod.name)}</a></p>
        <p class="wall"><a href="${mod.url}/all-articles"${here === mod.url + '/all-articles' ? ' aria-current="page"' : ''}>All ${mod.entries.length.toLocaleString('en')} articles, A to Z</a></p>
        <ul class="wtree">${topics}</ul>
      </nav>
    </details>
  </aside>`;
}

export function fullIndex(mod) {
  const az = Object.groupBy([...mod.entries].sort((x, y) => x.title.localeCompare(y.title, 'en', {numeric:true})), e => letter(e.title));
  const names = items => `<ul>${list(items, e => `<li>${a(e)}</li>`)}</ul>`;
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
      ${list(Object.entries(az), ([l, items]) => `<section class="ixpart ixgroup" id="az-${l}"><h3>${l}</h3>${names(items)}</section>`)}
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
  const step = (x, label, cls) => x ? `<a class="${cls}" href="${x.url}"><small>${label}</small>${esc(x.title)}</a>` : '<span></span>';
  const bar = items.length > 1 ? `<nav class="wprev" aria-label="Previous and next">${step(items[i - 1], 'Previous', 'prev')}${step(items[i + 1], 'Next', 'next')}</nav>` : '';
  const box = items.length > 1 ? `<nav class="navbox" aria-label="${esc(groupTitle(e))}"><h2><a href="${e.group.url}">${esc(groupTitle(e))}</a></h2><ul>${list(items, x => `<li>${a(x, e)}</li>`)}</ul>
    <p>${list(e.mod.topics, t => `<a href="${t.url}">${esc(t.title)}</a>`)}</p></nav>` : '';
  return bar + box;
}
