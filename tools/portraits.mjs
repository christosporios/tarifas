// The rare passengers as they stand in «Η καριέρα σας» (src/ui/career.js): public/photo/guests/<id>.webp, cut out, from the same model that sits in the cab. Once for each new one in src/game/guests.js:
//   node tools/portraits.mjs [id ...]
// And those whom a follower can choose between, on app/s: public/photo/folk/<number>.webp
//   node tools/portraits.mjs folk
// Needs a Chrome that Playwright can start, and playwright itself, which is in no package.json: npm i --no-save playwright. Without a graphics card it takes half a minute.
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { build } from 'esbuild';
import sharp from 'sharp';
import { FOLK } from '../src/game/folk.js';
import { NAMES } from '../src/game/guests.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(import.meta.dirname, '..'), folk = process.argv[2] === 'folk', OUT = join(ROOT, 'public/photo', folk ? 'folk' : 'guests'), SIZE = 288, DRAWN = 3; // dots, and how many times as large it is drawn
const ids = folk ? FOLK.map((_, i) => i) : process.argv.length > 2 ? process.argv.slice(2) : NAMES;

const PAGE = `
import './here.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LOOKS } from './src/cab/guests.js';
import { FOLK, PURPLE } from './src/game/folk.js';
import { Passenger } from './src/cab/passenger.js';
import { ready } from './src/world/materials.js';
const NAME = ${JSON.stringify(process.argv[3] || '')};
const AT = [-0.36, 1.285, 0.06], TO = [-1.1, ${folk ? 1.165 : 1.236}, 0.262], WIDE = ${folk ? 36 : 28};
const card = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(WIDE, 1, 0.02, 20);
card.setSize(innerWidth, innerWidth);
card.toneMapping = THREE.ACESFilmicToneMapping;
document.body.append(card.domElement);
scene.environment = new THREE.PMREMGenerator(card).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
sun.position.set(1.5, 2.2, 1.6);
sun.target.position.set(-1.1, 1.2, 0.26);
scene.add(sun, sun.target);
eye.position.set(...AT);
eye.lookAt(...TO);
Math.random = () => 0.5; // the same picture every time
const BACK = { tibbs: 1.28, nigel: 1.22, winnie: 1.42, thistlewood: 1.14, faidon: 1.16 }; // a fur hat, a dinosaur or a raven on the arm needs more room
window.sit = async (id) => {
  const { look, who } = typeof id === 'number' ? { look: { ...FOLK[id], top: PURPLE, name: NAME }, who: {} } : LOOKS[id], c = THREE.Color;
  who.wears = who.wears?.filter((k) => k !== 'belt'); // they stand in this picture
  if (!window.p) {
    await ready();
    window.p = new Passenger(scene);
    await p.load(async (path, kind, then) => then(await (await fetch('/public/' + path))[kind]()));
  }
  p.seat({ ...look, top: new c(look.top), legs: new c(look.legs), hair: new c(look.hair), skin: new c(look.skin), ...(typeof id !== 'number' && { guest: id }) }, true);
  p.sits(false); // all of them stand in the same light
  while (p.work && !p.work.next().done);
  p.work = null;
  p.mesh.visible = true;
  p.now.t = p.now.next = 0;
  for (let i = 0; i < 60; i++) (p.now.blink = 5), p.update(0.033, { voice: 0, heard: true, mood: 0, shows: who.holds === 'palm' });
  (eye.fov = WIDE * (BACK[id] ?? 1)), eye.updateProjectionMatrix();
  card.render(scene, eye);
  return card.domElement.toDataURL('image/png');
};
`;
const PARTS = {
  './here.js': `import { settle } from './src/here/page.js'; import city from './src/cities/athens/city.js'; import roads from './src/cities/athens/roads.js'; settle(city, roads);`,
  materials: `import { noises, noiseTexture } from './src/world/textures.js'; export const U = { noise: { value: null }, night: { value: 0 } }; export const ready = async () => { await noises(); U.noise.value = noiseTexture(); };`, // all that a passenger needs of it
};
const { outputFiles: [{ text }] } = await build({
  stdin: { contents: PAGE, resolveDir: ROOT, loader: 'js' }, bundle: true, format: 'esm', write: false, conditions: ['browser'],
  define: { 'process.env.FILE_VERSIONS': '"{}"', 'process.env.NEXT_PUBLIC_FILES': '""', 'process.env.NODE_ENV': '"development"' },
  loader: { '.mp3': 'empty', '.flac': 'empty', '.png': 'empty', '.webp': 'empty', '.woff2': 'empty' },
  plugins: [{ name: 'parts', setup: (b) => {
    b.onResolve({ filter: /^\.\/here\.js$|world\/materials\.js$/ }, ({ path }) => ({ path: path === './here.js' ? path : 'materials', namespace: 'parts' }));
    b.onLoad({ filter: /./, namespace: 'parts' }, ({ path }) => ({ contents: PARTS[path], resolveDir: ROOT }));
  } }],
});
const server = http.createServer((q, s) => {
  if (q.url === '/') return s.setHeader('content-type', 'text/html'), s.end('<body style="margin:0"><script type="module" src="/page.js"></script>');
  if (q.url === '/page.js') return s.setHeader('content-type', 'text/javascript'), s.end(text);
  fs.readFile(join(ROOT, new URL(q.url, 'http://x').pathname), (e, d) => (e ? ((s.statusCode = 404), s.end()) : s.end(d)));
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: SIZE * DRAWN, height: SIZE * DRAWN } });
  page.setDefaultTimeout(0);
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => window.sit);
  fs.mkdirSync(OUT, { recursive: true });
  for (const id of ids) {
    const png = Buffer.from((await page.evaluate((who) => window.sit(who), id)).split(',')[1], 'base64');
    const { size } = await sharp(png).resize(SIZE).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(join(OUT, `${id}.webp`));
    console.log(id, Math.round(size / 1024) + ' KB');
  }
} finally {
  await browser.close();
  server.close();
}
