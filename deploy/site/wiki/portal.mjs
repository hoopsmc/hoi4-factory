// The start page, one portal for each mod and the lists of each topic.
import { esc } from '../blog/blog.mjs';
import { whole } from '../whole.mjs';

const list = (items, render) => items.map(render).join('');
const n = x => x.toLocaleString('en');
const arrow = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
const Z = '/img/wiki/zin/', P = '/img/wiki/zin/portal/', C = '/img/wiki/chaos-redux/', T = '/img/wiki/tools/', B = '/blog/how-zin-is-built/';

// Each tile: title, pictures to try, one sentence, topic keys (counted and linked), chosen articles.
export const portals = {
  zin: {
    wide: [Z + 'comics-aenor-1748.png'],
    start: ['how-zin-plays', 'tutorial', 'lore-aoaz', 'lore-ages'],
    tiles: [
      ['How it plays', [B + 'realm.webp'], 'Court, economy, supply and the other systems of a campaign.', ['gameplay', 'tutorial'], ['how-zin-plays', 'tutorial', 'economy']],
      ['Heroes', [P + 'heroes.webp'], 'Named champions who lead hosts and hunt great enemies.', ['heroes'], ['heroes', 'hero-golden-king', 'hero-corin-aurar']],
      ['Magic', [P + 'magic.webp'], 'Schools, rune signs and battlefield strikes, each with its price.', ['spells'], ['magic', 'runes', 'strike-fireball']],
      ['Armies', [P + 'armies.webp'], 'What can be raised, what it costs and how it fights.', ['units'], ['units', 'unit-levy', 'armies']],
      ['Towers and sieges', [P + 'towers.webp'], 'Watch crews, named towers and the taking of walled places.', ['towers'], ['towers', 'sieges', 'tower-bowmen']],
      ['Great enemies and hunts', [B + 'giant.webp'], 'Titans, dragons and beasts that no line of foot can hold.', ['encounters'], ['bosses', 'boss-roka', 'boss-dragon-of-the-mountain']],
      ['Realms', [P + 'realms.webp'], 'Every country on the map, with its people, faith and overlord.', ['realms'], ['realm-aenor', 'realm-lerendor', 'realm-coldor']],
      ['Peoples', [P + 'peoples.webp'], 'Men, elves, dwarves, orcs and the great folk.', ['peoples-and-origins'], ['lore-men', 'lore-forest-elves', 'lore-dragons']],
      ['Places', [P + 'places.webp'], 'Lands, cities, mountains and seas of Aoaz.', ['places'], ['lore-aoaz', 'lore-parim', 'lore-great-wall']],
      ['History and legends', [P + 'history.webp'], 'Four ages of the continent, its tales and its gods.', ['history', 'legends', 'mythology'], ['lore-ages', 'lore-aen', 'lore-volgan']],
      ['Comics', [Z + 'comics-coldor-1748.png'], 'The illustrated openings shown when a realm is chosen.', ['comics'], ['comics', 'comics-aenor-1748', 'comics-coldor-1748']],
      ['Great disasters', [Z + 'disasters/quake.png'], 'Blows of land, sea and sky, announced before they fall.', ['disasters'], ['great-disasters', 'disaster-drought', 'disaster-hard-winter']]
    ]
  },
  'chaos-redux': {
    wide: [C + 'card.jpg', C + 'cover.png'],
    start: ['how-chaos-redux-works', 'settings', 'event-log', 'chaos-meter'],
    tiles: [
      ['How the chaos works', [], 'The meter, the countdown and the conditions that decide what happens next.', ['campaign'], ['how-chaos-redux-works', 'chaos-meter', 'countdown']],
      ['Events', [], 'Every event, grouped by the cluster it belongs to.', ['events'], ['zombie-outbreak', 'holy-realm', 'soviet-collapse', 'independence-wave']],
      ['Evolutions', [], 'How a running crisis turns into a worse one.', ['evolutions'], ['war-contagion', 'insurgency-evolutions', 'disaster-evolutions']],
      ['Clusters', [], 'Families of events that are drawn together.', ['clusters'], ['cluster-wars', 'cluster-peace', 'cluster-disasters']],
      ['World ends', [], 'The ways a campaign can end for everyone.', [], ['world-endings', 'super-events']],
      ['Scenarios', [], 'Prepared starts that begin in the middle of a crisis.', ['scenarios'], ['scenario-zombies', 'scenario-clones', 'scenario-soviets']],
      ['Settings', [], 'Which events can fire, and how often.', [], ['settings', 'advanced-settings', 'event-log']]
    ]
  },
  tools: {
    wide: [T + 'cover.png'],
    start: ['modding-workflow', 'setup', 'campaign-design'],
    tiles: []
  }
};

const wide = (art, src) => { const [w] = art.dimensions(art.poster(src)); return w >= 200; };

export function makeHelpers(mod, art) {
  const bySlug = new Map(mod.entries.map(e => [e.slug, e]));
  const get = slugs => slugs.map(s => bySlug.get(s)).filter(Boolean);
  // The best picture of a set: an explicit one first, then the widest of its entries.
  const best = (entries, wishes = []) => wishes.find(s => art.has(s)) || entries.map(e => e.art).find(Boolean) ||
    entries.filter(e => e.image && wide(art, e.image)).sort((x, y) => art.dimensions(art.poster(y.image))[0] - art.dimensions(art.poster(x.image))[0])[0]?.image;
  return {bySlug, get, best};
}

const marked = img => img.replace('<img ', '<img data-whole ');
// A tile fills its frame only with a picture cut for that shape. Any other one is shown whole.
function tilePicture(art, src) {
  const [w, h] = art.dimensions(art.poster(src));
  const img = art.img(art.small(src), '');
  return whole(src) || Math.abs(w / h / (16 / 9) - 1) > 0.08 ? marked(img) : img;
}
function tile(art, {href, picture, title, meta, text, links}) {
  return `<section class="wtile">
    <a class="wpic${picture ? '' : ' plain'}" href="${href}" tabindex="-1" aria-hidden="true">${picture ? tilePicture(art, picture) : `<span>${esc(title)}</span>`}</a>
    <div class="wtbody"><h3><a href="${href}">${esc(title)}</a>${meta ? `<span>${meta}</span>` : ''}</h3><p>${esc(text)}</p>
    ${links.length ? `<ul>${list(links, e => `<li><a href="${e.url}">${esc(e.title)}</a></li>`)}</ul>` : ''}</div>
  </section>`;
}

export function portal(mod, art, atlas, updates) {
  const p = portals[mod.key];
  const {get, best} = makeHelpers(mod, art);
  const topic = key => mod.topics.find(t => t.key === key);
  let tiles = p.tiles.map(([title, wishes, text, keys, picks]) => {
    const topics = keys.map(topic).filter(Boolean);
    const entries = topics.flatMap(t => t.entries);
    const chosen = get(picks);
    if (!entries.length && !chosen.length) return '';
    return tile(art, {href:topics[0]?.url || chosen[0].url, picture:best([...chosen, ...entries], wishes), title, meta:entries.length ? n(entries.length) : '', text, links:chosen});
  });
  if (!p.tiles.length) tiles = mod.topics.map(t => tile(art, {href:t.url, picture:best(t.entries), title:t.title, meta:n(t.entries.length), text:t.entries[0].summary, links:t.entries.slice(0, 4)}));
  const banner = p.wide.find(s => art.has(s));
  const world = atlas?.[mod.key];
  return `<header class="whero${mod.key === 'zin' ? '' : ' contain'}">${art.img(banner, '', false)}
      <div><span class="eyebrow">${esc(mod.build)}</span><h1>${esc(mod.name)}</h1><p>${esc(mod.text)}</p></div></header>
    <nav class="starthere" aria-label="Start here"><strong>Start here</strong>${list(get(p.start), e => `<a href="${e.url}">${esc(e.title)} ${arrow}</a>`)}<a href="${mod.url}/all-articles">All ${n(mod.entries.length)} articles ${arrow}</a></nav>
    ${world && art.has(world.image) ? `<a class="world" href="${world.url}">${art.img(world.image, world.alt)}<span><strong>The world map</strong>Zoom into the lands and open any realm ${arrow}</span></a>` : ''}
    <h2 class="sr">Main topics</h2><div class="tiles">${tiles.join('')}</div>
    ${updates}${mod.key === 'zin' ? `<p><a class="wopen" href="/blog/how-zin-is-built">ZIN development ${arrow}</a></p>` : ''}`;
}

export function start(books, art, updates) {
  const pictures = {zin:P + 'door.webp', 'chaos-redux':books.find(b => b.key === 'chaos-redux')?.card?.image || C + 'cover.png', tools:T + 'cover.png'};
  const featured = [['zin', 'hero-golden-king'], ['zin', 'boss-roka'], ['zin', 'lore-aen'], ['chaos-redux', 'zombie-outbreak'], ['chaos-redux', 'soviet-collapse'], ['tools', 'modding-workflow']]
    .map(([m, s]) => books.find(b => b.key === m)?.entries.find(e => e.slug === s)).filter(Boolean);
  return `<div class="doors">${list(books, m => `<section class="door ${m.key}">
      <a class="dpic" href="${m.url}" tabindex="-1" aria-hidden="true">${art.img(pictures[m.key] || m.image, '', false)}</a>
      <div><h2><a href="${m.url}">${art.img(m.image, '', false)}${esc(m.name)}</a></h2><p>${esc(m.text)}</p>
      <ul>${list([...m.topics].sort((x, y) => y.entries.length - x.entries.length).slice(0, 6), t => `<li><a href="${t.url}">${esc(t.title)}<span>${t.entries.length}</span></a></li>`)}</ul>
      <p class="dgo"><a href="${m.url}">Enter ${arrow}</a><a href="${m.url}/all-articles">All ${n(m.entries.length)} articles</a></p></div>
    </section>`)}</div>
    <section class="wsection"><h2>Selected articles</h2><div class="cards">${list(featured, e => card(art, e, e.mod.name))}</div></section>
    ${updates}`;
}

export const card = (art, e, note = '') => {
  const src = e.image && wide(art, e.image) ? art.small(e.image) : e.icon;
  return `<a class="wcard${/\/heroes\//.test(src || '') ? ' tall' : ''}" href="${e.url}">${src ? marked(art.img(src, '')) : ''}<span>${note ? `<small>${esc(note)}</small>` : ''}<strong>${esc(e.title)}</strong><em>${esc(e.summary)}</em></span></a>`;
};

export function topicPage(mod, topic, art) {
  const groups = topic.groups;
  const section = g => {
    const pictured = g.entries.filter(e => e.image && wide(art, e.image));
    // A list with few pictures reads better as text than as a row with holes in it.
    const asCards = pictured.length * 2 >= g.entries.length;
    const body = asCards
      ? `<div class="cards">${list(g.entries, e => card(art, e))}</div>`
      : `<ul class="textlist">${list(g.entries, e => `<li><a href="${e.url}">${e.icon ? art.img(e.icon, '') : ''}<strong>${esc(e.title)}</strong><span>${esc(e.summary)}</span></a></li>`)}</ul>`;
    return g.name ? `<section class="lgroup" id="g-${g.key}"><h2>${esc(g.name)}<span>${g.entries.length}</span></h2>${body}</section>` : body;
  };
  return `<h1>${esc(topic.title)}</h1><p class="wlead">${n(topic.entries.length)} ${topic.entries.length === 1 ? 'article' : 'articles'} in the ${esc(mod.name)} wiki${groups.length > 1 ? ` in ${groups.length} groups` : ''}.</p>
    ${groups.length > 1 ? `<nav class="chips" aria-label="Groups">${list(groups, g => `<a href="#g-${g.key}">${esc(g.name)}<span>${g.entries.length}</span></a>`)}</nav>` : ''}
    ${list(groups, section)}`;
}
