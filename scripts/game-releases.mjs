import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function selectDownloads(releases) {
  const result = {};
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const match = /^convergence-(windows|macos)-(\d{1,9}\.\d{1,9}\.\d{1,9})$/.exec(release.tag_name);
    if (!match) continue;
    const [, platform, version] = match;
    const name = `Convergence-${platform}-${version}.zip`;
    const file = release.assets.find(a => a.name === name && a.state === 'uploaded');
    if (!file || !Number.isSafeInteger(file.size) || file.size <= 0 ||
        !/^sha256:[a-f0-9]{64}$/.test(file.digest)) continue;
    const previous = result[platform];
    if (previous && version.localeCompare(previous.version, 'en', {numeric:true}) <= 0) continue;
    result[platform] = { version, bytes:file.size, sha256:file.digest.slice(7) };
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const releases = JSON.parse(readFileSync(0, 'utf8')).flat();
  writeFileSync('src/data/downloads.json', JSON.stringify(selectDownloads(releases), null, 2) + '\n');
}
