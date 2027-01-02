// Draws the atlas on a canvas: painted terrain tiles under realms, roads, marks and names drawn here.
const INK = '#403022', PAPER = '#f0e7d0', WATER = '#b0c4be';
const PIGMENT = ['168,74,56', '196,138,44', '108,130,62', '62,120,118', '84,98,148', '138,82,128', '150,108,70'];
const title = s => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

for (const root of document.querySelectorAll('[data-atlas]')) {
  if (!root.classList.contains('inline')) start(root);
  else {                                   // inside an article the page scrolls until the reader asks for the map
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'astart', textContent: 'Explore the map' });
    root.querySelector('.aview').append(b);
    b.onclick = () => { b.remove(); start(root); };
  }
}

async function start(root) {
  const view = root.querySelector('.aview');
  let M;
  try {
    [M] = await Promise.all([fetch(root.dataset.atlas).then(r => r.ok ? r.json() : Promise.reject(r.status)),
      document.fonts.load("14px 'Atlas Name'"), document.fonts.load("13px 'Atlas Text'")]);
  } catch { return; }                      // the still picture stays
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const canvas = el('canvas', { tabIndex: 0 });
  canvas.setAttribute('aria-label', 'Map of Aoaz. Arrow keys move, plus and minus zoom, zero shows the whole world.');
  const ctx = canvas.getContext('2d'), shot = document.createElement('canvas');
  const opt = { tint: 'realms', roads: true, places: true, names: true };

  // ---- data ----
  const box = ring => ring.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
  const trace = (path, pts, closed) => {   // corners rounded: the line runs through the middle of each step
    if (pts.length < 3) return;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const n = pts.length;
    path.moveTo(...(closed ? mid(pts[n - 1], pts[0]) : pts[0]));
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) path.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]));
    if (closed) path.closePath(); else path.lineTo(...pts[n - 1]);
  };
  const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  for (const r of M.realms) {
    r.path = new Path2D();
    for (const [, ring] of r.rings) trace(r.path, ring, true);
    r.box = box(r.rings.flatMap(x => x[1]));
  }
  const roads = M.roads.map(([level, pts]) => { const path = new Path2D(); if (pts.length < 3) { path.moveTo(...pts[0]); path.lineTo(...pts.at(-1)); } else trace(path, pts, false); return { level, path, box: box(pts) }; });

  const crags = new Path2D();                // realm borders and roads never run over a peak
  for (const p of M.peaks) { crags.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) crags.lineTo(p[i], p[i + 1]); crags.closePath(); }
  const under = document.createElement('canvas');

  // ---- the view: c is the world point in the middle, s screen pixels per map unit ----
  let W = 0, H = 0, dpr = 1, c = [M.w / 2, M.h / 2], s = 1, mark = null;
  const least = () => Math.min(W / M.w, H / M.h), most = 18;
  const bound = () => {
    s = clamp(s, least(), most);
    for (const [i, size, span] of [[0, M.w, W], [1, M.h, H]]) c[i] = span / s >= size ? size / 2 : clamp(c[i], span / s / 2, size - span / s / 2);
  };
  const toScreen = (x, y) => [(x - c[0]) * s + W / 2, (y - c[1]) * s + H / 2];
  const toWorld = (X, Y) => [(X - W / 2) / s + c[0], (Y - H / 2) / s + c[1]];
  const home = () => { s = Math.max(W / M.w, H / M.h); const p = M.labels.find(l => l.n === 'Parim'); c = W < H && p ? [p.x, p.y] : [M.w / 2, M.h / 2]; if (W < H) s = Math.max(W / M.w * 2.4, H / M.h); bound(); };

  // ---- tiles ----
  const tiles = new Map();
  const tile = name => {
    let t = tiles.get(name);
    if (!t) { t = new Image(); t.onload = () => draw(true); t.src = `${root.dataset.tiles}/${name}.webp`; tiles.set(name, t); }
    return t.complete && t.naturalWidth ? t : null;
  };
  function terrain(g) {
    g.fillStyle = WATER; g.fillRect(0, 0, W, H);
    const [x0, y0] = toScreen(0, 0);
    const base = tile('base'); if (base) g.drawImage(base, x0, y0, M.w * s, M.h * s);
    const z = s * dpr > 2.4 ? 2 : s * dpr > 1 ? 1 : 0; if (!z) return;
    const span = 512 / (2 * z), [a, b] = toWorld(0, 0), [d, e] = toWorld(W, H);
    for (let tx = Math.max(0, Math.floor(a / span)); tx < Math.min(M.w / span, d / span); tx++)
      for (let ty = Math.max(0, Math.floor(b / span)); ty < Math.min(M.h / span, e / span); ty++) {
        const t = tile(`t${z}_${tx}_${ty}`); if (!t) continue;
        const [X, Y] = toScreen(tx * span, ty * span); g.drawImage(t, X, Y, span * s + .6, span * s + .6);
      }
  }

  // ---- realms and roads ----
  function land(g) {
    const [a, b] = toWorld(0, 0), [d, e] = toWorld(W, H);
    const seen = q => q.box[0] < d && q.box[2] > a && q.box[1] < e && q.box[3] > b;
    g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-c[0], -c[1]); g.lineJoin = 'round';
    for (const r of M.realms) {
      if (!seen(r)) continue;
      const tone = opt.tint === 'realms' ? a2 => `rgba(${PIGMENT[r.c]},${a2})`
        : opt.tint === 'plain' ? null : a2 => `hsla(${hue(opt.tint === 'peoples' ? r.p : r.g)},55%,40%,${a2 * 1.6})`;
      if (tone) {
        g.fillStyle = tone(.13); g.fill(r.path, 'evenodd');
        if (opt.tint === 'realms' && (r.box[2] - r.box[0]) * s > 14) { g.save(); g.clip(r.path, 'evenodd'); g.strokeStyle = tone(.4); g.lineWidth = 2 * Math.min(7, 3 + s) / s; g.stroke(r.path); g.restore(); }
      }
      g.strokeStyle = 'rgba(92,56,44,.6)'; g.lineWidth = .8 / s; g.stroke(r.path);
    }
    if (opt.roads && s > .7) {
      g.strokeStyle = '#8c3e28'; g.lineWidth = 1.2 / s; g.setLineDash([5 / s, 4 / s]);
      const lowest = s < 1.5 ? 4 : s < 3 ? 3 : s < 6 ? 2 : 1;
      for (const r of roads) if (r.level >= lowest && seen(r)) g.stroke(r.path);
    }
    g.restore();
  }

  // ---- marks and names, never one on another ----
  let hits = [];
  const widths = new Map();
  const span = (g, ch) => { const k = g.font + ch; let w = widths.get(k); if (w === undefined) widths.set(k, w = g.measureText(ch).width); return w; };
  function names(g) {
    hits = [];
    const level = M.k.reduce((v, k, i) => s * 1.1 >= k ? i : v, 0), grow = s < .5 ? .8 : 1;
    const free = bs => bs.every(b => hits.every(h => h.boxes.every(o => b[0] >= o[2] || b[2] <= o[0] || b[1] >= o[3] || b[3] <= o[1])));
    g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
    for (const l of level ? M.labels : M.wide) {   // the whole world has its own calm set of names, as on the still
      const point = 'dx' in l;
      if (l.z > level || level > l.m || (point ? !opt.places : !opt.names && l.k !== 'sea')) continue;
      if (l.k === 'land' && opt.tint === 'peoples') continue;
      if (l.path) { along(g, l, free, level); continue; }
      const [X, Y] = toScreen(l.x, l.y);
      if (X < -250 || X > W + 250 || Y < -100 || Y > H + 100) continue;
      const [font, base, track] = M.style[l.k], size = base * grow * (l.f || 1);
      g.font = `${size}px 'Atlas ${font === 'name' ? 'Name' : 'Text'}'`;
      const soft = l.k === 'land';
      const colour = l.k === 'sea' ? '#2c4a5c' : soft ? 'rgba(96,68,50,.66)' : ['realm', 'great', 'famous', 'wall'].includes(l.k) ? '#6e2e22' : l.k === 'area' ? '#5c4a38' : INK;
      g.strokeStyle = PAPER; g.lineWidth = 3; g.fillStyle = colour;
      const letters = [...l.t], adv = letters.map(ch => span(g, ch) + track * size), total = adv.reduce((a, b) => a + b, 0) - track * size;
      if (point) {
        const x = X + l.dx * grow, y = Y + l.dy * grow + size * .62, b = [x, y - size * .5, x + total, y + size * .5];
        const mine = l.sign ? [b, [X - 4, Y - 4, X + 4, Y + 4]] : [b];
        if (!free([b])) continue;
        hits.push({ l, boxes: mine });
        if (l.sign) dot(g, l.k, X, Y, grow);
        g.textAlign = 'left'; g.strokeText(l.t, x, y); g.fillStyle = colour; g.fillText(l.t, x, y); g.textAlign = 'center';
        continue;
      }
      let run = -total / 2; const ca = Math.cos(l.a), sa = Math.sin(l.a), bend = l.bend || 0;
      const set = letters.map((ch, i) => {
        const t = run + (adv[i] - track * size) / 2; run += adv[i];
        const n = t / (total / 2 || 1), lift = -bend * total * (1 - n * n);
        return { ch, x: X + ca * t - sa * lift, y: Y + sa * t + ca * lift, turn: l.a + Math.atan(bend * 4 * n) };
      });
      const boxes = set.map(p => [p.x - size * .4, p.y - size * .45, p.x + size * .4, p.y + size * .45]);
      // on the smaller whole world a realm's name may step off a capital which has come closer
      const step = (level || !['great', 'realm'].includes(l.k) ? [0] : [0, -size, size, -size * 1.8]).find(d => free(boxes.map(b => [b[0], b[1] + d, b[2], b[3] + d])));
      if (step === undefined) continue;
      for (const p of set) p.y += step;
      hits.push({ l, boxes: boxes.map(b => [b[0], b[1] + step, b[2], b[3] + step]) });
      for (const p of set) {
        g.save(); g.translate(p.x, p.y); g.rotate(p.turn); if (l.k === 'sea') g.transform(1, 0, -.2, 1, 0, 0);
        if (l.k !== 'sea' && !soft) g.strokeText(p.ch, 0, 0);
        g.fillText(p.ch, 0, 0); g.restore();
      }
    }
  }
  // a name on a range, wood or water: bold letters along it, each with a pale rim. The name of a great range is
  // spread over the whole ridge, so that the peaks stand between and beside its letters (as draw.py paints it)
  const LOOK = { wall: [.07, true, 14], great: [.06, true, 13], mid: [.04, false, 12], hills: [.03, false, 11], wood: [.03, false, 11], water: [.03, false, 11], fen: [.03, false, 11], desert: [.08, false, 11] };
  function along(g, l, free, level) {
    const [track, spread, least] = LOOK[l.r];
    const p = l.path.map(([x, y]) => toScreen(x, y));
    if (p.every(([X, Y]) => X < -300 || X > W + 300 || Y < -300 || Y > H + 300)) return;
    const size = clamp(l.size * s * (spread ? .8 : 1), least, 34);
    g.font = `500 ${size}px 'Atlas Text'`;
    const letters = [...l.t], wide = letters.map(ch => span(g, ch)), plain = wide.reduce((a, b) => a + b, 0), gaps = Math.max(letters.length - 1, 1);
    const run = [0];
    for (let i = 1; i < p.length; i++) run.push(run[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const length = run.at(-1);
    let gap = track * size;
    if (l.r !== 'wall' && plain + gap * gaps > length * (!level ? 4 : l.r === 'great' ? 2 : 1.8)) return;     // not yet room on the thing: a closer view names it
    if (!level && l.reach && (plain + gap * gaps) / s > l.reach * 1.06) return;     // it would leave its land
    if (spread) gap = Math.max(gap, Math.min((length * .92 - plain) / gaps, size * 1.1));
    const adv = wide.map(w => w + gap), total = plain + gap * (letters.length - 1);
    const off = (length - total) / 2;
    // a point t pixels into the word, which is centred on the line and carried straight on past its ends
    const point = t => {
      t += off; let i = 0;
      while (i < p.length - 2 && run[i + 1] <= t) i++;
      const u = (t - run[i]) / (run[i + 1] - run[i] || 1);
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u];
    };
    const turn = t => { const h = Math.max(total / 14, 2), a = point(t - h), b = point(t + h); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
    // one box at every letter's place, so that nothing else is written between the letters either
    const steps = Math.max(Math.ceil(total / size), 2);
    const boxes = Array.from({ length: steps + 1 }, (_, i) => point(total * i / steps))
      .map(([X, Y]) => [X - size * .5, Y - size * .5, X + size * .5, Y + size * .5]);
    if (!free(boxes)) return;
    hits.push({ l, boxes });
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 32; i++) g.lineTo(...point(total * i / 32));
    g.strokeStyle = `rgba(249,242,222,${spread ? .24 : .42})`; g.lineWidth = size * 1.3; g.stroke();
    const colour = l.ink ? `rgb(${l.ink})` : '#4a140c';
    if (l.lead) {      // a water too small for its name: a line leads from it
      const [ax, ay] = toScreen(...l.lead), [bx, by] = toScreen(l.x, l.y);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by + (ay < by ? -.7 : .7) * size); g.lineWidth = 1.2; g.strokeStyle = colour; g.stroke();
      g.beginPath(); g.arc(ax, ay, 2.5, 0, 7); g.fillStyle = colour; g.fill();
    }
    let at = 0;
    const set = letters.map((ch, i) => { const t = at + (adv[i] - gap) / 2; at += adv[i]; return { ch, xy: point(t), a: turn(t) }; });
    const each = draw => { for (const c of set) { g.save(); g.translate(...c.xy); g.rotate(c.a); draw(c.ch); g.restore(); } };
    g.strokeStyle = PAPER; g.lineWidth = size * .34; each(ch => g.strokeText(ch, 0, 0));
    g.fillStyle = colour; g.strokeStyle = colour; g.lineWidth = size * .045;
    each(ch => { g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0); });
    g.restore();
  }
  function dot(g, kind, X, Y, grow) {
    const ring = (r, fill, width) => { g.beginPath(); g.arc(X, Y, r * grow, 0, 7); g.fillStyle = fill; g.fill(); if (width) { g.lineWidth = width; g.strokeStyle = INK; g.stroke(); } };
    g.save();
    if (kind === 'capital' || kind === 'seat') { ring(4.6, '#f6eed6', 1.3); ring(2, '#963022'); }
    else if (kind === 'famous') { g.beginPath(); for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) g.lineTo(X + dx, Y + dy); g.closePath(); g.fillStyle = '#963022'; g.fill(); g.stroke(); }
    else if (kind === 'city') { ring(3.2, '#f6eed6', 1.2); ring(1, INK); }
    else ring(2.3, INK);
    g.restore();
  }

  // ---- frames: while the map moves the last painting is slid and stretched, then painted again ----
  let queued = 0, settle = 0, painted = null, stale = true;
  // the neat line of the chart, over the realms which the world's edge cuts
  function edge(g) {
    const [x0, y0] = toScreen(0, 0), [x1, y1] = toScreen(M.w, M.h);
    for (const [off, color] of [[13, '#403022'], [11, '#ece0c4'], [4, '#403022'], [2.6, '#ece0c4']]) {
      const w = off * s;
      g.fillStyle = color;
      g.fillRect(x0, y0, x1 - x0, w); g.fillRect(x0, y1 - w, x1 - x0, w);
      g.fillRect(x0, y0, w, y1 - y0); g.fillRect(x1 - w, y0, w, y1 - y0);
    }
  }
  function paint() {
    painted = { c: [...c], s };
    shot.width = canvas.width; shot.height = canvas.height;
    const g = shot.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    terrain(g);
    under.width = canvas.width; under.height = canvas.height;
    const u = under.getContext('2d'); u.setTransform(dpr, 0, 0, dpr, 0, 0);
    land(u);
    u.globalCompositeOperation = 'destination-out';
    u.translate(W / 2, H / 2); u.scale(s, s); u.translate(-c[0], -c[1]); u.fill(crags);
    g.drawImage(under, 0, 0, W, H);
    edge(g);
    names(g); stale = false;
  }
  function frame() {
    queued = 0;
    if (stale) paint();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (painted.s === s && painted.c[0] === c[0] && painted.c[1] === c[1]) ctx.drawImage(shot, 0, 0, W, H);
    else {
      terrain(ctx);
      const k = s / painted.s, [X, Y] = toScreen(...painted.c);
      ctx.drawImage(shot, X - W * k / 2, Y - H * k / 2, W * k, H * k);
    }
    if (mark) { const [X, Y] = toScreen(...mark); ctx.beginPath(); ctx.arc(X, Y, 16, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#6d4aff'; ctx.stroke(); }
  }
  function draw(now) {
    if (now) stale = true;
    else { clearTimeout(settle); settle = setTimeout(() => draw(true), 110); }
    queued ||= requestAnimationFrame(frame);
  }
  function zoom(by, X = W / 2, Y = H / 2) {
    const at = toWorld(X, Y); s = clamp(s * by, least(), most);
    c = [at[0] - (X - W / 2) / s, at[1] - (Y - H / 2) / s]; bound(); draw();
  }
  function pan(dx, dy) { c = [c[0] - dx / s, c[1] - dy / s]; bound(); draw(); }

  // ---- card and search ----
  const card = el('aside', { className: 'acard', hidden: true });
  card.setAttribute('aria-live', 'polite');
  function show(info, at) {
    const close = el('button', { type: 'button', className: 'x', textContent: '×', onclick: () => { card.hidden = true; mark = null; draw(true); } });
    close.setAttribute('aria-label', 'Close');
    card.replaceChildren(close);
    if (info.i) card.append(el('img', { src: info.i, alt: info.n }));
    card.append(el('h3', { textContent: info.n }));
    if (info.about) card.append(el('small', { textContent: info.about }));
    if (info.s) card.append(el('p', { textContent: info.s }));
    if (info.u) card.append(el('a', { href: info.u, className: 'wopen', textContent: 'Read the article' }));
    card.hidden = false; mark = at || null; draw(true);
  }
  const realmNamed = new Map(M.realms.filter(r => r.n).map(r => [r.n, r]));
  const about = r => `${title(r.g)} · people: ${title(r.p)}`;
  function pick(X, Y) {
    const hit = hits.find(h => h.boxes.some(b => X >= b[0] - 4 && X <= b[2] + 4 && Y >= b[1] - 4 && Y <= b[3] + 4));
    if (hit) { const r = realmNamed.get(hit.l.n); return show(r && !('dx' in hit.l) ? { ...r, about: about(r) } : hit.l, 'dx' in hit.l ? [hit.l.x, hit.l.y] : null); }
    const at = toWorld(X, Y);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const r = M.realms.find(q => q.n && ctx.isPointInPath(q.path, ...at, 'evenodd'));
    if (r) show({ ...r, about: about(r) }); else { card.hidden = true; mark = null; draw(true); }
  }
  const index = new Map();
  const entry = l => ({ n: l.n, kind: 'dx' in l ? (l.k === 'area' ? 'land' : 'place') : { sea: 'water', land: 'region', wall: 'mountains' }[l.k] || 'realm', at: [l.x, l.y], s: Math.max(M.k[l.z] || 4, l.k === 'land' ? 1 : 3), info: l });
  for (const l of M.labels) if (!index.has(l.n)) index.set(l.n, entry(l));
  for (const r of M.realms) if (r.n) {
    const l = index.get(r.n);
    if (l?.kind === 'realm') l.info = { ...r, about: about(r) };
    else if (!l) index.set(r.n, { n: r.n, kind: 'realm', at: [(r.box[0] + r.box[2]) / 2, (r.box[1] + r.box[3]) / 2], s: 5, info: { ...r, about: about(r) } });
  }
  function go(found) {
    s = found.s; c = [...found.at]; bound(); show(found.info, found.at);
  }
  const list = el('ul', { hidden: true, id: 'atlas-found' });
  const input = el('input', { type: 'search', placeholder: 'Find a realm or place', autocomplete: 'off' });
  input.setAttribute('aria-label', 'Find a realm or place on the map');
  let found = [], at = 0;
  const marked = () => [...list.querySelectorAll('button')].forEach((b, i) => b.classList.toggle('at', i === at));
  const choose = f => { input.value = f.n; list.hidden = true; input.blur(); go(f); };
  input.oninput = () => {
    const q = plain(input.value.trim()); at = 0;
    found = q ? [...index.values()].filter(f => plain(f.n).includes(q)).sort((a, b) => plain(a.n).indexOf(q) - plain(b.n).indexOf(q) || a.n.length - b.n.length).slice(0, 8) : [];
    list.replaceChildren(...found.map(f => el('li', {}, el('button', { type: 'button', onclick: () => choose(f) }, f.n, el('small', { textContent: f.kind })))));
    if (q && !found.length) list.append(el('li', { textContent: 'No such name on the map.' }));
    list.hidden = !q; marked();
  };
  input.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { at = clamp(at + (e.key === 'ArrowDown' ? 1 : -1), 0, found.length - 1); marked(); e.preventDefault(); }
    else if (e.key === 'Enter' && found[at]) choose(found[at]);
    else if (e.key === 'Escape') list.hidden = true;
  };

  // ---- controls ----
  const layers = el('div', { className: 'alayers', role: 'group' });
  layers.setAttribute('aria-label', 'Layers');
  const press = () => [...layers.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.tint ? opt.tint === b.dataset.tint : opt[b.dataset.on]));
  for (const [key, text, tint] of [['realms', 'Realms', 1], ['regions', 'Regions', 1], ['peoples', 'Peoples', 1], ['names', 'Names'], ['roads', 'Roads'], ['places', 'Places']]) {
    const b = el('button', { type: 'button', textContent: text });
    if (tint) b.dataset.tint = key; else b.dataset.on = key;
    b.onclick = () => { if (tint) opt.tint = opt.tint === key ? 'plain' : key; else opt[key] = !opt[key]; press(); draw(true); };
    layers.append(b);
  }
  press();
  const button = (text, label, run) => { const b = el('button', { type: 'button', textContent: text, onclick: run }); b.setAttribute('aria-label', label); b.title = label; return b; };
  const full = () => { root.classList.toggle('full'); document.body.style.overflow = root.classList.contains('full') ? 'hidden' : ''; };
  view.replaceChildren(canvas, el('div', { className: 'abar' }, el('div', { className: 'afind' }, input, list), layers), card,
    el('div', { className: 'azoom' }, button('+', 'Zoom in', () => zoom(1.6)), button('−', 'Zoom out', () => zoom(1 / 1.6)), button('⌂', 'Whole map', () => { home(); draw(true); }), button('⛶', 'Fill the screen', full)));
  root.classList.add('on');

  // ---- wheel, fingers, keys ----
  const where = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0022), ...where(e)); }, { passive: false });
  const down = new Map(); let moved = 0;
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); down.set(e.pointerId, where(e)); if (down.size === 1) moved = 0; list.hidden = true; };
  canvas.onpointermove = e => {
    const was = down.get(e.pointerId); if (!was) return;
    const now = where(e); down.set(e.pointerId, now);
    moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    if (down.size === 1) return pan(now[0] - was[0], now[1] - was[1]);
    const other = [...down].find(([id]) => id !== e.pointerId)[1];
    const before = Math.hypot(was[0] - other[0], was[1] - other[1]), after = Math.hypot(now[0] - other[0], now[1] - other[1]);
    pan((now[0] - was[0]) / 2, (now[1] - was[1]) / 2);
    if (before > 8) zoom(after / before, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
    moved += 10;
  };
  canvas.onpointerup = e => { if (down.delete(e.pointerId) && !down.size && moved < 8) pick(...where(e)); };
  canvas.onpointercancel = e => down.delete(e.pointerId);
  canvas.ondblclick = e => zoom(2, ...where(e));
  canvas.onkeydown = e => {
    const step = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
    if (step) pan(...step); else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4);
    else if (e.key === '0') { home(); draw(true); } else return;
    e.preventDefault();
  };
  root.addEventListener('keydown', e => { if (e.key !== 'Escape') return; card.hidden = true; mark = null; if (root.classList.contains('full')) full(); draw(true); });

  let first = true;
  new ResizeObserver(() => {
    W = view.clientWidth; H = view.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    if (first) {
      first = false; home();
      // A name, or the last part of an article's address: two places can share a name.
      const asked = decodeURIComponent(location.hash.slice(1)), own = asked && M.labels.find(l => l.u?.endsWith('/' + asked));
      const wanted = own ? entry(own) : index.get(asked);
      if (wanted) go(wanted);
    } else bound();
    draw(true);
  }).observe(view);
}
