// key -> repository name
export const REPOS = {
  setup: 'HOI4-Mod-Setup',
  tools: 'hoi4-agent-tools',
  kit: 'agentic-hoi4-modding',
  live: 'hoi4-live-tools',
  imagegen: 'hoi4-imagegen-mcp',
  portraits: 'comfyui-hoi4-portraits',
  accel: 'hoi4-engine-accelerator',
  blender: 'hoi4-blender-tools',
  hse: 'hoi4-script-extender',
};

// Live Tools can publish readers for Windows and Mac before the Linux reader is ready.
// GitHub Latest stays on the updater's previous version during that interval.
export function liveRelease(rows) {
  return rows.filter(r => {
    if (r.draft || r.prerelease || !r.published_at || !Array.isArray(r.assets) || !/^v\d+\.\d+\.\d+$/.test(r.tag_name)) return false;
    const version = r.tag_name.slice(1);
    const files = new Set(r.assets.filter(a => a.state === 'uploaded' && a.size > 0).map(a => a.name));
    return [
      'hoi4-live-tools-' + version + '.zip',
      'hoi4-live-native-' + version + '-windows-x86_64.tar.gz',
      'hoi4-live-native-' + version + '-macos-arm64.tar.gz',
      'SHA256SUMS.txt',
    ].every(name => files.has(name));
  }).sort((a, b) => b.published_at.localeCompare(a.published_at))[0];
}

export async function toolRelease(repo) {
  const live = repo.toLowerCase() === 'hoi4-live-tools';
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'hoi4factory-site-build', 'X-GitHub-Api-Version': '2022-11-28' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const url = 'https://api.github.com/repos/hoopsmc/' + repo + '/releases';
  const response = await fetch(url + (live ? '?per_page=30' : '/latest'), { headers, signal: AbortSignal.timeout(15000) });
  if (response.status === 404 && repo === REPOS.accel) {
    // The Accelerator may not have shipped yet. A hidden or renamed repo is a lookup error.
    const list = await fetch(url + '?per_page=30', { headers, signal: AbortSignal.timeout(15000) });
    if (list.ok && (await list.json()).every(r => r.draft || r.prerelease)) return null;
  }
  if (!response.ok) throw new Error(repo + ': HTTP ' + response.status);
  const data = await response.json();
  const release = live ? liveRelease(data) : data;
  const tag = repo === REPOS.kit ? /^package-\d{4}-\d{2}-\d{2}(?:\.\d+)?$/ : /^v\d+\.\d+\.\d+$/;
  if (!release || release.draft || release.prerelease || !release.published_at ||
      !release.html_url?.startsWith('https://github.com/') || !tag.test(release.tag_name) ||
      !Array.isArray(release.assets) || !release.assets.length ||
      release.assets.some(a => a.state !== 'uploaded' || !(a.size > 0) || !a.browser_download_url?.startsWith('https://github.com/'))) {
    throw new Error(repo + ': incomplete public release');
  }
  return release;
}

// Keep same-day kit revisions distinct, e.g. package-2026-12-19.2.
export function releaseLabel(tag) {
  return tag.replace(/^package-(?=\d{4}-\d{2}-\d{2}(?:\.\d+)?$)/, '');
}

export async function changedReleases(tools, lookup = toolRelease) {
  const versions = new Map(tools.map(t => [t.key, t.version]));
  const changed = [];
  for (const [key, repo] of Object.entries(REPOS)) {
    const release = await lookup(repo);
    const version = release ? releaseLabel(release.tag_name) : 'Unreleased';
    if (versions.get(key) !== version) changed.push(key);
  }
  return changed;
}
