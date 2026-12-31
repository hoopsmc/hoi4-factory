// Checks for the static site files that need no browser: the Setup defaults mapping and the
// markup rules for the decorative mascots. Run: node --test deploy/site/site.node-test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { verifiedCommit, verifiedSetup } from './verified-setup.mjs';
import { changedReleases, liveRelease, REPOS, toolRelease } from '../tool-release.mjs';
import { loadArticles } from './blog/blog.mjs';
import { loadWiki, pictures } from './wiki/content.mjs';
import { bundle, fingerprint } from './wiki/edition.mjs';
import { prepare, search } from './wiki/search.mjs';

test('diagram links reach the same section and detail at both widths', async () => {
  const articles = await loadArticles();
  const maps = articles.filter(a => a.map);
  assert.ok(maps.length);
  for (const a of maps) {
    const hits = [...a.map.matchAll(/href="#([^"]+)" data-part="([^"]+)"[^>]+style="([^"]+)"/g)];
    const names = new Set(hits.map(hit => hit[2]));
    assert.ok(names.size >= 4 && names.size <= 12, a.slug);
    for (const [, section, part, geometry] of hits) {
      assert.ok(a.html.includes(`<h2 id="${section}">`), section);
      assert.ok(a.html.includes(`id="detail-${part}"`), part);
      for (const p of ['', 'p']) {
        const values = Object.fromEntries(geometry.split(';').map(pair => pair.split(':')));
        const [x, y, w, h] = [...'xywh'].map(k => parseFloat(values['--' + p + k]));
        assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100 && y + h <= 100, part);
      }
    }
    assert.ok(a.map.includes('-phone.svg'));
    assert.equal((a.html.match(/id="detail-/g) || []).length, names.size);
    if (a.slug === 'how-the-modding-workflow-works') {
      // The writing and flag branches share a row, but explain different work.
      for (const suffix of ['', '-phone']) {
        const spots = JSON.parse(readFileSync(path.join(a.dir, `drawings/workflow${suffix}.spots.json`), 'utf8'));
        for (const key of ['in', 'a0', 'a1', 'a2', 'out']) assert.ok(spots[`writing.assets.${key}`]);
        for (const key of ['b0', 'b1', 'b2']) assert.ok(spots[`assets.${key}`]);
      }
    }
  }
  assert.ok(articles.some(a => a.html.includes('class="fig wide drawing walk"') && !a.map));
});

test('the release check shares the website labels and notices the first release and a same-day kit revision', async () => {
  const versions = Object.fromEntries(Object.values(REPOS).map(repo => [repo, 'v1.0.0']));
  versions[REPOS.kit] = 'package-2026-12-19';
  versions[REPOS.accel] = null;
  const lookup = async repo => versions[repo] && { tag_name: versions[repo] };
  const tools = Object.keys(REPOS).map(key => ({ key, version: { kit: '2026-12-19', accel: 'Unreleased' }[key] || 'v1.0.0' }));
  tools.push({ key: 'bot', version: 'Online' });
  assert.deepEqual(await changedReleases([...tools].reverse(), lookup), []);
  versions[REPOS.kit] += '.2';
  versions[REPOS.accel] = 'v0.1.0';
  versions[REPOS.setup] = 'v1.0.1';
  assert.deepEqual(await changedReleases(tools, lookup), ['setup', 'kit', 'accel']);
});

test('missing release metadata cannot replace the last published directory', async t => {
  const offline = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 404 }));
  await assert.rejects(toolRelease(REPOS.tools), /404/);
  await assert.rejects(toolRelease(REPOS.accel), /404/);
  offline.mock.mockImplementation(async url => Response.json(url.endsWith('/latest') ? null : [], {
    status: url.endsWith('/latest') ? 404 : 200,
  }));
  assert.equal(await toolRelease(REPOS.accel), null);
  offline.mock.mockImplementation(async () => Response.json({ tag_name: '' }));
  await assert.rejects(toolRelease(REPOS.setup), /incomplete/);
  offline.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(changedReleases([]), /503/);
});

test('Live Tools chooses the newest complete public Windows and Mac release even when GitHub Latest lags', () => {
  const release = (version, day) => ({
    tag_name: `v${version}`,
    published_at: `2026-12-${day}T08:00:00Z`,
    draft: false,
    prerelease: false,
    assets: [
      `hoi4-live-tools-${version}.zip`,
      `hoi4-live-native-${version}-windows-x86_64.tar.gz`,
      `hoi4-live-native-${version}-macos-arm64.tar.gz`,
      'SHA256SUMS.txt',
    ].map(name => ({ name, state: 'uploaded', size: 1024 })),
  });
  const published = release('1.6.0', 27);
  const incomplete = release('1.6.1', 28);
  incomplete.assets[2].size = 0;
  const rejected = [
    { ...published, draft: true, published_at: null },
    { ...release('1.7.0', 29), prerelease: true },
    { ...release('1.8.0', 30), draft: true },
    { ...release('1.9.0', 31), assets: published.assets },
    incomplete,
    { ...incomplete, assets: incomplete.assets.slice(0, 2) },
  ];
  assert.equal(liveRelease(rejected), undefined);
  assert.equal(liveRelease([...rejected, release('1.5.2', 25), published]), published);
});

test('Setup takes a build whose web jobs passed, whatever the desktop jobs do', () => {
  const run = { path: '.github/workflows/ci.yml', event: 'push', head_branch: 'main', head_sha: 'a'.repeat(40) };
  const names = ['Changed paths', 'repository-integrity', 'frontend', 'Portable core (wasm32)', 'Web edition',
    ...['chromium', 'firefox', 'webkit'].flatMap(b => [1, 2].map(i => `Web edition in ${b} (${i} of 2)`))];
  const jobs = names.map(name => ({ name, conclusion: 'success' }));
  jobs.push({ name: 'Desktop E2E (macos-15)', conclusion: null });
  const check = (list, on = run) => verifiedCommit(on, [{ total_count: list.length, jobs: list }]);
  assert.equal(check(jobs), run.head_sha);
  for (const name of names) {
    assert.throws(() => check(jobs.filter(job => job.name !== name)), /Setup/, name + ' is missing');
    assert.throws(() => check(jobs.map(job => job.name === name ? { name, conclusion: 'failure' } : job)), /Setup/, name);
  }
  assert.throws(() => verifiedCommit(run, [{ total_count: jobs.length + 1, jobs }]), /Incomplete/);
  assert.throws(() => check(jobs, { ...run, event: 'pull_request' }), /push to main/);
});

test('Setup redeploys only the files of the approved web build after the CI artifact expires', async () => {
  const hash = data => createHash('sha256').update(data).digest('hex');
  const commit = 'a'.repeat(40);
  const files = { 'index.html': '<main>Setup</main>', 'core/hoi4_setup_web_bg.wasm': 'core' };
  const manifest = entries => JSON.stringify({ commit, files: Object.fromEntries(Object.entries(entries).map(([name, data]) => [name, hash(data)])) });
  const original = manifest(files);
  const pin = hash(original);
  const source = { ...files, 'build-info.json': original, 'extra.js': 'unlisted' };
  const copied = {};
  const verify = () => verifiedSetup('123', pin, name => source[name], (name, data) => { copied[name] = data; });
  assert.equal(await verify(), 'run 123, commit ' + commit);
  assert.deepEqual(copied, { ...files, 'build-info.json': original });
  source['index.html'] = 'another build';
  await assert.rejects(verify(), /does not match/);
  source['build-info.json'] = manifest({ ...files, 'index.html': source['index.html'] });
  await assert.rejects(verify(), /differs from the approved artifact/);
});

const here = path.dirname(fileURLToPath(import.meta.url));
const src = (name) => readFileSync(path.join(here, 'src', name), 'utf8');
const require = createRequire(import.meta.url);
const P = require('./src/account-prefs.js');
const pref = (key) => P.PREFS.find((p) => p.key === key);

test('every Setup default shows the value the Setup app uses, marked as the default', () => {
  const expected = {
    assistant: 'free',
    coding_client: 'claude_code',
    agent_permissions: 'run_without_asking',
    git_mode: 'initialize',
    imagegen_route: 'chatgpt_login',
    portraits_route: 'disabled',
    models_3d_route: 'mcp',
  };
  for (const [key, value] of Object.entries(expected)) {
    const p = pref(key);
    assert.equal(p.default, value, key);
    const o = p.options.find((x) => x.value === value);
    assert.ok(o, `${key}: default ${value} is one of its options`);
    assert.equal(P.shown(p, undefined), value, `${key}: an unsaved field shows the default`);
    assert.ok(P.atDefault(p, undefined), `${key}: an untouched field is at its default`);
    assert.ok(P.atDefault(p, value), `${key}: the default value is the default`);
    assert.ok(!P.atDefault(p, p.options.find((x) => x.value !== value).value), `${key}: another value is not the default`);
    assert.ok(P.isDefault(p, undefined));
    assert.ok(P.isDefault(p, value));
    assert.ok(!P.isDefault(p, p.options.find((x) => x.value !== value).value));
  }
  // List defaults are empty: nothing ticked.
  for (const key of ['extra_clients', 'components', 'workflows']) {
    const p = pref(key);
    assert.equal(p.type, 'list');
    assert.deepEqual(p.default, []);
    assert.equal(P.summary(p, undefined).text, 'None (default)');
  }
  // Every single-choice default is offered, and no list default is a value.
  for (const p of P.PREFS) {
    if (p.type === 'list') continue;
    assert.ok(p.options.some((o) => o.value === p.default), `${p.key}: default is offered`);
  }
});

test('an untouched field saves nothing; choosing the default removes the key; a real change saves', () => {
  const assistant = pref('assistant');
  assert.equal(P.pick(assistant, 'claude_account').value, 'claude_account');
  assert.equal(P.pick(assistant, 'free'), null, 'choosing the default removes the key');
  assert.equal(P.pick(assistant, ''), null);
  const git = pref('git_mode');
  assert.equal(P.pick(git, 'skip').value, 'skip');
  assert.equal(P.pick(git, 'initialize'), null);
  const components = pref('components');
  assert.equal(P.pick(components, ['docs.source']).value[0], 'docs.source');
  assert.equal(P.pick(components, []), null, 'clearing components removes the key');
  // extra_clients: no other clients is a real saved value.
  assert.deepEqual(P.pick(pref('extra_clients'), []), { value: [] });
  assert.deepEqual(P.pick(pref('extra_clients'), ['codex']), { value: ['codex'] });
});

test('list summaries: default, saved empty, and names', () => {
  const workflows = pref('workflows');
  assert.equal(P.summary(workflows, undefined).text, 'None (default)');
  assert.deepEqual(P.summary(workflows, []).text, 'None (default)');
  assert.deepEqual(P.summary(workflows, ['workflow.3d', 'workflow.super_events']).names, ['3D models', 'Super Events']);
  assert.equal(P.summary(pref('extra_clients'), []).text, 'None');
  assert.equal(P.summary(pref('extra_clients'), undefined).text, 'None (default)');
});

test('the account page has no "Not chosen yet" wording and loads the prefs module first', () => {
  for (const f of ['account.js', 'account.html', 'account-prefs.js']) assert.ok(!/Not chosen yet/.test(src(f)), f);
  const html = src('account.html');
  const i = html.indexOf('src="account-prefs.js"');
  const j = html.indexOf('src="account.js"');
  assert.ok(i > 0 && j > 0 && i < j, 'account-prefs.js loads before account.js');
  assert.ok(/Each change saves at once/.test(html));
  assert.ok(/\(default\)/.test(src('account.js')), 'the default mark is shown');
  // Rendering the list never saves: savePref is only called from change/toggle handlers.
  const js = src('account.js');
  assert.equal((js.match(/savePref\(/g) || []).length, 3, 'one definition and two call sites (select change, list tick)');
});

test('every mascot image on the site pages is decorative, lazy and has fixed dimensions', () => {
  const pages = { 'index.html': 1, 'get-started.html': 3, 'tools.html': 1, 'community.html': 1 };
  for (const [page, extra] of Object.entries(pages)) {
    const html = src(page);
    const imgs = [...html.matchAll(/<img\b[^>]*class="mascot-peek[^"]*"[^>]*>/g)].map((m) => m[0]);
    assert.equal(imgs.length, extra, `${page}: mascot-peek count`);
    const poses = [];
    for (const tag of imgs) {
      assert.match(tag, /alt=""/, `${page}: decorative alt`);
      assert.match(tag, /aria-hidden="true"/, `${page}: hidden from assistive tech`);
      assert.match(tag, /loading="lazy"/, `${page}: lazy`);
      assert.match(tag, /width="\d+" height="\d+"/, `${page}: fixed size`);
      const pose = tag.match(/src="img\/mascot\/([a-z-]+)\.webp"/);
      assert.ok(pose, `${page}: an existing pose`);
      assert.ok(existsSync(path.join(here, 'src', 'img', 'mascot', `${pose[1]}.webp`)), `${page}: ${pose[1]} exists in the mascot library`);
      poses.push(pose[1]);
    }
    assert.equal(new Set(poses).size, poses.length, `${page}: each mascot on a page has its own pose`);
  }
});

test('the chat widget gates chats behind a linked Discord account with a next-step link', () => {
  const js = src('chaosx-chat.js');
  for (const s of [
    'discord_required',
    'Link Discord to chat with ChaosX Bot',
    'ChaosX Bot uses Discord to keep answers tied to your account, and the Discord server is where questions are unlimited.',
    "el('a', 'cx-btn cx-pill cx-pill-discord', 'Link Discord')",
    "'Not now'",
    'discordRequired(r)',
    'if (r.data && r.data.discord_required) { setGate(linksOf(r.data)); show(\'discord\'); return; }',
    'window.addEventListener(\'focus\', recheck)',
    "document.addEventListener('visibilitychange', function () { if (!document.hidden) recheck(); });",
  ]) assert.ok(js.includes(s), s);
  // The gate uses the service's link, and the apps' onSignIn wins when one is set.
  assert.match(js, /link\.href = \(gate && gate\.link_discord\) \|\| cfg\.signinUrl;/);
  assert.match(js, /if \(cfg\.onSignIn\) link\.addEventListener\('click', function \(e\) \{ e\.preventDefault\(\); cfg\.onSignIn\(\); \}\);/);
  // Opening the chat or receiving focus re-checks a gate state.
  assert.match(js, /if \(!loaded \|\| state === 'discord'\) load\(\);/);
  assert.match(js, /function recheck\(\) \{\s*if \(root\.classList\.contains\('open'\) && state === 'discord' && navigator\.onLine\) load\(\);/);
});

test('the zero-allowance note is a keyboard-accessible popup offering the Discord server', () => {
  const js = src('chaosx-chat.js');
  for (const s of [
    "You have used today",
    "You have used this hour",
    'On our Discord server, ChaosX Bot answers as many questions as you like, and the whole community can help.',
    "el('a', 'cx-pill cx-pill-discord', 'Join the Discord server')",
    "modalJoin.target = '_blank'; modalJoin.rel = 'noopener';",
    "'Maybe later'",
    "setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true')",
    "modal.setAttribute('aria-labelledby', 'cx-allowance-title'); modal.setAttribute('aria-describedby', 'cx-allowance-text');",
    'modal.focus({ preventScroll: true });',
    "if (e.key === 'Escape') { e.preventDefault(); closeAllowance(true); return; }",
    "modalLater.addEventListener('click', function () { closeAllowance(true); });",
    "if (fromLimit) capDismissed = false;",
    'if (capDismissed) return;',
    "(err && err.invite_url) || cfg.discordUrl",
  ]) assert.ok(js.includes(s), s);
  // The allowance reaching zero opens it once, and a limit response re-opens it.
  assert.match(js, /if \(n === 0 && !capWasZero && !busy\) \{ capWasZero = true; showAllowance\('daily_cap', null, false\); \}/);
  assert.match(js, /else if \(r\.code === 'daily_cap' \|\| r\.code === 'rate_limited'\) capPopup\(r\);/);
  assert.match(js, /showAllowance\(code === 'rate_limited' \? 'rate_limited' : 'daily_cap', \(err && err\.invite_url\) \|\| cfg\.discordUrl, true\);/);
  // service_cap keeps its honest note instead of the popup.
  assert.ok(js.includes("service_cap: 'The chat has reached its limit for today. Discord still works, and the chat is back at 00:00 UTC.'"));
  assert.ok(!/capNote\(null\)/.test(js), 'the old plain zero-allowance note is gone');
  // The popup styles exist with the Discord mark and pills.
  const css = src('chaosx-chat.css');
  for (const s of ['.cx-overlay', '.cx-modal', '.cx-discord-mark', '.cx-pill-discord', '.cx-pill-quiet', '.cx-actions']) assert.ok(css.includes(s), s);
  assert.match(css, /\.cx-overlay \{ position: fixed; inset: 0;/);
});

test('blog.css, which the home page also loads, never restyles a bare class of the site', () => {
  const css = readFileSync(path.join(here, 'blog', 'blog.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const used = new Set([...(src('index.html') + src('_header.html') + src('_footer.html')).matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
  const bare = [...css.matchAll(/([^{}]+)\{/g)].flatMap((m) => m[1].split(',')).map((s) => s.trim().match(/^\.([\w-]+)(::?[\w-]+)?$/)?.[1]).filter(Boolean);
  assert.deepEqual(bare.filter((c) => used.has(c)), []);
});

test('site-chrome.json carries the header of this build, every menu link included, for the web edition', async () => {
  const { spawnSync } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const root = mkdtempSync(path.join(tmpdir(), 'site-chrome-'));
  try {
    const dist = path.join(root, 'dist');
    const built = spawnSync(process.execPath, [path.join(here, 'build.mjs')], { env: { ...process.env, SITE_OFFLINE: '1', SITE_DIST: dist }, encoding: 'utf8' });
    assert.equal(built.status, 0, built.stderr);
    const chrome = JSON.parse(readFileSync(path.join(dist, 'site-chrome.json'), 'utf8'));
    const page = readFileSync(path.join(dist, 'index.html'), 'utf8');
    const example = 'blog/how-zin-is-built/dragon-flight.gif';
    assert.deepEqual(readFileSync(path.join(dist,example)),readFileSync(path.join(here,'blog/articles/how-zin-is-built/dragon-flight.gif')));
    const links = (html) => [...html.slice(0, html.indexOf('class="hactions"')).matchAll(/<li><a href="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(links(chrome.header), links(page.slice(page.indexOf('<header class="site">'))));
    assert.ok(links(chrome.header).includes('/blog'));
    assert.ok(links(chrome.header).includes('/wiki'));
    assert.match(chrome.footer, /href="\/wiki"/);
    checkWiki(dist);
    for (const html of [chrome.header, chrome.footer]) assert.doesNotMatch(html, /\{\{|<script/);
    for (const [, id] of chrome.header.matchAll(/<use href="#([\w-]+)"/g)) assert.ok(chrome.header.includes(`<symbol id="${id}"`), id);
    assert.ok(chrome.css.includes(':host') && !chrome.css.includes(':root'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

function checkWiki(dist) {
  const read = url => readFileSync(path.join(dist, url), 'utf8');
  const library = read('/wiki.html');
  assert.equal((library.match(/href="\/wiki" aria-current="page"/g) || []).length, 2);
  const mods = JSON.parse(read('/wiki/index.json'));
  assert.deepEqual(mods.map(m => m.key), ['zin', 'chaos-redux', 'tools']);
  const urls = new Set(['/wiki']);
  const hrefs = new Set();
  for (const mod of mods) {
    assert.match(mod.digest,/^[0-9a-f]{64}$/);
    assert.ok(library.includes(`href="${mod.url}"`));
    const originals = {
      zin:'8752f08a132d4c1b22935f79713634748e4ee6a685043be7a2ab510a0823148e',
      'chaos-redux':'1e5af867b33a05269a4b282310a3aad868af7cb8ed7c9248db1b1b4ff456ac62'
    };
    if (originals[mod.key] || mod.key === 'tools') {
      const cover = `/img/wiki/${mod.key}/cover.png`;
      assert.ok(library.includes(`src="${cover}"`));
      assert.deepEqual(readFileSync(path.join(dist,cover)), readFileSync(path.join(here,'src',cover)));
      if (originals[mod.key]) assert.equal(createHash('sha256').update(readFileSync(path.join(dist,cover))).digest('hex'), originals[mod.key]);
      const home = read(mod.url + '.html');
      assert.ok(home.includes(`property="og:image" content="https://hoi4factory.app${cover}"`));
      assert.ok(home.includes(`name="twitter:image" content="https://hoi4factory.app${cover}"`));
      assert.match(home, /property="og:image:alt" content="[^"]+"/);
    }
    urls.add(mod.url);
    const entries = JSON.parse(read(mod.index));
    if (mod.key === 'chaos-redux') {
      assert.equal(search(prepare(entries),'chaosx.nr4.2')[0].e.slug,'random-war');
    }
    if (mod.key === 'zin') {
      const prepared = prepare(entries);
      for (const phrase of ['Gilded Plate','Nolivar','Giant Killer','Houses of the First Light','Charge','Shelter','Rally']) {
        const hit = search(prepared,phrase,'heroes').find(x => x.e.slug === 'heroes');
        assert.ok(hit?.part, `No section in Heroes for ${phrase}`);
      }
      assert.equal(search(prepared,'Houses of the First Light')[0].e.slug,'lore-houses-first-light');
    }
    assert.ok(entries.length && entries.length === mod.count);
    urls.add(`${mod.url}/all-articles`);
    if (mod.key === 'zin') urls.add(`${mod.url}/map`);
    // The tree holds every article once, and each article page marks its own place in it.
    const tree = JSON.parse(read(`${mod.url}/tree.json`));
    const inTree = tree.flatMap(([,,groups]) => groups.flatMap(([,,items]) => items.map(([slug]) => `${mod.url}/${slug}`)));
    assert.deepEqual(inTree.sort(), entries.map(e => e.url).sort());
    const all = read(`${mod.url}/all-articles.html`);
    for (const e of entries) {
      assert.ok(read(e.url + '.html').includes(`<a href="${e.url}" aria-current="page">`), `No place marked: ${e.url}`);
      assert.ok(all.includes(`href="${e.url}"`), `Not in the full index: ${e.url}`);
    }
    for (const entry of entries) {
      urls.add(entry.url);
      urls.add(`${mod.url}/topics/${entry.topic}`);
      assert.equal(entry.body, undefined);
      const detail = read(entry.url + '.html');
      for (const h of entry.headings) assert.ok(detail.includes(`id="${h.id}"`), entry.url);
    }
  }
  for (const url of urls) {
    const html = read(url + '.html');
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
    assert.equal(schema.url, 'https://hoi4factory.app' + url);
    if (url !== '/wiki') assert.equal(schema.breadcrumb.itemListElement.at(-1).item, schema.url);
    assert.ok(html.includes(`rel="canonical" href="https://hoi4factory.app${url}"`), url);
    assert.match(html, /property="og:image"/);
    assert.doesNotMatch(html, /\{\{/);
    for (const [, href] of html.matchAll(/href="(\/wiki(?:\/[^"#]*)?)(?:#[^"]*)?"/g)) {
      if (!href.endsWith('.json')) hrefs.add(href);
    }
  }
  for (const target of hrefs) assert.ok(urls.has(target), target);
  for (const url of urls) assert.ok(hrefs.has(url), `No way to reach ${url}`);
}

test('Wiki keeps aliases and reciprocal links and stops broken references before rendering', async t => {
  const { mkdtemp, mkdir, writeFile, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const root = await mkdtemp(path.join(tmpdir(), 'site-wiki-'));
  t.after(() => rm(root,{recursive:true,force:true}));
  const a = {slug:'port', title:'Old port', category:'Places', summary:'An old harbour', aliases:['Harbour'],
    body:'### Arrival\n\n**Choose** a [boat](/wiki/zin/boat).\n\n- *Row*'};
  const b = {...a,slug:'boat',title:'Boat',body:'A vessel.'};
  for (const mod of ['zin','chaos-redux','tools']) {
    await mkdir(path.join(root,mod));
    await writeFile(path.join(root,mod,'a.json'), JSON.stringify([a,b]));
  }
  const load = () => loadWiki(root,pictures(root));
  const [{entries:[boat,port]}] = await load();
  assert.equal(boat.back[0], port);
  assert.equal(port.near[0], boat);
  assert.equal(port.aliases[0], 'Harbour');
  assert.match(port.html, /<li><em>Row<\/em><\/li>/);
  const change = row => writeFile(path.join(root,'zin','b.json'),JSON.stringify([row]));
  await change(a);
  await assert.rejects(load, /Duplicate Wiki entry/);
  await change({...b,slug:'other',related:['lost']});
  await assert.rejects(load, /missing entry/);
  await change({...b,slug:'other',body:'[boat](/wiki/zin/boat#missing)'});
  await assert.rejects(load, /missing entry or section/);
  await change({...b,slug:'other',image:'/img/wiki/unknown.webp'});
  await assert.rejects(load, /alt text/);
  await change({...b,slug:'other',body:'[redirect](https://github.com/hoopsmc/../elsewhere/private)'});
  await assert.rejects(load, /Invalid reference/);
  await change({...b,slug:'other',body:'[unknown](/blog/no-such-article)'});
  await assert.rejects(load, /Invalid reference/);
  await change({...b,slug:'other',body:'## An example\n\n[Port](/wiki/tools/port#arrival) and [docs](https://docs.hoi4factory.app/)'});
  const books = await load();
  const other = books[0].entries.find(e => e.slug === 'other');
  assert.deepEqual(other.references,['https://docs.hoi4factory.app/']);
  assert.equal(other.sectionsByURL.get('/wiki/tools/port'),'#an-example');
  assert.ok(other.near[0].back.includes(other));
  const data = bundle(books[0],pictures(root));
  data.media = ['sample.png'];
  const sample = path.join(root,'sample.png');
  await writeFile(sample,'abc');
  const original = await fingerprint(data,root);
  await writeFile(sample,'def');
  assert.notEqual(await fingerprint(data,root),original);
  await writeFile(sample,'abc');
  data.entries[0].body += ' Corrected cost.';
  assert.notEqual(await fingerprint(data,root),original);
});
