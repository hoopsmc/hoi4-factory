// The box beside an article: picture and the facts the entry carries.
import { esc } from '../blog/blog.mjs';

const list = (items, render) => items.map(render).join('');
const labels = {kind:'Kind', realm:'Realm', ruler:'Ruler', capital:'Capital', people:'People', school:'School', when:'When', lair:'Lair', year:'Year', overlord:'Overlord'};
const plain = html => html.replace(/<[^>]+>/g, '').trim();

const tableRow = /<tr>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/g;
// The table and the entry's own facts may name the same thing in two ways.
const same = label => ({'form of government':'government'})[label.toLowerCase()] || label.toLowerCase();

// Rows that stand in the box leave the table. A table left empty goes, and so does a heading over nothing else.
function withoutBoxed(html, boxed) {
  const table = html.match(/(<div class="fig[^"]*ptable">)?<table>[\s\S]*?<\/table>(<\/div>)?/)?.[0];
  if (!table || !/<th[^>]*>(Subject|Value)<\/th>/.test(table)) return html;
  const rest = table.replace(tableRow, (row, label) => boxed.has(same(plain(label))) ? '' : row);
  if (/<td/.test(rest)) return html.replace(table, () => rest);
  return html.replace(table, '').replace(/<h([23]) id="[^"]*">(?:(?!<\/h\1>)[\s\S])*<\/h\1>\s*(?=<h[23]|$)/g, '');
}

// Facts the article already states: its first two-column table, or a "Name: value" list.
function bodyFacts(html) {
  const table = html.match(/<table[\s\S]*?<\/table>/)?.[0] || '';
  let rows = [...table.matchAll(tableRow)].map(m => [plain(m[1]), m[2].trim()]);
  if (/<t[hd][^>]*>(Subject|Value)<\/t[hd]>/.test(table) === false) rows = [];
  if (!rows.length) {
    const items = html.match(/<h2 id="in-the-hall">[\s\S]*?<ul>([\s\S]*?)<\/ul>/)?.[1] || '';
    rows = [...items.matchAll(/<li>([^<:]{2,30}):\s*([\s\S]*?)<\/li>/g)].map(m => [m[1], m[2].trim()]);
  }
  return rows.slice(0, 9);
}

export function infobox(e, art, bySlug) {
  const media = e.media || {};
  // A value is plain text, or the slug of an entry, or a list of either.
  const value = v => Array.isArray(v) ? v.map(value).join(', ') : bySlug.has(v) ? `<a href="${bySlug.get(v).url}">${esc(bySlug.get(v).shown)}</a>` : esc(typeof v === 'number' ? v.toLocaleString('en') : String(v));
  const facts = [
    ...Object.entries(e.facts || {}).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [labels[k] || esc(k[0].toUpperCase() + k.slice(1).replace(/_/g, ' ')), value(v)]),
    ...bodyFacts(e.html)
  ];
  const seen = new Set();
  const rows = facts.filter(([k, v]) => v && !seen.has(same(k)) && seen.add(same(k)));
  const [w, h] = e.image ? art.dimensions(art.poster(e.image)) : [0, 1];
  const wideOnly = e.image && !rows.length && !e.media && w / h > 1.4;
  const picture = (src, alt) => src.endsWith('.svg') ? `<img src="${src}" alt="${esc(alt)}" width="320" height="220" loading="lazy">` : art.img(src, alt);
  // A small flag is shown at one and a half times its size. Stretched to the box it would blur.
  const main = !e.image || wideOnly ? '' : w < 200 ? `<figure class="iflag"><img src="${e.image}" alt="${esc(e.alt)}" width="${Math.round(w * (w < 100 ? 1.5 : 1))}" height="${Math.round(h * (w < 100 ? 1.5 : 1))}" decoding="async">${e.caption ? `<figcaption>${esc(e.caption)}</figcaption>` : ''}</figure>` : art.figure(e, false);
  const portrait = media.portrait ? `<figure class="iportrait">${picture(media.portrait.image, media.portrait.alt || e.title)}<figcaption>${esc(media.portrait.caption || '')}</figcaption></figure>` : '';
  const pictures = [['flag', 'Flag'], ['figure', 'On the field'], ['counter', 'Counter']].filter(([k]) => media[k] && media[k] !== e.image);
  const locator = media.locator && art.has(media.locator) ? `<figure class="ilocator">${picture(media.locator, `Where ${e.title} lies`)}<figcaption>${e.onMap ? `<a href="${e.onMap}">Show on the map</a>` : 'Where it lies'}</figcaption></figure>`
    : e.onMap ? `<p class="icat"><a href="${e.onMap}">Show on the map</a></p>` : '';
  const box = main || portrait || rows.length || pictures.length || locator ? `<aside class="infobox" aria-label="Facts about ${esc(e.title)}">
    <p class="ititle">${esc(e.name)}</p>${main}${portrait}
    ${pictures.length ? `<div class="ipics">${list(pictures, ([k, label]) => `<figure>${picture(media[k], `${label}: ${e.title}`)}<figcaption>${label}</figcaption></figure>`)}</div>` : ''}
    ${rows.length ? `<dl>${list(rows, ([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ''}
    ${locator}<p class="icat"><a href="${e.group.url}">${esc(e.group.name || e.topic.title)}</a></p>
  </aside>` : '';
  const lead = wideOnly ? art.figure(e, false) : '';
  const extra = [...(media.abilities || []).filter(p => p.image).map(p => ({image:p.image, alt:p.name, caption:p.name})), ...(e.gallery || [])];
  return {box, lead, html:box ? withoutBoxed(e.html, seen) : e.html, gallery:extra.length ? `<div class="gallery">${list(extra, g => `<figure>${picture(g.image, g.alt || g.caption || e.title)}<figcaption>${esc(g.caption || g.alt || '')}</figcaption></figure>`)}</div>` : ''};
}
