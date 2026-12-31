import {readdirSync,readFileSync} from 'node:fs';
const es = readdirSync('.').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync(f)).map(e=>({...e,f})));
const pick = s => es.find(e=>e.slug===s);
for (const s of ['realm-aenor','realm-lerendor','hero-golden-king','hero-corin-aurar','unit-archers','strike-fireball','boss-roka','lore-aen','lore-aoaz','tower-bowmen','how-zin-plays','comics-gala-1748','disaster-drought','lore-great-wall']) { const e=pick(s); if(!e){console.log('MISSING',s);continue} console.log('=====',s,JSON.stringify(e).slice(0,1100)); }
const img={}; for(const e of es) if(e.image){const d=e.image.split('/').slice(0,-1).join('/'); img[d]=(img[d]||0)+1;} console.log(img);
