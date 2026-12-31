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
    tiles: [
      ['How the chaos works', [C + 'chaos_meter_history.jpg'], 'The meter, the countdown and the conditions that decide what happens next.', ['campaign'], ['how-chaos-redux-works', 'chaos-meter', 'countdown']],
      ['Events', [C + 'portal-events.webp'], 'Every event, grouped by the cluster it belongs to.', ['events'], ['zombie-outbreak', 'holy-realm', 'soviet-collapse', 'independence-wave']],
      ['Evolutions', [C + 'abnormal_disaster_path.jpg'], 'How a running crisis turns into a worse one.', ['evolutions'], ['war-contagion', 'insurgency-evolutions', 'disaster-evolutions']],
      ['Clusters', [C + 'cluster_details.jpg'], 'Families of events that are drawn together.', ['clusters'], ['cluster-wars', 'cluster-peace', 'cluster-disasters']],
      ['Super events', [C + 'super_event_announcement.jpg'], 'Full screen announcements that mark turning points of the world.', [], ['super-events']],
      ['World ends', [], 'The ways a campaign can end for everyone.', [], ['world-endings']],
      ['Scenarios', [C + 'scenario_controls.jpg'], 'Prepared starts that begin in the middle of a crisis.', ['scenarios'], ['scenario-zombies', 'scenario-clones', 'scenario-soviets']],
      ['Settings', [C + 'settings_advanced.jpg'], 'Which events can fire, and how often.', [], ['settings', 'advanced-settings', 'event-log']],
      ['Chaos warfare', [C + 'chaos_warfare_doctrine.jpg'], 'A military doctrine branch for the wars the mod brings.', [], ['doctrine-research']]
    ]
  },
  tools: {
    wide: [T + 'cover.png'],
    start: ['modding-workflow', 'setup', 'campaign-design'],
    tiles: [],
    // One picture for each topic that has one of exactly itself. The others get a plain tile with their name.
    pictures: {
      'setup':['/blog/hoi4-agentic-setup/cover.jpg'], 'portraits':[T + 'portraits-game-ready.png'], 'blender-tools':['/blog/hoi4-blender-tools/scout-edges.webp'],
      'live-tools':['/blog/hoi4-live-tools/cover.jpg'], 'script-extender':['/blog/hoi4-script-extender/cover.jpg'], 'imagegen-mcp':['/blog/hoi4-imagegen/cover.jpg'],
      'agent-tools-mcp':['/blog/hoi4-agent-tools/loop-check.jpg'], 'kit-reference':[T + 'modding-kit.png'], 'chaosx-bot':[T + 'chaosx.png'], 'engine-accelerator':[T + 'accelerator.png']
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
function tile(art, {href, picture, title, meta, text, links, key}) {
  return `<section class="wtile">
    <a class="wpic${picture ? '' : ' plain'}" href="${href}" tabindex="-1" aria-hidden="true">${picture ? tilePicture(art, picture) : sign(key)}</a>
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
    return tile(art, {href:topics[0]?.url || chosen[0].url, picture:wishes.length ? best([...chosen, ...entries], wishes) : undefined, key:title === 'World ends' ? 'disasters' : undefined, title, meta:entries.length ? n(entries.length) : '', text, links:chosen});
  });
  if (!p.tiles.length) tiles = mod.topics.map(t => tile(art, {href:t.url, picture:p.pictures[t.key]?.find(s => art.has(s)), title:t.title, meta:n(t.entries.length), key:t.key, text:p.texts[t.key] || t.entries[0].summary, links:t.entries.slice(0, 4)}));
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
  const pictures = {zin:P + 'door.webp', 'chaos-redux':C + 'cover.png', tools:T + 'cover.png'};
  // Each selected article with a 16:9 picture of exactly its subject.
  const featured = [['zin', 'magic', P + 'magic.webp'], ['zin', 'heroes', P + 'heroes.webp'], ['zin', 'sieges', P + 'towers.webp'],
    ['chaos-redux', 'super-events', C + 'super_event_announcement.jpg'], ['chaos-redux', 'scenarios', C + 'scenario_controls.jpg'], ['tools', 'setup', T + 'setup.png']]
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
  return `<a class="wcard${/\/heroes\//.test(src || '') ? ' tall' : ''}" href="${e.url}">${src ? marked(art.img(src, '')) : ''}<span>${note ? `<small>${esc(note)}</small>` : ''}<strong>${esc(e.title)}</strong><em>${esc(e.summary)}</em></span></a>`;
};

export function topicPage(mod, topic, art) {
  const groups = topic.groups;
  // Countries with flags read as a compact register, not as 579 boxes of text.
  const flags = entries => entries.filter(e => e.image && !wide(art, e.image)).length * 2 >= entries.length;
  const section = g => {
    const pictured = g.entries.filter(e => e.image && wide(art, e.image));
    // A list with few pictures reads better as text than as a row with holes in it.
    const asCards = pictured.length * 2 >= g.entries.length;
    const body = asCards
      ? `<div class="cards">${list(g.entries, e => card(art, e))}</div>`
      : flags(g.entries)
      ? `<ul class="flaglist">${list(g.entries, e => `<li><a href="${e.url}">${e.image ? art.img(e.image, '') : ''}<span>${esc(e.title)}</span></a></li>`)}</ul>`
      : `<ul class="textlist">${list(g.entries, e => `<li><a href="${e.url}">${e.icon ? art.img(e.icon, '') : ''}<strong>${esc(e.title)}</strong><span>${esc(e.summary)}</span></a></li>`)}</ul>`;
    return g.name ? `<section class="lgroup" id="g-${g.key}"><h2>${esc(g.name)}<span>${g.entries.length}</span></h2>${body}</section>` : body;
  };
  return `<h1>${esc(topic.title)}</h1><p class="wlead">${n(topic.entries.length)} ${topic.entries.length === 1 ? 'article' : 'articles'} in the ${esc(mod.name)} wiki${groups.length > 1 ? ` in ${groups.length} groups` : ''}.</p>
    ${groups.length > 1 ? `<nav class="chips" aria-label="Groups">${list(groups, g => `<a href="#g-${g.key}">${esc(g.name)}<span>${g.entries.length}</span></a>`)}</nav>` : ''}
    ${list(groups, section)}`;
}
