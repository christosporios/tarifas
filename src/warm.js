// Gets the graphics card ready while the menu is up. Left to the first picture, shaders would freeze the page for
// many seconds on a first visit, and again whenever something new comes into sight.
// And everything goes to the card in small lots, each finished before the next. The first full picture used to bring
// every shape of the city at once, sixty megabytes, and a third of the iPads took their graphics back within a second of it.
import * as THREE from 'three';
import { SMALL } from './level.js';
import { breathe } from './breathe.js';
import { quads } from './picture/quad.js';

const DRAWN = (o) => o.isMesh || o.isPoints || o.isLine || o.isSprite;
const breath = (ms) => new Promise((go) => setTimeout(go, ms));
const LOT = SMALL ? 5e6 : 24e6; // bytes
const LONG = 60e3; // ms for all the shaders
export const steps = { n: 0, deaf: 0, share: 0 }; // n goes up as long as it gets on. share: how much of the warming up is behind us, 0 to 1. deaf: how many times running the card has not answered

/** Until the card has done all it was told, or two seconds. Some never say so: after three times we do not ask again, or hundreds of lots would take many minutes. */
export async function done(gl) {
  if (steps.deaf >= 3) return void (steps.n++, await breath(30));
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  let said = !mark;
  for (const end = performance.now() + 2000; !said && performance.now() < end; ) {
    await breath(4);
    said = gl.isContextLost() || gl.clientWaitSync(mark, 0, 0) !== gl.TIMEOUT_EXPIRED;
  }
  steps.deaf = said ? 0 : steps.deaf + 1;
  gl.deleteSync(mark);
  steps.n++;
}

const known = new WeakSet();
/** Has the card make the shaders for all that is in a scene by now, and waits for nothing: that takes many seconds, and it does it by itself while the map is still on its way.
    What they depend on has to be there, or they are made twice: every light, and the reflections. */
export async function ahead(renderer, target, scene, camera, all = []) {
  scene.traverse((o) => DRAWN(o) && !known.has(o) && all.push(o));
  for (const o of all) known.add(o);
  for (let i = 0; i < all.length; i += 6) {
    const some = all.slice(i, i + 6), list = { traverse: (f) => some.forEach(f), traverseVisible() {} };
    renderer.setRenderTarget(target);
    renderer.compile(list, camera, scene);
    renderer.setRenderTarget(null);
    await breathe();
  }
}

/** worlds: [target, scene, camera] each; draw(whole) makes a picture, mirrors and shadows included: with all that is worked out on the finished one, or without.
    late(): the card has not said that the shaders are done. next(what): that is what comes now. photos: when the last pictures have arrived. */
export async function warmUp(renderer, worlds, draw, late, next = () => {}, photos) {
  const end = breath(LONG).then(() => true); // it may never say so. Then we draw all the same: at worst the page stands still until they are
  const lots = [[worlds[0][0], quads.filter((q) => !q.userData.screen), worlds[0][2]], [null, quads.filter((q) => q.userData.screen), worlds[0][2]]];
  for (const [target, scene, camera] of worlds) {
    const all = [];
    scene.traverse((o) => DRAWN(o) && all.push(o));
    lots.push([target, all, camera, scene]);
  }
  const every = lots.reduce((n, [, all]) => n + all.length, 0);
  let asked = 0;
  for (const [target, all, camera, scene] of lots) {
    const waits = [];
    // side by side, away from the page. Only to ask for them takes a second: so not for everything at once
    for (let i = 0; i < all.length; i += 12) {
      const some = all.slice(i, i + 12), list = { traverse: (f) => some.forEach(f), traverseVisible() {} };
      renderer.setRenderTarget(target);
      waits.push(renderer.compileAsync(list, camera, scene ?? list));
      renderer.setRenderTarget(null);
      await breathe();
    }
    if (await Promise.race([Promise.all(waits), end]) === true) late?.();
    // what each of them is made of is asked for one by one, or the first picture does it for all of them
    for (const m of new Set(all.flatMap((o) => o.material))) {
      const p = renderer.properties.get(m).currentProgram;
      if (p?.isReady()) p.getUniforms(), p.getAttributes();
      await breathe();
    }
    steps.n++;
    steps.share = (0.5 * (asked += all.length)) / every;
  }
  next('textures');
  await photos;
  // pictures by themselves: they would come with the first thing that wears them, several at once
  for (const [, scene] of worlds) {
    const all = new Set();
    scene.traverse((o) => DRAWN(o) && [o.material].flat().forEach((m) => all.add(m)));
    for (const m of all) {
      for (const t of pictures(renderer, m)) await breathe(), await give(renderer, t);
      steps.share += 0.075 / all.size;
    }
  }
  next('first');
  // cards finish a shader the first time it draws: a few at a time, in sight or not, and more of them as long as that goes quickly.
  // Materials that share a shader and all that the card builds into it need it only once between them: the cabin has sixty, and twenty shaders
  const by = new Map();
  for (const [, scene] of worlds) scene.traverse((o) => {
    if (!DRAWN(o)) return;
    const m = o.material, id = renderer.properties.get(m).currentProgram?.id, k = id === undefined ? m : [id, m.side, m.shadowSide, m.transparent, m.blending, m.depthTest, m.depthWrite, m.colorWrite, m.alphaToCoverage, m.polygonOffset, m.wireframe, o.type, o.castShadow, o.customDepthMaterial?.uuid].join();
    if (!by.has(k)) by.set(k, o);
  });
  const first = [...by.values()];
  for (let i = 0, lot = 2, then = 0; i < first.length; ) {
    await done(renderer.getContext());
    await breathe();
    const now = performance.now(), ms = now - then;
    then = now;
    if (i) lot = ms < 40 ? Math.min(SMALL ? 4 : 8, lot + 1) : ms > 120 ? Math.max(1, lot >> 1) : lot;
    const some = new Set(first.slice(i, i + lot)), kept = [];
    for (const [, scene] of worlds) scene.traverse((o) => {
      if (!DRAWN(o)) return;
      kept.push([o, o.layers.mask, o.visible, o.frustumCulled]);
      if (some.has(o)) (o.visible = true), (o.frustumCulled = false);
      else o.layers.mask = 0;
    });
    draw(!i);
    i += lot;
    steps.share = 0.65 + 0.3 * Math.min(1, i / first.length);
    for (const [o, mask, visible, culled] of kept) (o.layers.mask = mask), (o.visible = visible), (o.frustumCulled = culled);
  }
  next('handover');
  await handOver(renderer, worlds);
}

const sent = new WeakSet();
/** What a material wears that the card has not been given. */
function pictures(renderer, m) {
  const own = Object.values(m), all = Object.values(renderer.properties.get(m).uniforms || m.uniforms || {}).flatMap((u) => u.value);
  return [...own, ...all].filter((t) => t?.isTexture && !t.isRenderTargetTexture && !t.isDepthTexture && t.version > 0 && t.image?.width && !sent.has(t) && sent.add(t));
}
let owed = 0;
async function give(renderer, t) {
  owed += t.image.width * t.image.height * (t.image.depth || 1) * 5; // afterwards the picture may be gone
  renderer.initTexture(t);
  if (owed > LOT) (owed = 0), await done(renderer.getContext());
}

/** Shapes and pictures the card does not have yet, drawn where nobody sees them. */
async function handOver(renderer, worlds) {
  const given = new WeakSet(), lot = new THREE.Scene(), dot = new THREE.WebGLRenderTarget(4, 4);
  lot.matrixWorldAutoUpdate = false;
  lot.overrideMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthTest: false, depthWrite: false });
  const send = async (camera) => {
    const culled = lot.children.map((o) => o.frustumCulled), was = renderer.getRenderTarget();
    for (const o of lot.children) o.frustumCulled = false;
    renderer.setRenderTarget(dot);
    renderer.render(lot, camera);
    renderer.setRenderTarget(was);
    lot.children.forEach((o, i) => (o.frustumCulled = culled[i]));
    lot.children = [];
    await done(renderer.getContext());
    await breathe();
  };
  for (const [, scene, camera] of worlds) {
    // the city goes on arriving meanwhile
    for (let again = 0, more = true; more && again < 8; again++) {
      const all = [];
      scene.traverseVisible((o) => (o.isMesh || o.isPoints || o.isLine) && !given.has(o) && o.layers.test(camera.layers) && all.push(o));
      more = all.length > 0;
      let bytes = 0;
      for (const o of all) {
        given.add(o);
        for (const a of [o.geometry.index, o.instanceMatrix, ...Object.values(o.geometry.attributes)]) {
          const b = a?.isInterleavedBufferAttribute ? a.data : a;
          if (b?.array && !given.has(b)) given.add(b), (bytes += b.array.byteLength);
        }
        for (const m of [o.material].flat()) for (const t of pictures(renderer, m)) await give(renderer, t);
        lot.children.push(o); // it stays where it is: this is only a list
        if (bytes > LOT) await send(camera), (bytes = 0);
      }
      if (lot.children.length) await send(camera);
    }
  }
  lot.overrideMaterial.dispose();
  dot.dispose();
}
