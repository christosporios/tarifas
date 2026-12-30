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
  for (const name of ['systemctl', 'systemd-run', 'nsenter', 'getent', 'cmp', 'du']) tool(name, 'exit 0'); // with cmp the timer for the backups is there already: nothing is written to the real /etc
  tool('docker', `echo "$*" >> ${log}
case "$1 $2" in
  'pull -q' | 'manifest inspect') grep -qsx success "${said}/\${3##*:}-${MADE}"; exit ;;
  compose*) [[ "$*" != *tools/settled.mjs* ]] || [ ! -f ${at}/unsettled ] || exit 1 ;; # the front has not changed the database yet
  cp*/thessaloniki/*) [ -f ${at}/further ] || exit 1 ;; # a web from before that city had a map
esac
if [ -d ${at}/box ]; then # what runs, and which image it was started with
  if [ "$1" = compose ] && [[ " $* " == *" up "* ]]; then for name in $(grep -oE '(web|city)[a-z-]*-(blue|green)' <<< "$*"); do
    case $name in web-*) echo "tarifas:$WEB" ;; city-blue | city-green) echo "tarifas-city:$CITY" ;; *) echo "tarifas-town:$TOWN" ;; esac > "${at}/box/tarifas-$name-1"; done; fi
  if [ "$1" = inspect ] && [ -f "${at}/box/$4" ]; then case $3 in *Image*) cat "${at}/box/$4" ;; *Running*) echo true ;; esac; fi
fi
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
  const further = (web: boolean, map = '{}') => (mkdirSync(join(repo, 'public/thessaloniki/map'), { recursive: true }), writeFileSync(join(repo, 'public/thessaloniki/map/graph.json'), map), web && writeFileSync(join(at, 'further'), ''));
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
    byHand: (...what: string[]) => spawnSync(join(srv, 'game/deploy/up.sh'), what, { env }).status,
    /** It is no front, but a machine with this city alone. settled: the database is as this version wants it. */
    outpost: (id: string) => Object.entries({ role: `city ${id}`, front: 'http://10.0.0.1:5181', near: '10.0.0.2', env: 'SITE_URL=https://www.tarifas.cab\nDATABASE_URL=x\n' }).forEach(([f, text]) => writeFileSync(join(srv, f), text)),
    settled: (yes: boolean) => (yes ? rmSync(join(at, 'unsettled'), { force: true }) : writeFileSync(join(at, 'unsettled'), '')),
    /** From now on Docker remembers what it has started. */
    remember: () => mkdirSync(join(at, 'box')),
    /** The version of a server that Docker has started last. */
    runs: (name: string) => read(join(at, 'box', `tarifas-${name}-1`)).trim(),
    get online() { return [...read(join(srv, 'hello/index.html')).matchAll(/online: ([0-9a-f]{7}), city \w+\n/g)].at(-1)?.[1]; },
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

test('of what git has fetched only the version online stays', only, () => {
  using d = droplet();
  const go = () => { const a = d.commit(); return d.says(a, PASSED, 'success'), d.says(a, MADE, 'success'), a; }, dir = join(d.srv, 'game/.git'), packs = join(dir, 'objects/pack');
  const has = (commit: string) => spawnSync('git', ['-C', join(d.srv, 'game'), 'cat-file', '-e', commit]).status === 0;
  go(), d.look(); // the one it was cloned with stays: a branch leads to it
  const a = go();
  assert.equal(d.look(), 0);
  writeFileSync(join(packs, 'tmp_pack_x'), 'cut short'), writeFileSync(join(dir, 'gc.log'), 'failed'); // as git leaves it when it is stopped in the middle
  const b = go();
  assert.equal(d.look(), 0); // so it can still fetch the next
  assert.equal(d.online, short(b));
  assert.deepEqual([has(a), has(b)], [false, true]);
  assert.deepEqual(readdirSync(packs).filter((f) => !/\.(idx|rev)$/.test(f)).map((f) => f.replace(/-.*\./, '.')), ['pack.pack']);
  assert.ok(!existsSync(join(dir, 'gc.log')));
});

test('what building leaves behind goes with every release, and not after a day', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success'), d.look();
  assert.ok(d.docker.some((l) => l.startsWith('build ')));
  assert.ok(d.docker.indexOf('builder prune -af') > d.docker.findLastIndex((l) => / up /.test(l)));
  assert.ok(d.docker.some((l) => /^exec -i tarifas-db-1 psql .* v=\d* MB before the sweep/.test(l)), 'and what is on the disk is written down');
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

test('what Caddy hands out by itself is there before anybody is sent to a new web, and what is missing does not stop it', only, () => {
  using d = droplet();
  const a = d.commit();
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
  assert.equal(d.look(), 0);
  const started = d.docker.findIndex((l) => / up .*--wait .*web-\w+ city-\w+$/.test(l)), web = /web-\w+/.exec(d.docker[started])![0], code = d.docker.findIndex((l, i) => i > started && l.startsWith(`cp tarifas-${web}-1:/app/.next/static `)), sent = d.docker.findIndex((l, i) => i > started && l.includes('caddy reload'));
  assert.ok(started >= 0 && code > started && sent > code, `${started} ${code} ${sent}`);
  assert.ok(d.kept.includes('_next/static/a.0123ab.bin'));
  assert.ok(d.kept.includes('spoken/a.0123ab.bin'));
});

test('a newer one that is not ready either changes nothing: after the usual wait the droplet builds', only, () => {
  for (const [passed, made] of [['failure', 'success'], ['success', '']]) {
    using d = droplet();
    const a = d.commit();
    d.says(a, PASSED, 'success'), d.later(passed, made);
    assert.equal(d.look(), 0);
    assert.deepEqual([d.online, d.built, d.asked], [short(a), [short(a)], 20]);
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

test('the way back takes every city along that has changed, and leaves the others alone', only, () => {
  using d = droplet(true);
  d.remember();
  const release = (map: string) => {
    d.further(true, map);
    const a = d.commit();
    d.says(a, PASSED, 'success'), d.says(a, MADE, 'success');
    assert.equal(d.look(), 0);
    return now();
  }, now = () => { const at = d.town('thessaloniki').split(' ')[3]; return { web: d.online, at, is: d.runs(at) }; };
  const old = release('1'), same = release('1'), changed = release('2');
  assert.ok(old.at === same.at && same.at !== changed.at && same.is !== changed.is, JSON.stringify([old, same, changed]));
  assert.equal(d.byHand('back'), 0);
  assert.deepEqual(now(), same);
  assert.equal(d.byHand('back'), 0);
  assert.deepEqual(now(), changed, 'and forward again');
});

test('a city on a machine of its own does not begin before the front has changed the database, and comes back to it by itself', only, () => {
  using d = droplet();
  d.outpost('thessaloniki2'), d.further(false);
  const a = d.commit(), began = () => d.docker.filter((l) => / up .*city-(blue|green)$/.test(l)).length;
  d.says(a, PASSED, 'success'), d.says(a, MADE, 'success'), d.settled(false);
  assert.notEqual(d.look(), 0);
  assert.deepEqual([began(), d.built], [0, []]);
  assert.ok(!existsSync(join(d.srv, 'tried')), 'so the next look tries it once more');
  d.settled(true), d.look();
  assert.equal(began(), 1, d.docker.join('\n'));
});
