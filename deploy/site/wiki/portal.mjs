// The start page, one portal for each mod and the lists of each topic.
import { esc } from '../blog/blog.mjs';
import { whole } from '../whole.mjs';
import { sign } from './nav.mjs';

const list = (items, render) => items.map(render).join('');
const n = x => x.toLocaleString('en');
const arrow = '<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
const Z = '/img/wiki/zin/', P = '/img/wiki/zin/portal/', C = '/img/wiki/chaos-redux/', T = '/img/wiki/tools/', B = '/blog/how-zin-is-built/';

// Each tile: title, pictures to try, one sentence, topic keys (counted and linked), chosen articles.
export const portals = {
  zin: {
    wide: [P + 'parim.webp'],
    start: ['how-zin-plays', 'tutorial', 'lore-aoaz', 'lore-ages'],
    // Read in this order on the first evening of a campaign.
    first: ['install-zin', 'choosing-a-realm', 'first-days', 'tutorial', 'top-bar', 'counsel', 'spell-bar', 'towers', 'war-table', 'reign-end', 'heroes', 'problems', 'glossary', 'for-hoi4-players'],
    tiles: [
      ['How it plays', [P + 'play.webp'], 'Court, economy, supply and the other systems of a campaign.', ['gameplay', 'tutorial'], ['how-zin-plays', 'tutorial', 'economy']],
      ['Heroes', [P + 'heroes.webp'], 'Named champions who lead hosts and hunt great enemies.', ['heroes'], ['heroes', 'hero-golden-king', 'hero-corin-aurar']],
      ['Magic', [P + 'magic.webp'], 'Schools, rune signs and battlefield strikes, each with its price.', ['spells'], ['magic', 'runes', 'strike-fireball']],
      ['Armies', [P + 'armies.webp'], 'What can be raised, what it costs and how it fights.', ['units'], ['units', 'unit-levy', 'armies']],
      ['Towers and sieges', [P + 'towers.webp'], 'Watch crews, named towers and the taking of walled places.', ['towers'], ['towers', 'sieges', 'tower-bowmen']],
      ['Great enemies and hunts', [P + 'enemies.webp'], 'Titans, dragons and beasts that no line of foot can hold.', ['encounters'], ['bosses', 'boss-roka', 'boss-dragon-of-the-mountain']],
      ['Realms', [P + 'realms.webp'], 'Every country on the map, with its people, faith and overlord.', ['realms'], ['realm-aenor', 'realm-lerendor', 'realm-coldor']],
      ['Peoples', [P + 'peoples.webp'], 'Men, elves, dwarves, orcs and the great folk.', ['peoples-and-origins'], ['lore-men', 'lore-forest-elves', 'lore-dragons']],
      ['Places', [P + 'places.webp'], 'Lands, cities, mountains and seas of Aoaz.', ['places'], ['lore-aoaz', 'lore-parim', 'lore-great-wall']],
      ['History and legends', [P + 'history.webp'], 'Four ages of the continent, its tales and its gods.', ['history', 'legends', 'mythology'], ['lore-ages', 'lore-aen', 'lore-volgan']],
      ['Comics', [P + 'comics.webp'], 'The illustrated openings shown when a realm is chosen.', ['comics'], ['comics', 'comics-aenor-1748', 'comics-coldor-1748']],
      ['Great disasters', [P + 'disasters.webp'], 'Blows of land, sea and sky, announced before they fall.', ['disasters'], ['great-disasters', 'disaster-drought', 'disaster-hard-winter']]
    ]
  },
  'chaos-redux': {
    wide: [C + 'cover.png'],
    start: ['how-chaos-redux-works', 'settings', 'event-log', 'chaos-meter'],
    // Columns of the picture tiles and of the sign tiles.
    columns: [4, 4],
    tiles: [
      ['Events', [C + 'art/zombie-outbreak.webp'], 'Every event, grouped by the cluster it belongs to.', ['events'], ['zombie-outbreak', 'holy-realm', 'soviet-collapse']],
      ['Clusters', [C + 'art/natural-disasters.webp'], 'Families of events that are drawn together.', ['clusters'], ['cluster-wars', 'cluster-peace', 'cluster-disasters']],
      ['Super events', [C + 'art/super-event-death.webp'], 'Full screen announcements that mark turning points of the world.', [], ['super-events', 'death']],
      ['World ends', [C + 'art/asteroid-incoming.webp'], 'The ways a campaign can end for everyone.', [], ['world-endings', 'scenario-fury', 'scenario-hunger']],
      ['How the chaos works', [], 'The meter, the countdown and what happens next.', ['campaign'], ['how-chaos-redux-works', 'chaos-meter', 'countdown'], 'campaign'],
      ['Evolutions', [], 'How a running crisis turns into a worse one.', ['evolutions'], ['war-contagion', 'insurgency-evolutions', 'disaster-evolutions'], 'evolutions'],
      ['Scenarios', [], 'Prepared starts in the middle of a crisis.', ['scenarios'], ['scenario-zombies', 'scenario-clones', 'scenario-soviets'], 'scenarios'],
      ['Settings', [], 'Which events can fire, and how often.', [], ['settings', 'advanced-settings', 'event-log'], 'setup'],
      ['Chaos warfare', [], 'A military doctrine branch for the wars the mod brings.', [], ['doctrine-research'], 'units']
    ]
  },
  tools: {
    wide: [T + 'cover.png'],
    start: ['modding-workflow', 'setup', 'campaign-design'],
    columns: [4, 3],
    tiles: [],
    // One picture for each topic that has one of exactly itself. The others get a plain tile with their name.
    pictures: {
      'blender-tools':[T + 'blender-model.webp'], 'imagegen-mcp':['/blog/hoi4-imagegen/cover.jpg'],
      'portraits':[T + 'portraits-game-ready.png'], 'script-extender':['/blog/hoi4-script-extender/cover.jpg']
    },
    // What the whole topic holds, so that one article never stands for it.
    texts: {
      'start-here':'How a mod idea becomes a design and how a change is made and checked.',
      'products':'Every tool of the suite, what it does and how to get it.',
      'setup':'Creating or importing a mod, choosing clients and tools, updating, repairing and the web edition.',
      'agent-tools-mcp':'Offline reading, writing, checking and previewing of countries, focus trees, events, windows, maps, technology and assets.',
      'blender-tools':'Importing, editing, checking and exporting HOI4 models and animations, in Blender or from a script.',
      'chaosx-bot':'The Discord bot for modding questions, previews, documentation, ideas and defect reports.',
      'engine-accelerator':'Speeding up the running game, with its profiles, correctness checks and release form.',
      'imagegen-mcp':'Making icons, portraits, flags and window art, from the request to the installed file.',
      'kit-reference':'The skills, specialist agents, game reference, memory and workflows the kit gives a coding agent.',
      'linux-mcp':'Reading the running game on Linux.',
      'live-tools':'An agent plays and tests a campaign in the running game.',
      'native-mcp':'Reading and ordering economy, research, politics, armies, navies, air forces and the map in the running game.',
      'portraits':'Turning photos and descriptions into game portraits with ComfyUI.',
      'script-extender':'New abilities for mods: effects, map changes, light and weather, window rules and own modules.',
      'windows-mcp':'Screen, input, time, pop-ups and campaign actions for an agent playing on Windows.'
    }
  }
};

const wide = (art, src) => { const [w] = art.dimensions(art.poster(src)); return w >= 160; };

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
// A tile with a picture, or with a sign beside its name. Heading, sentence and links start level across a row.
function tile(art, {href, picture, title, meta, text, links, key}) {
  return `<section class="wtile${picture ? '' : ' signed'}">
    ${picture ? `<a class="wpic" href="${href}" tabindex="-1" aria-hidden="true">${tilePicture(art, picture)}</a>` : ''}
    <div class="wtbody"><h3><a href="${href}">${picture ? '' : sign(key)}${esc(title)}</a>${meta ? `<span>${meta}</span>` : ''}</h3><p>${esc(text)}</p>
    <ul>${list(links, e => `<li><a href="${e.url}">${esc(e.name)}</a></li>`)}</ul></div>
  </section>`;
}

// Picture tiles and sign tiles stand in their own rows. A tile with one link would end half empty, so it becomes a line of links.
function tileRows(art, items, columns) {
  const pictured = items.filter(x => x.picture);
  const signed = items.filter(x => !x.picture && x.links.length > (columns ? 2 : 0));
  const rest = items.filter(x => !pictured.includes(x) && !signed.includes(x));
  const grid = (set, cols) => set.length ? `<div class="tiles${cols ? ' cols' + cols : ''}">${list(set, x => tile(art, x))}</div>` : '';
  return grid(pictured, columns?.[0]) + grid(signed, columns?.[1]) +
    (rest.length ? `<p class="walso"><strong>More topics</strong>${list(rest, x => `<a href="${x.href}">${esc(x.title)}</a>`)}</p>` : '');
}

export function portal(mod, art, atlas, updates) {
  const p = portals[mod.key];
  const {get, best} = makeHelpers(mod, art);
  const topic = key => mod.topics.find(t => t.key === key);
  let items = p.tiles.map(([title, wishes, text, keys, picks, key]) => {
    const topics = keys.map(topic).filter(Boolean);
    const entries = topics.flatMap(t => t.entries);
    const chosen = get(picks);
    if (!entries.length && !chosen.length) return;
    return {href:topics[0]?.url || chosen[0].url, picture:wishes.length ? best([...chosen, ...entries], wishes) : undefined, key, title, meta:entries.length ? n(entries.length) : '', text, links:chosen};
  }).filter(Boolean);
  if (!p.tiles.length) items = mod.topics.map(t => ({href:t.url, picture:p.pictures[t.key]?.find(s => art.has(s)), title:t.title, meta:n(t.entries.length), key:t.key, text:p.texts[t.key] || t.entries[0].summary, links:t.entries.slice(0, 4)}));
  const banner = p.wide.find(s => art.has(s));
  const world = atlas?.[mod.key];
  return `<header class="whero${mod.key === 'zin' ? '' : ' contain'}">${art.img(banner, '', false)}
      <div><span class="eyebrow">${esc(mod.build)}</span><h1>${esc(mod.name)}</h1><p>${esc(mod.text)}</p></div></header>
    <nav class="starthere" aria-label="Start here"><strong>Start here</strong>${list(get(p.start), e => `<a href="${e.url}">${esc(e.title)} ${arrow}</a>`)}<a href="${mod.url}/all-articles">All ${n(mod.entries.length)} articles ${arrow}</a></nav>
    ${p.first ? `<section class="firstrun"><h2>First evening</h2><ol>${list(get(p.first), e => `<li><a href="${e.url}">${esc(e.title)}</a></li>`)}</ol></section>` : ''}
    ${world && art.has(world.image) ? `<a class="world" href="${world.url}">${art.img(world.image, world.alt)}<span><strong>The world map</strong>Zoom into the lands and open any realm ${arrow}</span></a>` : ''}
    <h2 class="sr">Main topics</h2>${tileRows(art, items, p.columns)}
    {{>discord}}
    ${updates}${mod.key === 'zin' ? `<p><a class="wopen" href="/blog/how-zin-is-built">ZIN development ${arrow}</a></p>` : ''}`;
}

export function start(books, art, updates) {
  const pictures = {zin:P + 'door.webp', 'chaos-redux':C + 'cover.png', tools:T + 'cover.png'};
  // Each selected article with a picture of exactly its subject. A row holds pictures of one shape.
  const featured = [['zin', 'magic', P + 'magic.webp'], ['zin', 'heroes', P + 'heroes.webp'], ['zin', 'sieges', P + 'towers.webp'],
    ['chaos-redux', 'zombie-outbreak', C + 'art/zombie-outbreak.webp'], ['chaos-redux', 'natural-disasters', C + 'art/natural-disasters.webp'], ['chaos-redux', 'asteroid-incoming', C + 'art/asteroid-incoming.webp']]
    .map(([m, s, picture]) => [books.find(b => b.key === m)?.entries.find(e => e.slug === s), picture]).filter(([e]) => e);
  return `<div class="doors">${list(books, m => `<section class="door ${m.key}">
      <a class="dpic" href="${m.url}" tabindex="-1" aria-hidden="true">${art.img(pictures[m.key] || m.image, '', false)}</a>
      <div><h2><a href="${m.url}">${art.img(m.image, '', false)}${esc(m.name)}</a></h2><p>${esc(m.text)}</p>
      <ul>${list([...m.topics].sort((x, y) => y.entries.length - x.entries.length).slice(0, 6), t => `<li><a href="${t.url}">${esc(t.title)}<span>${t.entries.length}</span></a></li>`)}</ul>
      <p class="dgo"><a href="${m.url}">Enter ${arrow}</a><a href="${m.url}/all-articles">All ${n(m.entries.length)} articles</a></p></div>
    </section>`)}</div>
    <section class="wsection"><h2>Selected articles</h2><div class="cards featured">${list(featured, ([e, picture]) => card(art, e, e.mod.name, art.has(picture) ? picture : undefined))}</div></section>
    ${updates}`;
}

export const card = (art, e, note = '', picture) => {
  const src = picture ? art.small(picture) : e.image && wide(art, e.image) ? art.small(e.image) : e.icon;
  return `<a class="wcard${e.category === 'Heroes' && /\/heroes\//.test(src || '') ? ' tall' : ''}" href="${e.url}">${src ? marked(art.img(src, '')) : ''}<span>${note ? `<small>${esc(note)}</small>` : ''}<strong>${esc(e.name)}</strong><em>${esc(e.summary)}</em></span></a>`;
};

export function topicPage(mod, topic, art) {
  const groups = topic.groups;
  // Countries with flags read as a compact register, not as 579 boxes of text.
  const flags = entries => entries.filter(e => e.image && art.dimensions(art.poster(e.image))[0] < 100).length * 2 >= entries.length;
  const section = g => {
    const all = g.entries.filter(e => e.image && wide(art, e.image));
    // Paintings lead a group of events, the small event pictures of the game follow.
    const painted = e => e.image.includes('/art/');
    const pictured = topic.key === 'events' ? [...all.filter(painted), ...all.filter(e => !painted(e))] : all;
    const asCards = pictured.length > 0;
    // Entries without a picture follow the cards as text, so no card stands empty beside a picture.
    const rows = asCards ? g.entries.filter(e => !pictured.includes(e)) : g.entries;
    const rest = !rows.length ? '' : flags(rows)
      ? `<ul class="flaglist">${list(rows, e => `<li><a href="${e.url}">${e.image ? art.img(e.image, '') : ''}<span>${esc(e.name)}</span></a></li>`)}</ul>`
      : `<ul class="textlist">${list(rows, e => `<li><a href="${e.url}">${e.icon ? art.img(e.icon, '') : ''}<strong>${esc(e.name)}</strong><span>${esc(e.summary)}</span></a></li>`)}</ul>`;
    const body = (asCards ? `<div class="cards">${list(pictured, e => card(art, e))}</div>` : '') + rest;
    return g.name && groups.length > 1 ? `<section class="lgroup" id="g-${g.key}"><h2>${esc(g.name)}<span>${g.entries.length}</span></h2>${body}</section>` : body;
  };
  return `<h1>${esc(topic.title)}</h1><p class="wlead">${n(topic.entries.length)} ${topic.entries.length === 1 ? 'article' : 'articles'} in the ${esc(mod.name)} wiki${groups.length > 1 ? ` in ${groups.length} groups` : ''}.</p>
    ${groups.length > 1 ? `<nav class="chips" aria-label="Groups">${list(groups, g => `<a href="#g-${g.key}">${esc(g.name)}<span>${g.entries.length}</span></a>`)}</nav>` : ''}
    ${list(groups, section)}`;
}
