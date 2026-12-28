// Setup's CI lists every bundled file in build-info.json. Once its seven-day
// artifact expires, we can still redeploy the approved files from the live site.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = /^[0-9a-f]{64}$/;

async function readLive(name) {
  // Workers serves HTML at clean paths. Never follow a redirect to another origin.
  const path = name === 'index.html' ? '' : name.replace(/\.html$/, '');
  const response = await fetch('https://hoi4factory.app/setup/' + path, {
    headers: { 'User-Agent': 'hoi4factory-site-build' },
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('Setup ' + name + ': HTTP ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}

// The jobs of Setup's CI that build or test the web edition or its shared parts. Desktop,
// native Rust and fuzz jobs are not asked: the web edition does not depend on them, and the
// run may still wait for them.
const webJobs = ['Changed paths', 'repository-integrity', 'frontend', 'Portable core (wasm32)', 'Web edition'];
const browsers = ['chromium', 'firefox', 'webkit'];

// run is the workflow run, pages are all pages of its jobs in their latest attempt.
export function verifiedCommit(run, pages) {
  if (run.path !== '.github/workflows/ci.yml' || run.event !== 'push' || run.head_branch !== 'main' ||
      !/^[0-9a-f]{40}$/.test(run.head_sha)) throw new Error('Expected a Setup CI run of a push to main');
  const jobs = pages.flatMap(page => page.jobs);
  if (jobs.length !== pages[0]?.total_count) throw new Error('Incomplete list of Setup jobs');
  const part = /^Web edition in (\w+) \(\d+ of (\d+)\)$/;
  const required = new Set(webJobs);
  for (const browser of browsers) {
    const parts = Math.max(0, ...jobs.map(job => part.exec(job.name)).filter(Boolean).map(m => Number(m[2])));
    if (!parts) throw new Error('No Setup web tests for ' + browser);
    for (let i = 1; i <= parts; i++) required.add(`Web edition in ${browser} (${i} of ${parts})`);
  }
  for (const job of jobs) if (job.name.startsWith('Web edition')) required.add(job.name);
  for (const name of required) {
    const found = jobs.filter(job => job.name === name);
    if (!found.length || found.some(job => job.conclusion !== 'success')) {
      throw new Error('Setup job is missing or did not succeed: ' + name);
    }
  }
  return run.head_sha;
}

export async function verifiedSetup(run, pin, read, write) {
  if (!/^\d+$/.test(run) || !digest.test(pin)) throw new Error('Expected Setup run ID and build-info.json SHA-256');
  const bytes = await read('build-info.json');
  if (sha256(bytes) !== pin) throw new Error('Setup build-info.json differs from the approved artifact');
  const { commit, files } = JSON.parse(bytes);
  if (!/^[0-9a-f]{40}$/.test(commit) || !files?.['index.html'] || !files['core/hoi4_setup_web_bg.wasm']) {
    throw new Error('Missing Setup commit, page or WebAssembly core');
  }
  for (const [file, hash] of Object.entries(files)) {
    if (!/^(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)+$/.test(file) || !digest.test(hash) ||
        file === 'build-info.json' || file === 'build-source.txt') throw new Error('Invalid Setup file record');
    const data = await read(file);
    if (sha256(data) !== hash) throw new Error('Setup file does not match the approved build: ' + file);
    await write(file, data);
  }
  await write('build-info.json', bytes);
  return 'run ' + run + ', commit ' + commit;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && process.argv[2] === 'commit') {
  const [run, pages] = await Promise.all(process.argv.slice(3, 5).map(async file => JSON.parse(await readFile(file, 'utf8'))));
  console.log(verifiedCommit(run, pages));
} else if (isMain) {
  const [, , run, pin, output, source] = process.argv;
  const read = source ? name => readFile(join(source, name)) : readLive;
  const origin = await verifiedSetup(run, pin, read, async (name, data) => {
    const target = join(output, name);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data, { flag: 'wx' });
  });
  if (!source && (await readLive('build-source.txt')).toString().trim() !== origin) {
    throw new Error('The live Setup edition was deployed from a different run');
  }
  console.log(origin);
}
