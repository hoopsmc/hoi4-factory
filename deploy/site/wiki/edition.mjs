import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Keep the portable source and the index tied to the same text and pictures.
export function bundle(mod, art) {
  const media = new Set([mod.image]);
  const entries = mod.entries.map(entry => {
    for (const [, path] of entry.html.matchAll(/(?:src|poster|data-gif)="(\/(?:img|blog)\/[^"]+)"/g)) media.add(path);
    if (entry.image) {
      media.add(entry.image);
      media.add(art.poster(entry.image));
    }
    for (const path of JSON.stringify([entry.icon,entry.art,entry.gallery,entry.media]).match(/\/(?:img|blog)\/[\w\/-]+\.(?:jpe?g|png|webp|gif|svg)/gi) || []) media.add(path);
    for (const path of [...media]) if (path.startsWith('/img/')) media.add(art.small(path));
    const {slug,title,titles,summary,body,category,subtopic,aliases,related,connections,image,alt,caption,updated,status,icon,art:wideArt,gallery,facts,media:pictures} = entry;
    return {slug,title,titles,summary,body,category,subtopic,aliases,related,connections,image,alt,caption,updated,status,icon,art:wideArt,gallery,facts,media:pictures};
  });
  const {key,name,build,revision,source,image,alt,text} = mod;
  return {key,name,build,revision,source,image,alt,text,entries,media:[...media].sort()};
}

export async function fingerprint(data, dist) {
  const hash = createHash('sha256').update(JSON.stringify(data));
  for (const asset of data.media) {
    const file = dist ? join(dist, asset) :
      join(import.meta.dirname, '..', asset.startsWith('/blog/') ? asset.replace('/blog/', '/blog/articles/') : 'src' + asset);
    hash.update(createHash('sha256').update(await readFile(file)).digest());
  }
  return hash.digest('hex');
}
