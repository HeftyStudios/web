import test from 'node:test';
import assert from 'node:assert/strict';
import { selectDownloads } from './game-releases.mjs';
const release = (platform, version) => ({
  tag_name: `convergence-${platform}-${version}`,
  assets: [{ name: `Convergence-${platform}-${version}.zip`, state:'uploaded', size:123, digest:'sha256:'+'a'.repeat(64) }]
});
test('selects highest complete version independently per platform', () => {
  const current = release('windows','0.4.10');
  const newer = release('windows','0.4.11');
  const result = selectDownloads([current, release('macos','0.3.1'), release('windows','0.4.9'),
    {...newer, draft:true}, {...newer, prerelease:true}, {...newer, assets:current.assets},
    {...newer, assets:[{...newer.assets[0], digest:null}]}, release('windows','invalid')]);
  assert.deepEqual(result.windows, {version:'0.4.10',bytes:123,sha256:'a'.repeat(64)});
  assert.equal(result.macos.version,'0.3.1');
  assert.deepEqual(selectDownloads([]), {});
});
