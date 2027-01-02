// The pictures of a street that the start page shows until the city has loaded (app/(game)/still.tsx), upright and wide, on an ordinary day and at Christmas; what of them is further away
// than the post of the road signs (`behind`, a mask); and the card that is shown where somebody passes on the address. Prints LOOK.lean of src/cities/<id>/look.js: how the view is turned there.
//   CITY_ID=patra npm run dev, and then: node tools/still.mjs patra [http://localhost:5180] [wide|tall|card …]        some minutes without a graphics card
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const need = createRequire(import.meta.url), { chromium } = need('playwright');
const [id = 'patra', home = 'http://localhost:5180', ...only] = process.argv.slice(2), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const INTO = path.join(ROOT, 'app/(game)', id), POST = 13, DAYS = { street: '2026-11-18T10:00:00Z', xmas: '2026-12-20T10:00:00Z' }, HOUR = 14.8; // metres to the post, when each is taken, and what the clock of the city says then
const SIZE = { wide: [720, 405], tall: [312, 675] }, does = (what) => !only.length || only.includes(what);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function take(shape, day) {
  const [width, height] = SIZE[shape], page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(300_000);
  await page.addInitScript((then) => {
    const D = Date, now = performance.now.bind(performance), raf = requestAnimationFrame.bind(window);
    window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(Date.now()); } static now() { return then + performance.now(); } };
    performance.now = () => window.held ?? now(); // held: nothing moves between one picture and the next
    window.requestAnimationFrame = (f) => raf((t) => f(window.held ?? t));
  }, Date.parse(DAYS[day]));
  await page.goto(`${home}/${id}?alone&q=high`, { waitUntil: 'commit' });
  await page.waitForFunction(() => document.querySelector('.start.fit') && window.dbg, null, { timeout: 280_000 });
  await page.addStyleTag({ content: '#ui, #still, nextjs-portal { display: none !important } #view { transform: none !important }' });
  await page.evaluate(() => { const o = dbg.street.onward; o.clear(), (o.update = () => {}); dbg.view.adapt = () => {}; });
  for (let calm = 0, t = 0; calm < 4 && t < 240; t++) (calm = (await page.evaluate(() => dbg.city.pending)) ? 0 : calm + 1), await page.waitForTimeout(500);
  await page.evaluate((hour) => { const { clock, weather, U } = dbg; (clock.hour = hour), weather.set('clear'), weather.snap(), (weather.wet = weather.felt = U.wet.value = 0); }, HOUR);
  await page.waitForTimeout(9000);
  const lean = await page.evaluate(() => { const q = dbg.car, e = dbg.camera.rotation.clone().reorder('YXZ'); window.held = performance.now(); return { pitch: e.x, roll: e.z, x: q.x, z: q.z, h: q.h, hour: dbg.clock.hour }; });
  const shot = async () => (await page.waitForTimeout(2500), page.screenshot({ timeout: 120_000 }));
  const all = await shot();
  await sharp(all).avif({ quality: 58, effort: 7 }).toFile(path.join(INTO, `${day}-${shape}.avif`));
  console.log(shape, day, JSON.stringify(lean));
  if (day === 'street') {
    fs.writeFileSync(`/tmp/still-${id}-${shape}.png`, all);
    // the ground where the post stands, from the left to the right: what is lower is nearer
    const foot = await page.evaluate((far) => { const { car, city, camera, THREE } = dbg, c = Math.cos(car.h), n = Math.sin(car.h); camera.updateMatrixWorld(); return Array.from({ length: 81 }, (_, k) => { const r = k - 40, x = car.x + c * far - n * r, z = car.z + n * far + c * r, v = new THREE.Vector3(x, city.H(x, z), z).project(camera); return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]; }); }, POST);
    await mask(shape, foot);
  }
  await page.close();
}
/** Transparent where the cabin is, or the ground before the post. The cabin is the same in every city, so its windows are in the masks of the two that there were first. */
async function mask(shape, foot) {
  const { left } = (await import(`../src/cities/${id}/city.js`)).default;
  const [w, h] = SIZE[shape], first = await Promise.all(['', 'thessaloniki'].map((c) => sharp(path.join(ROOT, 'app/(game)', c, `behind-${shape}.png`)).ensureAlpha().raw().toBuffer())), out = Buffer.alloc(w * h * 4);
  const line = (x) => { const k = Math.max(1, foot.findIndex(([a]) => a > x)), [ax, ay] = foot[k - 1], [bx, by] = foot[k]; return ay + ((by - ay) * (x - ax)) / (bx - ax || 1); };
  for (let x = 0; x < w; x++) {
    const seen = (y) => first.some((m) => m[(y * w + x) * 4 + 3] > 127), low = Math.min(h, Math.ceil(line(x)));
    for (let y = 0; y < low; y++) out[(y * w + (left ? w - 1 - x : x)) * 4 + 3] = seen(y) ? 255 : 0; // where they drive on the left it is all the other way round (src/side.js)
  }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, colours: 2 }).toFile(path.join(INTO, `behind-${shape}.png`));
  console.log(shape, 'the ground at the post:', foot.filter((_, k) => k % 10 === 0).map((p) => p.map(Math.round).join()).join(' '));
}
for (const shape of ['wide', 'tall']) if (does(shape)) for (const day of does('xmas') ? ['street', 'xmas'] : ['street']) await take(shape, day);

if (does('card')) {
  const { CITIES } = await import('../src/cities/all.js'), { real } = await import('../src/cities/signs.js'), page = await browser.newPage({ viewport: { width: 1200, height: 630 } }), { cab, ink, warm } = CITIES[id].poster;
  const at = async (shape) => 'data:image/png;base64,' + (await sharp(path.join(INTO, `street-${shape}.avif`)).png().toBuffer()).toString('base64');
  const face = (name, file, more = '') => `@font-face { font-family: ${name}; ${more} src: url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'src/ui/fonts', file + '.woff2')).toString('base64')}) }`;
  await page.setContent(`<style>${face('Oi', 'oi-greek')} ${face('Commissioner', 'commissioner-latin', 'font-weight: 100 900; unicode-range: U+0000-00FF;')} ${face('Commissioner', 'commissioner-greek', 'font-weight: 100 900; unicode-range: U+0370-03FF;')}
    html, body { margin: 0; background: ${cab} } main { position: relative; width: 1200px; height: 630px; overflow: hidden; background: ${cab}; color: ${ink} }
    h1 { position: absolute; left: 52px; top: 36px; margin: 0; font: 400 158px/1 Oi } p { position: absolute; left: 54px; margin: 0; font: 800 56px/1.2 Commissioner } img { position: absolute; display: block; border: 9px solid #6d6c6e; box-sizing: border-box; background: #222 }
  </style><main><h1>ΤΑΡΙΦΑΣ</h1><p style="top:252px;color:${warm}">Οδηγείτε ταξί<br>${real(id).replace(/ (?=\S+$)/, '<br>')}</p><p style="top:538px;font-size:30px;font-weight:700">www.tarifas.cab</p>
  <img src="${await at('wide')}" style="left:580px;top:216px;width:608px;height:392px;object-fit:cover;border-radius:22px"><img src="${await at('tall')}" style="left:508px;top:312px;width:166px;height:352px;object-fit:cover;border-radius:22px"></main>`);
  await page.waitForTimeout(1500);
  await sharp(await page.screenshot()).jpeg({ quality: 84, progressive: true }).toFile(path.join(ROOT, 'public/icons', `share-${id}.jpg`));
}
await browser.close();
