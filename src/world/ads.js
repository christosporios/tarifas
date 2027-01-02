// What hangs in the bus shelters: one texture with a layer for each advert that is on in /admin. Nobody waits for it: until the list is here the panels
// are blank, and when it does not come within a second and a half the game's own twelve go up. Uploaded pictures get a little longer, and until then the game's
// own hang alone. The rules are in posters.js.
import * as THREE from 'three';
import { CITY } from '#here';
import { LOOK } from '#look';
import { SMALL } from '../level.js';
import { free, once } from './free.js';
import { H, MOST, POSTERS, W, hang, vacant } from './posters.js';
import { picture as facing } from '../facing.js';

const w = SMALL ? W / 2 : W, h = SMALL ? Math.floor(H / 2) : H, OWN = POSTERS.map((p) => p.id);
const wait = (ms) => new Promise((go) => setTimeout(go, ms));

function sheet(data, wide, high, layers) {
  const t = new THREE.DataArrayTexture(data, wide, high, layers);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return once(t);
}
/** For the material: the pictures, how many take turns, which hangs at Syntagma, which round Exarchia, and how far those with a percentage reach. */
export const adverts = { tAds: { value: sheet(new Uint8Array([226, 223, 214, 255]), 1, 1, 1) }, uAds: { value: new THREE.Vector3(1, -1, -1) }, uCut: { value: new Array(MOST).fill(0) } };

/** parts: the percentages. files: the uploaded pictures by the name they have in the list. */
async function putUp(on, parts, files = new Map()) {
  const { layers, turns, cut, syntagma, exarchia } = hang(on, parts), row = w * 4, data = new Uint8Array(layers.length * row * h), c = document.createElement('canvas');
  (c.width = w), (c.height = h);
  const g = c.getContext('2d', { willReadFrequently: true });
  for (const [l, id] of layers.entries()) {
    const own = POSTERS.find((p) => p.id === id), got = files.has(id) ? await createImageBitmap(files.get(id)).catch(() => null) : null; // a blank panel then
    await wait(0); // one picture at a time, so that the page can breathe
    g.save();
    g.scale(w / W, h / H);
    if (got) facing(g, W).drawImage(got, 0, 0, W, H), got.close();
    else (LOOK.posters?.[id] || own?.draw || vacant)(g, CITY.of);
    g.restore();
    const d = g.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) data.set(d.subarray(y * row, (y + 1) * row), (l * h + h - 1 - y) * row);
    free(d);
  }
  free(c);
  adverts.tAds.value.dispose();
  adverts.tAds.value = sheet(data, w, h, layers.length);
  adverts.uAds.value.set(turns, syntagma, exarchia);
  adverts.uCut.value = Array.from({ length: MOST }, (_, l) => cut[l] || 0);
}
const picture = (id) => fetch(`posters/${id}`, { signal: AbortSignal.timeout(20000) }).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
/** The list with its pictures. One that does not come, or was taken down a moment ago, leaves its place to the others. */
async function hangList(on, parts) {
  const files = new Map(), uploads = on.filter((id) => !OWN.includes(id));
  const all = Promise.all(uploads.map(async (id) => { const b = await picture(id); if (b) files.set(id, b); })), there = () => on.filter((id) => OWN.includes(id) || files.has(id));
  if (uploads.length && (await Promise.race([all.then(() => true), wait(4000)])) !== true) {
    const own = there().filter((id) => OWN.includes(id));
    await putUp(own.length ? own : OWN, own.length ? parts : {});
    await all;
  }
  await putUp(there(), parts, files);
}

/** Called once, when the game begins to load. */
export async function hangAdverts() {
  const asked = fetch('posters', { signal: AbortSignal.timeout(20000) }).then((r) => r.json()).then((v) => (Array.isArray(v.on) ? { on: v.on.filter((id) => typeof id === 'string'), parts: v.parts || {} } : null)).catch(() => null);
  const soon = await Promise.race([asked, wait(1500)]);
  await hangList(soon?.on || OWN, soon?.parts || {});
  const late = !soon && (await asked);
  if (late && (String(late.on) !== String(OWN) || Object.keys(late.parts).length)) await hangList(late.on, late.parts);
}
