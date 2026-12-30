// Packs the web's own game for the trial: node native/web/bundle.mjs <folder>. The same game.js goes into Chrome and into the program.
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pictures } from './pics.mjs';
import { FIRST, SIGNS, mapOf } from '../../src/cities/signs.js';
// with / on Windows too: the filters below and esbuild's names are written that way
const here = (p) => fileURLToPath(new URL(p, import.meta.url)).replaceAll('\\', '/'), repo = here('../../'), out = resolve(process.argv[2]);
mkdirSync(out, { recursive: true });
/** There is no browser here whose switch for the card one could look for. */
const NONE = `const FLAT = () => \`<p>Ο υπολογιστής σας δεν δίνει στο παιχνίδι την κάρτα γραφικών, και χωρίς αυτήν το ταξί δεν κινείται.</p>
  <ol><li>Εγκαταστήστε το νεότερο πρόγραμμα οδήγησης (driver) της κάρτας, από τη σελίδα της NVIDIA, της AMD ή της Intel.</li>
  <li>Κάντε επανεκκίνηση και ξανανοίξτε τον Ταρίφα.</li>
  <li>Αν παίζετε από απομακρυσμένη επιφάνεια εργασίας, παίξτε από τον ίδιο τον υπολογιστή.</li></ol>\`;`;
/** Nor an address with a sign beside it: whoever said no to the microphone finds it in the settings of the system. */
const SHUT = "${/Win/.test(navigator.platform) ? 'Ανοίξτε το στις Ρυθμίσεις των Windows, «Προστασία προσωπικών δεδομένων και ασφάλεια», «Μικρόφωνο», και για τις εφαρμογές υπολογιστή' : 'Ανοίξτε το στις Ρυθμίσεις συστήματος, «Απόρρητο και ασφάλεια», «Μικρόφωνο»'}";
/** A file that lies beside the code is asked for by its place in the repository. And it is the system that allows the microphone here. */
const served = (path) => readFileSync(path, 'utf8').replace(/new URL\((['`])(\.[^'`]+)\1, import\.meta\.url\)/g, (_, q, f) => `new URL(${q}/_a/${relative(repo, resolve(dirname(path), f)).replaceAll('\\', '/')}${q}, location.origin)`).replace(/const FLAT = \(to\) => `[^`]*`;/, () => NONE).replace("'Η κουβέντα θέλει μικρόφωνο. Επιτρέψτε το από το εικονίδιο δίπλα στη διεύθυνση της σελίδας και πατήστε ξανά.'", () => `\`Η κουβέντα θέλει μικρόφωνο. ${SHUT} και πατήστε ξανά.\``).replace("`Ανοίξτε το από το εικονίδιο ${ANDROID ? 'αριστερά από τη' : 'δίπλα στη'} διεύθυνση της σελίδας.`", () => `\`${SHUT}.\``).replace(/ρυθμίσεις του browser|Ο browser περιμένει/g, (s) => s.replace('browser', 'υπολογιστή' + (s[0] === 'Ο' ? 'ς' : '')));
const beside = { name: 'beside', setup(b) { b.onLoad({ filter: /[\\/]src[\\/].*\.js$/ }, (a) => ({ loader: 'js', contents: served(a.path) })); } };
/** Two things that web/gl.js keeps to itself and web/wgpu.js has to know. */
const open = { name: 'open', setup(b) { b.onLoad({ filter: /native[\\/]web[\\/]gl\.js$/ }, (a) => ({ loader: 'js', contents: readFileSync(a.path, 'utf8').replace('  gl.keeps =', '  gl.trial = { S, ends: here_ends };\n  gl.keeps =') })); } };
const how = { bundle: true, absWorkingDir: repo.slice(0, -1), // esbuild writes the files' names from there into the code, and tools/list.mjs cuts it at them
  target: 'es2024', logLevel: 'error', plugins: [beside, open], define: { 'process.env.FILE_VERSIONS': '"{}"', 'process.env.NEXT_PUBLIC_FILES': '""', 'process.env.NEXT_PUBLIC_DEBUG': '"1"', 'process.env.BUILD': JSON.stringify(process.env.WEB_COMMIT ?? 'trial'), 'process.env.NODE_ENV': '"production"', 'import.meta.env.DEV': 'false' }, minifySyntax: true };
// main.js waits in the middle of itself, which only a module may, or a function like this
/** Every city with streets of its own, as the web's own list has them: a second Athens is the page of the first. */
const STREETS = Object.keys(SIGNS).filter((id) => mapOf(id) === id), each = (file) => Object.fromEntries(STREETS.map((id) => [id === FIRST ? file : `${id}.${file}`, `${repo}src/cities/${id}/${file}.js`]));
await build({ ...how, entryPoints: each('game'), format: 'esm', outdir: out, banner: { js: '(async () => { await globalThis.asServed?.();' }, footer: { js: '})().catch((e) => console.error("[game]", e?.stack ?? e));' } });
await build({ ...how, entryPoints: { ...each('worker'), 'thin.worker': repo + 'src/world/thin.worker.js', 'dots.worker': repo + 'src/world/dots.worker.js' }, format: 'iife', outdir: out });
await build({ ...how, entryPoints: [here('ways.js')], format: 'iife', outfile: out + '/ways.js' });
cpSync(`${repo}node_modules/@mediabunny/aac-encoder/dist/bundles/mediabunny-aac-encoder.worker.js`, out + '/aac.worker.js');
for (const f of ['browser.js', 'film.js', 'mirror.js', 'watch.js', 'follow.js', 'sound.js', 'page.js', 'page.html', 'measure.js', 'chrome.html']) cpSync(here(f), `${out}/${f}`);
// which page belongs to which city, for the code that stands in for the browser
writeFileSync(out + '/phone.js', `globalThis.CITIES = ${JSON.stringify(Object.fromEntries(Object.entries(SIGNS).map(([id, { path }]) => [id, { path, page: mapOf(id) }])))};\n${readFileSync(here('phone.js'), 'utf8')}`);
for (const [f, to] of [['street-wide.avif', 'street.avif'], ['behind-wide.png', 'behind.png']]) cpSync(`${repo}app/(game)/${f}`, `${out}/${to}`);
if (!existsSync(out + '/pics')) await pictures(out + '/pics');
