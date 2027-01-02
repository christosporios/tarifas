// What every black cab has and no Greek taxi: a wall between the driver and the back. Dark panel up to the shoulders, clear plastic above it with a hatch that slides, a red light that says the intercom is on, and yellow handles for whoever climbs in.
// Seen in the mirror, with the passenger behind it, and by whoever looks round. Loaded in London only (look.js).

const X = -0.765, LOW = 0.965, TOP = 1.398; // metres: behind the headrest of the driver, where the panel ends, and under the roof

/** kit: what of cab/kit.js it is made with, handed over by cab/cabin.js, as that file asks for the look of the city itself. add, M: as in cab/back.js. */
export default function divide({ THREE, pane, plain, rbox, stuff, tube }, add, M) {
  const wide = (y) => 0.66 - 0.17 * Math.max(0, y - LOW) - 0.35 * Math.max(0, y - LOW) ** 2; // half of it: the pillars lean in
  add(rbox(0.034, LOW - 0.34, 1.31, 0.012), M.lower, X, (LOW + 0.34) / 2, 0);
  add(rbox(0.056, 0.026, 1.31, 0.01), M.plastic, X, LOW, 0);
  add(rbox(0.03, 0.022, wide(TOP) * 2, 0.008), M.plastic, X, TOP, 0);
  for (const s of [-1, 1]) add(tube([0, 0.5, 1].map((t) => { const y = LOW + (TOP - LOW) * t; return [X, y, s * (wide(y) - 0.008)]; }), 0.0115, 16), M.plastic);
  // the hatch: one half slides over the other, and stands open by a hand
  add(rbox(0.013, TOP - LOW, 0.013, 0.004), M.plastic, X, (LOW + TOP) / 2, 0.006);
  add(rbox(0.01, TOP - LOW - 0.03, 0.009, 0.003), M.satin, X + 0.014, (LOW + TOP) / 2, -0.115);
  add(rbox(0.016, 0.06, 0.02, 0.006), M.plastic, X + 0.02, 1.13, -0.13);
  for (const y of [LOW + 0.018, TOP - 0.014]) add(rbox(0.012, 0.007, 1.02, 0.003), M.satin, X + 0.014, y, 0);
  const clear = () => pane({ color: 0xdfe9ea, opacity: 0.1, roughness: 0.07, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  for (const [z0, z1, x] of [[-0.6, -0.115, X + 0.014], [0.01, 0.6, X]]) {
    const a = wide(LOW) - 0.6, g = new THREE.PlaneGeometry(z1 - z0, TOP - LOW).rotateY(Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) + (LOW + TOP) / 2, z = p.getZ(i) + (z0 + z1) / 2, most = wide(y) - a * 0.2; p.setZ(i, Math.max(-most, Math.min(most, z)) - (z0 + z1) / 2); }
    add(g, clear(), x, (LOW + TOP) / 2, (z0 + z1) / 2).castShadow = false;
  }
  // the intercom, its red light, and the backs of the two notices that passengers read: no smoking, and what it costs to be sick
  add(rbox(0.024, 0.05, 0.12, 0.006), M.plastic, X + 0.016, LOW + 0.037, 0.07);
  for (let k = 0; k < 5; k++) add(rbox(0.004, 0.003, 0.05, 0.001), M.void, X + 0.029, LOW + 0.024 + k * 0.0065, 0.05);
  add(new THREE.SphereGeometry(0.0042, 12, 8), stuff({ color: 0x3a0505, roughness: 0.2, clearcoat: 1, emissive: 0xff1a10, emissiveIntensity: 1.6 }), X + 0.029, LOW + 0.037, 0.105);
  const paper = plain({ color: 0xe8e6df, roughness: 0.6 });
  for (const [z, w, h] of [[0.5, 0.1, 0.07], [-0.49, 0.085, 0.085]]) add(rbox(0.0012, h, w, 0.0005, 1), paper, X + 0.003, LOW + 0.05 + h / 2, z).castShadow = false;
  // handles in the yellow that one also sees with bad eyes
  const yellow = plain({ color: 0xe8b90c, roughness: 0.42, clearcoat: 0.5 });
  for (const s of [-1, 1]) add(tube([[X - 0.02, 1.02, s * 0.585], [X - 0.065, 1.05, s * 0.578], [X - 0.068, 1.18, s * 0.565], [X - 0.065, 1.3, s * 0.55], [X - 0.02, 1.33, s * 0.545]], 0.0125, 28), yellow);
}
