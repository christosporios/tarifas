// Lets a tool that makes a folder out of other files stop at once when it would only make the same again: tools/pieces.mjs.
// What a run depends on is not written down anywhere by hand, as a list like that is wrong one day, and then players get an old map. The run itself is watched: every module that it loads, every file
// and folder that it reads or looks for, and every variable of the environment that it asks for. All that goes into its mark, with what the folder had in it afterwards, and the next one starts by looking whether all of it is still so.
// If a run does something that cannot be watched here, there is no mark, and the next one does all the work again. Only the clock and chance are not noticed: whatever is made like this must not depend on them.
import childProcess, { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { registerHooks, syncBuiltinESMExports } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import threads, { threadId } from 'node:worker_threads';

const ROOT = join(import.meta.dirname, '..'), NODE = `${process.version} ${process.arch}`, FOR = 'MARK_OF_THIS_RUN', PART = 'MARK_OF_THIS_THREAD';
const { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, unlinkSync, writeFileSync } = fs; // as they are before anybody watches them
const sha = (v) => createHash('sha1').update(v).digest('hex');
const or = (get) => { try { return get(); } catch { return null; } };
const names = (dir) => readdirSync(dir).sort();

/** How to look at each kind of thing that a run may depend on. null: it is not there. */
const LOOK = {
  file: (path) => or(() => sha(readFileSync(path))),
  folder: (path) => or(() => sha(names(path).join('\n'))),
  there: (path) => existsSync(path),
  real: (path) => or(() => relative(ROOT, realpathSync(path))), // Node asks for it with every module
};
/** All that is in a folder, names and contents, in one number. */
const contents = (dir) => or(() => {
  const all = createHash('sha1');
  for (const f of readdirSync(dir, { recursive: true }).sort()) {
    const path = join(dir, f), file = statSync(path).isFile();
    all.update(`${f}\n${file ? sha(readFileSync(path)) : ''}\n`);
  }
  return all.digest('hex');
});

/** Whether a run with this environment would make what is there already. */
export function unchanged(mark, env = process.env) {
  const was = or(() => JSON.parse(readFileSync(mark, 'utf8')));
  if (!was || was.node !== NODE) return false;
  return Object.entries(was.env).every(([k, v]) => (env[k] ?? null) === v)
    && Object.entries(LOOK).every(([kind, look]) => Object.entries(was[kind]).every(([path, v]) => look(resolve(ROOT, path)) === v))
    && contents(resolve(ROOT, was.out)) === was.made;
}

/** Runs a tool, watched, in a process of its own. It has to say `done` at the end, or there is no mark. */
export function run(tool, mark, env = process.env) {
  rmSync(mark, { force: true });
  return new Promise((good, bad) => {
    spawn(process.execPath, ['--import', import.meta.url, tool], { env: { ...env, [FOR]: resolve(mark) }, stdio: 'inherit' }).on('error', bad).on('exit', (code, signal) => (code === 0 ? good() : bad(new Error(`${relative(ROOT, tool)}: ${signal || code}`))));
  });
}

/** What this process has seen so far, if it is one that `run` began. */
export let watched = null;
let known = 0;
/** Lets a program run that cannot be watched, by somebody who knows every file that it reads. begin(): starts it, at once. */
export function reads(files, begin) {
  for (const f of files) fs.readFileSync(f); // before it does: see `watch`
  known++;
  try { return begin(); } finally { known--; }
}
const helpers = []; // threads that the tool began: each says what it has seen when it is over
/** The tool has made all of this folder. */
export async function done(out) {
  if (!watched) return;
  for (const part of await Promise.all(helpers)) {
    const its = or(() => JSON.parse(readFileSync(part, 'utf8')));
    or(() => unlinkSync(part));
    if (!its) watched.lost ||= 'a thread that did not end well';
    else for (const kind in its) kind === 'lost' ? (watched.lost ||= its.lost) : Object.assign(watched[kind], { ...its[kind], ...watched[kind] }); // what was seen first counts
  }
  const { mark, lost, ...saw } = watched;
  if (lost) return console.warn(`Next time all of this is made again: ${lost} cannot be watched (tools/unchanged.mjs)`);
  mkdirSync(dirname(mark), { recursive: true, mode: 0o700 }); // .data, where the database at home is as well: tools/db.mjs
  writeFileSync(`${mark}.new`, JSON.stringify({ node: NODE, out: relative(ROOT, out), made: contents(out), ...saw }));
  renameSync(`${mark}.new`, mark);
}

function watch(mark) {
  const real = process.env;
  watched = { mark, lost: '', env: {}, file: {}, folder: {}, there: {}, real: {} };
  // Before the tool gets it: if somebody changes a file in between, the mark is of the old one, and the work is done once too often instead of once too few
  let inside = 0; // what they call themselves, and what is called to look, is not the tool's
  const saw = (kind, path) => {
    const full = path instanceof URL ? fileURLToPath(path) : resolve(String(path)), key = relative(ROOT, full);
    if (key in watched[kind]) return;
    inside++;
    watched[kind][key] = LOOK[kind](full);
    inside--;
  };
  const lose = (what) => void (watched.lost ||= what);

  const wrap = (of, name, before) => {
    const real = of[name];
    of[name] = function (...a) {
      if (!inside) before(...a);
      inside++;
      try { return real.apply(this, a); } finally { inside--; }
    };
  };
  wrap(fs, 'readFileSync', (path) => (typeof path === 'number' ? lose('a file by its number') : saw('file', path)));
  wrap(fs, 'existsSync', (path) => saw('there', path));
  wrap(fs, 'realpathSync', (path) => saw('real', path));
  wrap(fs, 'readdirSync', (path, how) => (how?.recursive || how?.withFileTypes ? lose('readdirSync with options') : saw('folder', path)));
  wrap(fs, 'openSync', (path, how = 'r') => (typeof how === 'number' ? how & fs.constants.O_WRONLY : /^[wa]x?$/.test(how)) || lose('fs.openSync')); // writeFileSync goes through it
  const WRITES = /^(write|append|mkdir|mkdtemp|rm|rmdir|unlink|rename|close|fsync|fdatasync|chmod|utimes|_|[A-Z]|to)/;
  for (const [of, path] of [[fs, 'fs'], [fs.promises, 'fs.promises'], [childProcess, 'child_process']]) {
    for (const name of Object.keys(of)) if (typeof of[name] === 'function' && !WRITES.test(name) && !(of === fs && /^(readFileSync|existsSync|realpathSync|readdirSync|openSync)$/.test(name))) wrap(of, name, () => (known && of === childProcess) || lose(`${path}.${name}`));
  }
  // A thread has a watch of its own, as it has its own fs. It comes with --import, like that of the process
  const { Worker } = threads;
  threads.Worker = class extends Worker {
    constructor(url, how = {}) {
      const part = `${mark}.${threadId}.${helpers.length}`;
      if (how.env || how.execArgv || how.eval) lose('a thread with settings of its own');
      super(url, { ...how, env: { ...real, [PART]: part } });
      helpers.push(new Promise((ok) => this.once('exit', () => ok(part))));
    }
  };
  syncBuiltinESMExports(); // for those who write import { readFileSync } from 'node:fs'
  wrap(globalThis, 'fetch', () => lose('fetch'));

  saw('file', import.meta.filename); // it was loaded before it could watch
  /** What the names in an import mean stands in the package.json of whoever imports, or in that of the package. */
  const packageOf = (dir) => {
    const path = join(dir, 'package.json');
    if (relative(ROOT, path) in watched.file) return;
    saw('file', path);
    if (!existsSync(path) && dirname(dir) !== dir) packageOf(dirname(dir));
  };
  registerHooks({
    load(url, context, next) {
      if (url.startsWith('file:')) {
        const path = fileURLToPath(url);
        saw('file', path), packageOf(dirname(path));
      } else if (!url.startsWith('node:')) lose(url.slice(0, 40));
      else if (/^node:(https?|http2|net|sqlite)$/.test(url)) lose(url);
      return next(url, context);
    },
  });

  const asked = (k) => typeof k === 'string' && (watched.env[k] ??= real[k] ?? null);
  process.env = new Proxy(real, {
    get: (of, k) => (asked(k), of[k]),
    has: (of, k) => (asked(k), k in of),
    ownKeys: (of) => (lose('all of process.env'), Reflect.ownKeys(of)),
  });
}

if (process.env[FOR]) {
  const mark = process.env[FOR];
  delete process.env[FOR];
  watch(mark);
}
if (process.env[PART]) {
  const part = process.env[PART];
  delete process.env[PART];
  watch(part);
  process.on('exit', () => {
    const { mark, ...saw } = watched;
    if (helpers.length) saw.lost ||= 'a thread of a thread';
    mkdirSync(dirname(part), { recursive: true, mode: 0o700 });
    writeFileSync(part, JSON.stringify(saw));
  });
}
