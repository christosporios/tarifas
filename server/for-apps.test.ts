// What our own apps fetch, put online after a release (deploy/apps.sh), with a pretended Docker.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const only = { skip: process.platform !== 'linux' && 'the droplet is Linux' };
function droplet() {
  const at = mkdtempSync(join(tmpdir(), 'for-apps-')), bin = join(at, 'bin'), apps = join(at, 'deploy/caddy/apps');
  for (const d of [bin, join(at, 'made'), join(at, 'deploy/caddy')]) mkdirSync(d, { recursive: true });
  for (const f of ['apps.sh', 'apps.caddy']) cpSync(`deploy/${f}`, join(at, 'deploy', f));
  writeFileSync(join(at, 'deploy/caddy/now'), 'import online web-blue web-green city-blue');
  // after: what happens while an image comes
  writeFileSync(join(bin, 'docker'), `#!/bin/bash
echo "$*" >> ${at}/log
case "$1" in
  inspect) echo "tarifas:$(cat ${at}/online)" ;;
  pull) [ -d "${at}/made/\${3##*:}" ] && { [ ! -f ${at}/after ] || . ${at}/after; } ;;
  create) echo "\${2##*:}" ;;
  cp) cp -r "${at}/made/\${2%%:*}" "$3" ;;
  exec) case "$*" in *validate*) cat > ${at}/tried; [ ! -f ${at}/fault ] ;; esac ;;
esac`, { mode: 0o755 });
  const read = (f: string) => (existsSync(join(apps, f)) ? readFileSync(join(apps, f), 'utf8') : null);
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, SRV: at, ROOM: '0', PAUSE: '0', TRIES: '3' };
  const d = {
    at, read,
    online: (v: string) => writeFileSync(join(at, 'online'), v),
    made: (v: string, ...files: string[]) => { for (const d of ['native', 'native-pics']) mkdirSync(join(at, 'made', v, d), { recursive: true }); for (const f of files) writeFileSync(join(at, 'made', v, 'native', f), f); d.list(v, v); },
    list: (v: string, web: string, sign = '') => writeFileSync(join(at, 'made', v, 'native.json'), JSON.stringify({ list: JSON.stringify({ format: 1, web }), sign })),
    get web() { const l = read('native.json'); return l && JSON.parse(JSON.parse(l).list).web; },
    get ours() { return existsSync(join(at, 'deploy/caddy/ours/apps')); },
    old: (f: string) => utimesSync(join(apps, f), 1, 1),
    after: (sh: string) => writeFileSync(join(at, 'after'), sh),
    go: (more = {}, ...how: string[]) => spawnSync('deploy/apps.sh', how, { cwd: at, env: { ...env, ...more } }).status,
    start: () => new Promise((done) => spawn('deploy/apps.sh', { cwd: at, env, stdio: 'ignore' }).on('exit', done)),
    get log() { return existsSync(join(at, 'log')) ? readFileSync(join(at, 'log'), 'utf8') : ''; },
    [Symbol.dispose]: () => rmSync(at, { recursive: true, force: true }),
  };
  return d;
}

test('nothing happens where nobody has asked for it', only, () => {
  using d = droplet();
  d.online('aaaaaaa'), d.made('aaaaaaa', '1');
  assert.equal(d.go(), 0);
  assert.equal(d.log, '');
  assert.equal(d.ours, false);
});
test('the list comes with its files, those of the version before stay for a day, and a way back needs no download', only, () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), '');
  d.online('aaaaaaa'), d.made('aaaaaaa', '1', '2', '3');
  assert.equal(d.go(), 0);
  assert.deepEqual([d.web, ...['native/1', 'native/2'].map(d.read)], ['aaaaaaa', '1', '2']);
  d.old('native/1'), d.old('native/2');
  d.online('bbbbbbb'), d.made('bbbbbbb', '2', '4');
  assert.equal(d.go(), 0);
  assert.deepEqual([d.web, ...['native/1', 'native/2', 'native/3', 'native/4', 'new/native.json'].map(d.read)], ['bbbbbbb', null, '2', '3', '4', null]);
  d.online('aaaaaaa');
  const pulls = d.log.match(/^pull/gm)!.length;
  assert.equal(d.go(), 0);
  assert.equal(d.web, 'aaaaaaa');
  assert.equal(d.log.match(/^pull/gm)!.length, pulls);
});
test('a list never comes over that of a newer release, and whatever is missing leaves the one before', only, () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), '');
  d.online('aaaaaaa'), d.made('aaaaaaa', '1');
  assert.equal(d.go(), 0);
  d.online('ccccccc');
  assert.equal(d.go(), 0, 'GitHub has made none');
  assert.equal(d.web, 'aaaaaaa');
  d.made('ccccccc', '5');
  assert.equal(d.go({ ROOM: '999999999' }), 1, 'the disk is full');
  assert.equal(d.web, 'aaaaaaa');
  d.after(`echo ddddddd > ${d.at}/online`);
  assert.equal(d.go(), 0);
  assert.equal(d.web, 'aaaaaaa', 'there was another release in the meantime');
});
test('what is called by the name of this release but is of another one is not taken', only, () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), '');
  d.online('aaaaaaa'), d.made('aaaaaaa', '1'), d.list('aaaaaaa', 'eeeeeee');
  assert.equal(d.go(), 1);
  assert.deepEqual([d.web, d.read('native/1'), d.ours], [null, null, false]);
});
test('Caddy gets its part when it has found no fault in a copy, once, and loses it when the switch is off', only, () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), ''), writeFileSync(join(d.at, 'fault'), '');
  d.online('aaaaaaa'), d.made('aaaaaaa', '1');
  assert.equal(d.go(), 1);
  assert.equal(d.ours, false);
  assert.doesNotMatch(d.log, /caddy reload/);
  rmSync(join(d.at, 'fault'));
  assert.equal(d.go(), 0);
  assert.equal(readFileSync(join(d.at, 'tried'), 'utf8'), readFileSync('deploy/apps.caddy', 'utf8'));
  assert.equal(d.ours, true);
  assert.equal(d.go(), 0);
  assert.equal(d.log.match(/caddy reload/g)!.length, 1);
  rmSync(join(d.at, 'apps'));
  assert.equal(d.go(), 0);
  assert.deepEqual([d.web, d.ours, d.log.match(/caddy reload/g)!.length], [null, false, 2]);
});
test('one at a time, and the newest release wins', only, async () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), '');
  d.made('aaaaaaa', '1'), d.made('bbbbbbb', '2'), d.after('sleep 1');
  d.online('aaaaaaa');
  const first = d.start();
  while (!/^pull/m.test(d.log)) await new Promise((go) => setTimeout(go, 20));
  d.online('bbbbbbb');
  assert.deepEqual(await Promise.all([first, d.start()]), [0, 0]);
  assert.equal(d.web, 'bbbbbbb');
  assert.deepEqual(d.log.match(/^(create|rm) .*/gm), ['create ghcr.io/christosporios/tarifas-apps:aaaaaaa none', 'rm aaaaaaa', 'create ghcr.io/christosporios/tarifas-apps:bbbbbbb none', 'rm bbbbbbb']);
});
test('a release that was signed once more is fetched once more, when somebody says so', only, () => {
  using d = droplet();
  writeFileSync(join(d.at, 'apps'), '');
  d.online('aaaaaaa'), d.made('aaaaaaa', '1'), d.list('aaaaaaa', 'aaaaaaa', 'early');
  assert.equal(d.go(), 0);
  d.list('aaaaaaa', 'aaaaaaa', 'late');
  assert.equal(d.go(), 0);
  assert.equal(JSON.parse(d.read('native.json')!).sign, 'early');
  assert.equal(d.go({}, 'anew'), 0);
  assert.equal(JSON.parse(d.read('native.json')!).sign, 'late');
});
