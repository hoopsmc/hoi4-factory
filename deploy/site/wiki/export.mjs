// Export the same public entries and referenced media as the site, without the site's HTML.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { loadWiki, pictures } from './content.mjs';
import { bundle, fingerprint } from './edition.mjs';

const [id, output] = process.argv.slice(2);
if (!id || !output) throw Error('Usage: node export.mjs <mod> <new directory>');
const dist = resolve(import.meta.dirname, '../dist');
const art = pictures(dist);
const mod = (await loadWiki(join(import.meta.dirname,'entries'), art)).find(m => m.key === id);
if (!mod) throw Error('Unknown mod');
const index = JSON.parse(await readFile(join(dist, 'wiki/index.json'), 'utf8'));
const edition = index.find(m => m.key === id);
const data = bundle(mod, art);
if (edition?.digest !== await fingerprint(data) || edition.digest !== await fingerprint(data, dist)) {
  throw Error('Source or built media changed. Rebuild the site before exporting');
}
const {entries,media} = data;
await mkdir(output);
for (const path of media) {
  const to = join(output, path);
  await mkdir(dirname(to), {recursive:true});
  await copyFile(join(dist, path), to);
}
await writeFile(join(output,'mod.json'), JSON.stringify({...edition, image:mod.image, alt:mod.alt, text:mod.text, media:[...media]}, null, 2) + '\n');
await mkdir(join(output,'entries',id), {recursive:true});
await writeFile(join(output,'entries',id,'articles.json'), JSON.stringify(entries,null,2) + '\n');
console.log(`${id}: ${entries.length} entries, ${media.length} media files`);
