// The atlas of ZIN's world: the block shown on /wiki/zin/map and in the Geography article.
// The pictures are drawn by tools/atlas and committed under src/img/wiki/zin/map.
import { copyFile, readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const img = '/img/wiki/zin/map';
export const mapText = 'The drawn map of Aoaz, the world of ZIN, with its realms, lands, peoples, roads and places. Zoom in, search a name and open its article.';

export function atlasBlock(inArticle) {
  const tag = inArticle ? 'h2' : 'h1';
  return `<section class="atlas${inArticle ? ' inline' : ''}" data-atlas="/wiki/zin/map.json" data-tiles="${img}">
  <div class="ahead"><${tag} id="map-of-aoaz">Map of Aoaz</${tag}>${inArticle ? '<a class="wopen" href="/wiki/zin/map">Full screen</a>' : '<a class="wopen" href="/wiki/zin/lore-aoaz">Geography of Aoaz</a>'}
  <a class="wopen" href="${img}/aoaz.webp">Whole map, 8192 pixels</a></div>
  <div class="aview"><img src="${img}/aoaz-web.webp" width="2000" height="1000" alt="Drawn map of Aoaz with its realms, mountains, forests, rivers and roads"${inArticle ? ' loading="lazy"' : ''}></div>
</section>`;
}

// The article's address and the name it has on the map. The map opens at a name after #.
export async function placesOnMap() {
  const { labels } = JSON.parse(await readFile(join(here, '../tools/atlas/map.json'), 'utf8'));
  return new Map(labels.filter(l => l.u).map(l => [l.u, l.n]).reverse());
}

export async function writeAtlas(dist) {
  const atlas = join(here, '../tools/atlas');
  const { w, h, k, style, labels, wide, realms, roads, peaks } = JSON.parse(await readFile(join(atlas, 'map.json'), 'utf8'));
  await mkdir(join(dist, 'wiki/zin'), { recursive: true });
  await writeFile(join(dist, 'wiki/zin/map.json'), JSON.stringify({ w, h, k, style, labels, wide, realms, roads, peaks }));
  for (const file of ['atlas.js', 'atlas.css']) await copyFile(join(here, file), join(dist, file));
  for (const face of ['name', 'text']) await copyFile(join(atlas, 'fonts', face + '.woff'), join(dist, `atlas-${face}.woff`));
}
