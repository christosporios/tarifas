// How a merge goes online (deploy/up.sh, and `follow` in deploy/first-boot.sh), with a pretended Docker and GitHub: which commit it is in the end, and who has built it.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const MADE = 'image', PASSED = 'passed';
/** A droplet with an empty /srv, and a repository with one commit. room: it is large enough for the other cities (TOWNS in up.sh) too. */
function droplet(room = false) {
  const at = mkdtempSync(join(tmpdir(), 'release-')), repo = join(at, 'repo'), srv = join(at, 'srv'), bin = join(at, 'bin'), said = join(at, 'said'), log = join(at, 'log');
  for (const d of [repo, srv, join(srv, 'hello'), bin, said]) mkdirSync(d);
  const git = (...a: string[]) => execFileSync('git', ['-c', 'user.name=x', '-c', 'user.email=x@x', '-C', repo, ...a], { encoding: 'utf8' }).trim();
  const tool = (name: string, text: string) => writeFileSync(join(bin, name), `#!/bin/bash\n${text}\n`, { mode: 0o755 });
  for (const name of ['systemctl', 'systemd-run', 'nsenter', 'getent', 'cmp']) tool(name, 'exit 0'); // with cmp the timer for the backups is there already: nothing is written to the real /etc
  tool('docker', `echo "$*" >> ${log}
case "$1 $2" in
  'pull -q' | 'manifest inspect') grep -qsx success "${said}/\${3##*:}-${MADE}"; exit ;;
  cp*/thessaloniki/*) [ -f ${at}/further ] || exit 1 ;; # a web from before that city had a map
esac
[ "$1" = cp ] || exit 0
to="$3"; [[ $2 == */. ]] || { to="$3/\${2##*/}"; mkdir "$to"; }
echo x > "$to/a.0123ab.bin$([[ $2 != *packed* ]] || echo .br)"; echo x > "$to/index.json"`);
  tool('curl', `url="\${*: -1}"; of=\${url#*commits/}; f="${said}/\${of%%/*}-\${url##*=}"; [ ! -f "$f" ] || echo "{\\"conclusion\\": \\"$(cat "$f")\\"}"`);
  tool('sleep', `[ ! -f ${at}/later ] || { mv ${at}/later ${at}/now; bash ${at}/now; }`); // time passes
  writeFileSync(join(srv, 'branch'), 'main'), writeFileSync(join(srv, 'env'), 'SITE_URL=https://www.tarifas.cab\n'), writeFileSync(log, '');
  git('init', '-q', '-b', 'main'), cpSync('deploy', join(repo, 'deploy'), { recursive: true, filter: (f) => !/caddy\/(now|kept)/.test(f) });
  /** What GitHub says about a commit. An image is there once its check says success. */
  const says = (commit: string, check: string, how: string) => writeFileSync(join(said, `${commit}-${check}`), how);
  /** Thessaloniki has a map in the repository, and `web`: the web that is online has it too. */
  const further = (web: boolean) => (mkdirSync(join(repo, 'public/thessaloniki/map'), { recursive: true }), writeFileSync(join(repo, 'public/thessaloniki/map/graph.json'), '{}'), web && writeFileSync(join(at, 'further'), ''));
  /** Another commit is merged while the droplet waits. */
  const later = (passed: string, made: string) => writeFileSync(join(at, 'later'), `cd ${repo}; git -c user.name=x -c user.email=x@x commit -q --allow-empty -m y; b=${said}/$(git rev-parse HEAD); echo ${passed} > $b-${PASSED}; echo ${made} > $b-${MADE}`);
  const commit = () => (git('add', '-A'), git('commit', '-q', '--allow-empty', '-m', 'x'), git('rev-parse', 'HEAD'));
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, AT: srv, SRV: srv, REPO: `file://${repo}`, PAUSE: '0', ROOM: '0', ENOUGH: room ? '0' : '9999999', GIT_CONFIG_GLOBAL: '/dev/null' };
  writeFileSync(join(bin, 'follow'), /<<'F'\n([^]*?)\nF\n/.exec(readFileSync('deploy/first-boot.sh', 'utf8'))![1], { mode: 0o755 });
  const read = (f: string) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
  return {
    says, commit, later, further, srv,
    get newest() { return git('rev-parse', 'HEAD'); },
    /** The droplet looks for a new commit, as it does every minute. */
    look: () => spawnSync('follow', { env }).status,
    byHand: () => spawnSync(join(srv, 'game/deploy/up.sh'), { env }).status,
    get online() { return /online: (\w+), city \w+\n$/.exec(read(join(srv, 'hello/index.html')))?.[1]; },
    /** What Caddy still has of the webs before. */
    get kept() { return readdirSync(join(srv, 'game/deploy/caddy/kept'), { recursive: true, encoding: 'utf8' }).filter((f) => /\.\w+$/.test(f)).sort(); },
    /** What Caddy knows of another city. */
    town: (id: string) => read(join(srv, 'game/deploy/caddy/more', id)).trim(),
    get built() { return [...read(log).matchAll(/^build .*-f deploy\/Dockerfile.*BUILD_SHA=(\w+)/gm)].map((m) => m[1]); },
    get docker() { return read(log).trim().split('\n'); },
    get asked() { return read(log).match(/^pull /gm)!.length; },
    [Symbol.dispose]: () => rmSync(at, { recursive: true, force: true }),
  };
}
const short = (commit: string) => commit.slice(0, 7), only = { skip: process.platform !== 'linux' && 'the droplet is a Linux' };

test('a commit whose image is there goes online, and nothing is built', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
  assert.equal(d.look(), 0);
  assert.deepEqual([d.online, d.built], [short(a), []]);
});

test('what building leaves behind goes with every release, and not after a day', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success'), d.look();
  assert.ok(d.docker.some((l) => l.startsWith('build ')));
  assert.equal(d.docker.at(-1), 'builder prune -af');
});

test('a new version gets its share of the processors once it is well, and before anybody is sent to it', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success'), d.look();
  const at = (what: RegExp) => d.docker.findIndex((l) => what.test(l)), order = [at(/ up .*--wait .*web-\w+ city-\w+$/), at(/^update --cpu-shares 4096 tarifas-web-/), at(/^update --cpu-shares 10240 tarifas-city-/), at(/ exec .*city\/begin/)];
  assert.ok(order[0] >= 0 && order.every((n, i) => !i || n > order[i - 1]), `${order}: ${d.docker.join('\n')}`);
  for (const [, n] of readFileSync('deploy/compose.yaml', 'utf8').matchAll(/^ +cpu_shares: (\d+)/gm)) assert.ok(+n < 1024, 'whoever starts comes after everybody else');
});

test('while an image hangs at GitHub, a newer commit that is ready goes online in its place', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success');
  d.later('success', 'success');
  assert.notEqual(d.look(), 0);
  assert.deepEqual([d.online, d.built], [undefined, []]);
  assert.equal(d.look(), 0);
  assert.notEqual(d.newest, a);
  assert.deepEqual([d.online, d.built], [short(d.newest), []]);
});

test('the pieces of the map stay for a day, those of every city that the web before had', only, () => {
  for (const web of [false, true]) {
    using d = droplet();
    const athens = ['pieces/a.0123ab.bin', 'pieces/a.0123ab.bin.br'];
    if (web) d.further(true);
    for (let n = 0; n < 2; n++) {
      if (n && !web) d.further(false);
      const a = d.commit();
      d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
      assert.equal(d.look(), 0);
      assert.equal(d.online, short(a));
    }
    assert.deepEqual(d.kept.filter((f) => f.includes('pieces')), web ? [...athens, ...athens.map((f) => 'thessaloniki/' + f)] : athens);
  }
});

test('a newer one that is not ready either changes nothing: after the usual wait the droplet builds', only, () => {
  for (const [passed, made] of [['failure', 'success'], ['success', '']]) {
    using d = droplet();
    const a = d.commit();
    d.says(a, PASSED, 'success'), d.later(passed, made);
    assert.equal(d.look(), 0);
    assert.deepEqual([d.online, d.built, d.asked], [short(a), [short(a)], 12]);
  }
});

test('and at once when GitHub has given up', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'cancelled'); // which is what it says when the time was up
  assert.equal(d.look(), 0);
  assert.deepEqual([d.online, d.built, d.asked], [short(a), [short(a)], 1]);
});

test('whoever puts a version online by hand gets that one', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
  d.look();
  const b = d.commit();
  d.says(b, PASSED, 'success'), d.says(b, MADE, 'success');
  writeFileSync(join(d.srv, 'tried'), b), d.says(a, MADE, '');
  assert.equal(d.byHand(), 0);
  assert.deepEqual([d.online, d.built], [short(a), [short(a)]]);
});

test('another city gets its server after Athens has changed over, and only where there is room for it', only, () => {
  for (const room of [true, false]) {
    using d = droplet(room);
    d.further(true);
    const a = d.commit();
    d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
    assert.equal(d.look(), 0);
    const at = (what: RegExp) => d.docker.findIndex((l) => what.test(l)), athens = at(/ exec .*city-(blue|green) .*city\/begin/), up = at(/ up .*--wait .*city-thessaloniki-blue$/);
    assert.ok(athens >= 0 && (room ? up > athens : up < 0), d.docker.join('\n'));
    assert.equal(d.town('thessaloniki'), room ? 'import {args[0]} thessaloniki city-thessaloniki-blue' : '');
  }
});
