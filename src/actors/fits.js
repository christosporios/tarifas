// What a cab has had put on (game/cars.js), on its way to the graphics card. As with the number plates (plates.js) there is no attribute for it: it travels in the green of the paint, as twice a whole number.
// Only finery.js takes it out again. So it is put only into the paint of what wears that: anything else would shine like a lamp.
import * as THREE from 'three';
import { FITS } from '../game/cars.js';
import { own as numbered, placeOf } from './doors.js';
import { PLATES } from '../level.js';

/** How many there may be of each kind, and in which order they stand in the number. */
export const ROOM = { wheels: 8, sign: 8, sticker: 16, tint: 4 };
/** How far along the front wheels are, and half the length of the car; then the rims, and how far to the side their faces are, front and back. In metres, as in the drawings (tools/cars). */
export const SIZES = {
  octavia2: [1.368, 2.286, 0.205, 0.855, 0.855],
  prius3: [1.305, 2.23, 0.218, 0.848, 0.8455],
  octavia: [1.445, 2.335, 0.218, 0.8625, 0.858],
  e211: [1.568, 2.428, 0.218, 0.879, 0.8755],
  e212: [1.589, 2.434, 0.218, 0.892, 0.9],
  e213: [1.6205, 2.4615, 0.245, 0.8975, 0.905],
  e214: [1.6245, 2.4745, 0.25, 0.9175, 0.9245],
  modely: [1.5055, 2.3755, 0.25, 0.931, 0.931],
  blackcab: [1.43, 2.29, 0.205, 0.8475, 0.8475],
  bmw5g30: [1.606, 2.468, 0.24, 0.903, 0.9155],
  // not in the garage, but what some cabs are that nobody has chosen, and they can have dents too (game/dents.js). They never wear other rims, so those numbers are only near enough
  octavia4: [1.434, 2.344, 0.218, 0.86, 0.86],
  e210: [1.564, 2.408, 0.205, 0.875, 0.875],
};

/** The number for a fit, { on }. Nothing on it, or no fit at all: 0. */
export function packed(fit) {
  let all = 0, step = 1;
  for (const kind in ROOM) (all += step * Math.max(0, FITS[kind].all.findIndex(([id]) => id === fit?.on?.[kind]))), (step *= ROOM[kind]);
  return all;
}
/** And back, as the shader does it. */
export function unpacked(all) {
  const on = {};
  for (const kind in ROOM) (on[kind] = FITS[kind].all[all % ROOM[kind]][0]), (all = Math.floor(all / ROOM[kind]));
  return { on };
}
/** Puts a fit into the paint at k, after its colour, as `mount` does with the number of the plate. What crashes have left on it (game/dents.js) goes into the blue in the same way. */
export function dressed(paint, k, fit, dents = fit?.dents || 0) {
  paint[k + 1] += 2 * packed(fit);
  paint[k + 2] += 2 * dents;
  return paint;
}

/** One car by itself, for a stage outside of the street: a mesh to put into any scene with lights, or null where there are no real cars (REAL_CARS in level.js) or this one did not come.
    Only for the game's own renderer: once that has a shape, the page has thrown it away.
    vehicles: of the game, once they are built. paint: a THREE.Color. no: that of its number plate, plate(licence, CAB) in plates.js, from which it also follows which colour a sign that changes begins with. licence: what is on its sign, 0 for «ΤΑΞΙ». version: 0 is the finest, see makes.js.
    It wears the plainest shape until the one asked for has come. Its shader is made when it is first drawn, or before that by renderer.compileAsync.
      mesh.wear(fit)     what is on it; mesh.wear() for a car as it left the factory
      mesh.set({ lights, brake, roll })   lamps from 0 to 1, and how far its wheels have turned, in radians. At 0 nobody sits in it
      mesh.free()        when the stage is taken down. The shape and the shader stay with the street */
export async function staged(vehicles, id, { paint, no = 0, licence = 0, version = 1 }) {
  const model = vehicles.modelOf(id), material = model && await vehicles.finery(id);
  if (!material) return null;
  const g = model.wear(version), own = (n) => new THREE.InstancedBufferAttribute(new Float32Array(n), n).setUsage(THREE.DynamicDrawUsage), colour = own(3), state = own(4), mesh = new THREE.InstancedMesh(g, material, 1);
  const there = model.worn.find((w) => w.has === version);
  if (there) for (const k in (g.setIndex(there.g.index), model.plain.attributes)) g.setAttribute(k, there.g.attributes[k]); // the street has it already, and a shape is only handed out once, when it comes
  g.setAttribute('iPaint', colour), g.setAttribute('iState', state);
  mesh.setMatrixAt(0, new THREE.Matrix4());
  mesh.frustumCulled = false; // it is measured before the finer shape is there
  mesh.castShadow = mesh.receiveShadow = true;
  model.on(mesh, g);
  if (!model.asked.has(version)) model.finer(version).catch((e) => console.warn(e));
  mesh.wear = (fit) => {
    const place = PLATES && fit?.deed ? placeOf(fit.deed, Infinity) : -1; // deed: what stands on it, if it is somebody's own
    paint.toArray(colour.array), (colour.array[0] += 2 * (place < 0 ? no : numbered(place))), dressed(colour.array, 0, fit), (colour.needsUpdate = true);
    return mesh;
  };
  mesh.set = ({ lights = 0, brake = 0, roll = 0 } = {}) => {
    const turn = 2 * Math.PI;
    state.array.set([Math.min(1, lights), Math.min(1, brake), ((roll % turn) + turn) % turn, 1 + 32 * licence]), (state.needsUpdate = true);
    return mesh;
  };
  mesh.free = () => {
    mesh.removeFromParent(), mesh.dispose();
    model.worn = model.worn.filter((w) => w.g !== g);
  };
  return mesh.wear().set();
}
