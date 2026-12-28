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
  if (response.status === 404 && !live) return null;
  if (!response.ok) throw new Error(repo + ': HTTP ' + response.status);
  const data = await response.json();
  if (!live) return data;
  const release = liveRelease(data);
  if (!release) throw new Error('No complete public Windows and Mac release for Live Tools');
  return release;
}
