// What stands on the pavements of London and in the middle of its roads, drawn piece by piece: see `furnish` in tools/cities/london-street.mjs, which says where. For posts.js.
// n looks away from the road and r along it; an island and a dock look where they say.
const Q = 1 / 50, PLAIN = 0, BLACK = 0x121416, STEEL = 0x8b9093, YELLOW = 0xe0b010, WHITE = 0xe4e3dc, KERB = 0.14, SANS = '"Helvetica Neue", Arial, sans-serif';
export const HYDRANT = 1, BOLLARD = 2, STAND = 3, DOCK = 4, BIN = 6, CAMERA = 8, ISLE = 13, RED_SLABS = 14, BUFF_SLABS = 15, LOCKED = 16, NARROW = 17, PLATE = 18;
const LONG = 1.5, WIDE = { [ISLE]: 0.72, [NARROW]: 0.5 }; // half of an island
/** How far each reaches to either side along r and n, for who drives into it. What one cannot drive into is not here. */
const REACH = { [HYDRANT]: [0.1, 0.05], [BOLLARD]: [0.08, 0.08], [STAND]: [0.4, 0.04], [LOCKED]: [0.8, 0.15], [DOCK]: [0.85, 0.15], [BIN]: [0.27, 0.27], [CAMERA]: [0.08, 0.08], ...Object.fromEntries([0, 1, 2, 3].map((k) => [PLATE + k, [0.04, 0.04]])) };
const PAINTS = [0x1a1c1e, 0x28323c, 0x7d1f1c, 0x24503d, 0x8f9396, 0x1d3a66, 0xb9b7ae];
const dirs = (a) => { const c = Math.cos(a / 1000), s = Math.sin(a / 1000); return { r: [c, s], n: [-s, c] }; };
const dice = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return v - Math.floor(v); };

/** What a car runs into: [x, z, x, z] from the corner of the piece. */
export function blocks(list) {
  return list.flatMap(([x, z, a, kind]) => {
    const { r, n } = dirs(a), bar = (p, q, u, v) => [x + r[0] * p + n[0] * q, z + r[1] * p + n[1] * q, x + r[0] * u + n[0] * v, z + r[1] * u + n[1] * v];
    if (WIDE[kind]) { const l = LONG, w = WIDE[kind]; return [bar(-l, -w, l, -w), bar(l, -w, l, w), bar(l, w, -l, w), bar(-l, w, -l, -w)]; }
    const R = REACH[kind];
    return R ? [bar(-R[0], 0, R[0], 0), ...(R[1] > 0.1 ? [bar(0, -R[1], 0, R[1])] : [])] : [];
  });
}

/** An upright thing with so many sides: rows of [height, radius, colour of what comes above it]. */
function turned(P, x, y, z, sides, rows) {
  for (let k = 0; k < sides; k++) {
    const at = (q) => [Math.cos((q / sides) * 2 * Math.PI), Math.sin((q / sides) * 2 * Math.PI)], [p, q] = [at(k), at(k + 1)], m = at(k + 0.5);
    for (let i = 1; i < rows.length; i++) {
      const [h0, a, col] = rows[i - 1], [h1, b] = rows[i], up = (a - b) / Math.max(h1 - h0, 0.001), l = Math.hypot(1, up), nor = (v) => [v[0] / l, up / l, v[1] / l];
      P.quad([x + q[0] * a, y + h0, z + q[1] * a], [x + p[0] * a, y + h0, z + p[1] * a], [x + p[0] * b, y + h1, z + p[1] * b], [x + q[0] * b, y + h1, z + q[1] * b], nor(m), PLAIN, col), P.bend(nor(q), nor(p));
    }
  }
}
/** A bicycle that leans against nothing, its middle at x, y, z, along r. */
function bicycle(P, x, y, z, r, n, col, fine, hire) {
  const at = (a, h, o = 0) => [x + r[0] * a + n[0] * o, y + h, z + r[1] * a + n[1] * o], N = [n[0], 0, n[1]], B = [-n[0], 0, -n[1]], sides = fine ? 12 : 6;
  /** A bar in the plane of the wheels, seen from both sides. */
  const bar = (a, b, p, q, w, c) => { const l = Math.hypot(p - a, q - b) || 1, u = (-(q - b) / l) * w, v = ((p - a) / l) * w, e = [at(a + u, b + v), at(p + u, q + v), at(p - u, q - v), at(a - u, b - v)]; P.quad(e[3], e[2], e[1], e[0], N, PLAIN, c), P.quad(e[0], e[1], e[2], e[3], B, PLAIN, c); };
  for (const o of [-0.52, 0.52]) {
    for (let k = 0; k < sides; k++) { const p = (q) => [o + Math.cos((q / sides) * 2 * Math.PI) * 0.33, 0.34 + Math.sin((q / sides) * 2 * Math.PI) * 0.33]; bar(...p(k), ...p(k + 1), hire ? 0.028 : 0.02, 0x17181a); }
    if (fine) for (let k = 0; k < 4; k++) { const c = Math.cos(k * 0.785 + 0.3) * 0.31, s = Math.sin(k * 0.785 + 0.3) * 0.31; bar(o - c, 0.34 - s, o + c, 0.34 + s, 0.003, 0x6d7275); }
  }
  for (const [a, b, p, q, w = 0.018] of hire ? [[-0.52, 0.34, -0.1, 0.3, 0.03], [-0.1, 0.3, 0.36, 0.62, 0.045], [-0.1, 0.3, -0.24, 0.86], [0.52, 0.34, 0.36, 1.02, 0.024], [-0.8, 0.5, -0.4, 0.7, 0.05]] : [[-0.52, 0.34, -0.05, 0.3], [-0.05, 0.3, 0.37, 0.74], [-0.05, 0.3, -0.2, 0.86], [-0.16, 0.76, 0.36, 0.82], [-0.52, 0.34, -0.16, 0.74, 0.01], [0.52, 0.34, 0.35, 0.94]]) bar(a, b, p, q, w, col);
  P.box(at(-0.23, 0.86), r, n, 0.12, 0.06, 0.05, PLAIN, 0x17181a), P.box(at(0.36, hire ? 1.02 : 0.93), r, n, 0.025, 0.27, 0.03, PLAIN, 0x202224);
  if (hire) P.box(at(0.5, 0.78), r, n, 0.12, 0.17, 0.2, PLAIN, 0x202224);
}

/** list: [x, z, a, kind] in metres from the corner of the piece. h: how high the ground is there, without the kerb. */
export function draw(P, list, h, fine, spots, glows, ox, oz) {
  for (const [x, z, a, kind] of list) {
    const { r, n } = dirs(a), y = h(x, z) + KERB, at = (u, v, up = 0) => [x + r[0] * u + n[0] * v, y + up, z + r[1] * u + n[1] * v], lot = dice(x, z);
    const lid = (u, v, hu, hv, up, col) => { const c = (p, q) => { const o = at(u + p * hu, v + q * hv); o[1] = h(o[0], o[2]) + KERB + up; return o; }; P.quad(c(-1, 1), c(1, 1), c(1, -1), c(-1, -1), [0, 1, 0], PLAIN, col); };
    if (REACH[kind]) spots.push(ox + x, oz + z, Math.max(...REACH[kind]) * 0.8 + 0.1);
    if (kind === HYDRANT) {
      // a short post of concrete with the yellow plate, and the iron lid some way before it with a rim of yellow paint
      P.box(at(0, 0, -0.1), r, n, 0.1, 0.045, 0.78, PLAIN, 0x9d9a90);
      lid(0.25, -0.75, 0.26, 0.19, 0.005, 0xb9930f), lid(0.25, -0.75, 0.22, 0.15, 0.008, 0x2c2e30);
      if (fine) lid(0.25, -0.75, 0.005, 0.15, 0.011, 0x111213), lid(0.17, -0.75, 0.02, 0.012, 0.011, 0x777a7c), lid(0.33, -0.75, 0.02, 0.012, 0.011, 0x777a7c);
    } else if (kind === BOLLARD) turned(P, x, y, z, fine ? 10 : 6, [[-0.05, 0.105, BLACK], [0.1, 0.105, BLACK], [0.14, 0.075, BLACK], [0.66, 0.062, WHITE], [0.74, 0.061, BLACK], [0.86, 0.058, BLACK], [0.88, 0.085, BLACK], [0.93, 0.085, BLACK], [1.0, 0.045, BLACK], [1.02, 0.001, BLACK]]);
    else if (kind === STAND || kind === LOCKED) {
      for (const u of [-0.38, 0.38]) P.box(at(u, 0, -0.05), r, n, 0.025, 0.025, 0.75, PLAIN, STEEL);
      for (const [u, s] of [[-0.345, 1], [0.345, -1]]) P.quad(at(u - 0.045, 0.025, 0.68), at(u + 0.045, 0.025, s > 0 ? 0.77 : 0.68), at(u + 0.045, 0.025, s > 0 ? 0.81 : 0.74), at(u - 0.045, 0.025, s > 0 ? 0.74 : 0.81), [n[0], 0, n[1]], PLAIN, STEEL);
      P.box(at(0, 0, 0.765), r, n, 0.33, 0.025, 0.045, PLAIN, STEEL);
      if (kind === LOCKED) { const o = lot < 0.5 ? 0.1 : -0.1, f = lot * 2 % 1 < 0.5 ? 1 : -1; bicycle(P, ...at(0, o), r.map((v) => v * f), n.map((v) => v * f), PAINTS[Math.floor(lot * 97) % PAINTS.length], fine); }
    } else if (kind === DOCK) {
      P.box(at(0.98, 0, -0.05), r, n, 0.13, 0.085, 0.86, PLAIN, 0x3c4144), P.box(at(0.98, 0, 0.81), r, n, 0.14, 0.095, 0.05, PLAIN, 0xa3161b);
      if (lot < 0.72) bicycle(P, ...at(0.1, 0), r, n, 0xa3161b, fine, true);
    } else if (kind >= PLATE) P.box(at(0, 0, -0.05), r, n, 0.032, 0.032, 2.5, PLAIN, BLACK);
    else if (kind === BIN) turned(P, x, y, z, fine ? 12 : 8, [[-0.05, 0.27, BLACK], [0.06, 0.27, BLACK], [0.08, 0.245, BLACK], [0.68, 0.26, 0xa98a3c], [0.71, 0.26, 0x050606], [0.9, 0.235, BLACK], [0.92, 0.28, BLACK], [0.98, 0.28, BLACK], [1.13, 0.1, BLACK], [1.15, 0.001, BLACK]]);
    else if (kind === CAMERA) {
      turned(P, x, y, z, 6, [[-0.05, 0.11, BLACK], [1.2, 0.11, BLACK], [1.25, 0.075, BLACK], [6.4, 0.06, BLACK], [6.45, 0.001, BLACK]]);
      P.box(at(0, -0.3, 6.2), r, n, 0.03, 0.32, 0.05, PLAIN, BLACK);
      const [cx, , cz] = at(0, -0.6); turned(P, cx, y, cz, fine ? 10 : 6, [[5.86, 0.001, 0x1b1e22], [5.9, 0.1, 0x1b1e22], [6.0, 0.14, 0xd5d6d2], [6.14, 0.15, 0xd5d6d2], [6.24, 0.06, 0xd5d6d2]]);
    } else if (kind === RED_SLABS || kind === BUFF_SLABS) {
      // three slabs deep and eight wide, with rows of knobs that one feels; the kerb before them is let down
      const [A, B] = kind === RED_SLABS ? [0x7f4436, 0x944f3f] : [0xa78f5c, 0xbba36c], S = 0.4;
      for (let p = 0; p < 7; p++) for (let q = 0; q < 2; q++) lid((p - 3) * S, (q - 0.5) * S + 0.02, S / 2 - 0.006, S / 2 - 0.006, 0.006, (p * 7 + q * 3 + Math.floor(lot * 9)) % 3 ? A : B);
      if (fine) for (let k = 0; k < 42; k++) for (let q = 0; q < 12; q += 6) lid((k - 20.5) * (S / 6), (q - 3) * (S / 6) + 0.02, 0.011, S / 2 - 0.02, 0.0085, B);
      if (fine) for (let q = 0; q < 12; q++) lid(0, (q - 5.5) * (S / 6) + 0.02 + 0.033, S * 3.5, 0.011, 0.0095, A);
    } else if (WIDE[kind]) {
      // granite kerbs, slabs between them, and a lit bollard at each end
      const w = WIDE[kind], l = LONG;
      P.box(at(0, 0, -KERB - 0.1), r, n, l, w, KERB + 0.1, PLAIN, 0x8f8c84), P.box(at(0, 0, -0.05), r, n, l - 0.14, w - 0.14, 0.056, PLAIN, 0x77746b);
      for (const s of fine ? [-1, 0, 1] : []) P.box(at(s * 0.66, 0, 0), r, n, 0.006, w - 0.15, 0.009, PLAIN, 0x4f4d47);
      for (const u of [-l + 0.3, l - 0.3]) P.box(at(u, 0, 0), r, n, 0.1, 0.19, 0.26, PLAIN, BLACK), P.box(at(u, 0, 0.26), r, n, 0.085, 0.175, 0.72, PLAIN, 0xd8a90c), P.box(at(u, 0, 0.98), r, n, 0.095, 0.185, 0.05, PLAIN, BLACK), glows.push(...at(u, 0, 0.7), 1.6, 1.5, 1.15, 0.35);
    }
  }
}

/** The pictures on them, as `boards` in ../volos/seafront.js: the plate of a hydrant, and the blue disc that says on which side to pass. */
export function plates(list, h) {
  const out = [];
  for (const [x, z, a, kind] of list) {
    const { r, n } = dirs(a), y = h(x, z) + KERB;
    if (kind === HYDRANT) { const v = Math.floor(dice(x, z) * 5); out.push({ x: x - n[0] * 0.048, y: y + 0.52, z: z - n[1] * 0.048, r: [-r[0], -r[1]], hw: 0.085, hh: 0.115, gap: 0, lit: -0.4, key: 'hydrant' + v, w: 68, h: 92, draw: (g) => hydrant(g, [100, 150, 125, 180, 200][v], [1, 2, 1, 3, 2][v]) }); }
    if (kind >= PLATE) for (const s of [1, -1]) { const v = kind === PLATE && dice(x, z) < 0.45 ? 4 : kind - PLATE; out.push({ x: x + n[0] * 0.036 * s, y: y + 2.2, z: z + n[1] * 0.036 * s, r: [r[0] * s, r[1] * s], hw: 0.15, hh: 0.2, gap: 0, lit: -0.4, key: 'bay' + v, w: 90, h: 120, draw: (g) => rule(g, ...RULES[v]) }); }
    if (WIDE[kind]) for (const e of [-1, 1]) for (const s of [-1, 1]) { const u = e * (LONG - 0.3) + s * 0.088; out.push({ x: x + r[0] * u, y: y + 0.66, z: z + r[1] * u, r: [n[0] * -s, n[1] * -s], hw: 0.155, hh: 0.28, gap: 0, lit: 0.85, key: 'pass', w: 88, h: 160, draw: pass }); }
  }
  return out;
}
/** Who may stand in a bay, by its kind, and last those where anybody pays. */
const RULES = [['P', 'Resident', 'permit', 'holders only'], ['P', 'Disabled', 'badge', 'holders only'], ['', 'Loading only', '8.30 am -', '6.30 pm'], ['P', 'Solo', 'motor cycles', 'only'], ['P', 'Mon - Sat', '8.30 am - 6.30 pm', 'Pay by phone']];
function rule(g, big, ...lines) {
  (g.fillStyle = '#16181a'), g.fillRect(0, 0, 90, 120), (g.fillStyle = '#f3f3ee'), g.fillRect(2, 2, 86, 116), (g.textAlign = 'center');
  if (big) (g.fillStyle = '#1550a3'), g.fillRect(8, 8, 34, 38), (g.fillStyle = '#f3f3ee'), (g.font = `700 34px ${SANS}`), g.fillText(big, 25, 39);
  (g.fillStyle = '#16181a'), (g.font = `600 15px ${SANS}`), lines.forEach((s, k) => g.fillText(s, 45, (big ? 66 : 42) + k * 20, 80));
}
/** Black on yellow: an H, over its bar how wide the main is, under it how far away the hydrant. */
function hydrant(g, main, far) {
  (g.fillStyle = '#131313'), g.fillRect(0, 0, 68, 92), (g.fillStyle = '#f2c51b'), g.fillRect(2, 2, 64, 88), (g.fillStyle = '#131313');
  g.fillRect(9, 10, 9, 72), g.fillRect(50, 10, 9, 72), g.fillRect(9, 42, 50, 8);
  (g.textAlign = 'center'), (g.font = `700 20px ${SANS}`), g.fillText(String(main), 34, 34, 30), (g.font = `700 24px ${SANS}`), g.fillText(String(far), 34, 76, 28);
}
/** The arrow points down to the right here: the finished picture is turned round. */
function pass(g) {
  (g.fillStyle = '#f0bd16'), g.fillRect(0, 0, 88, 160), (g.fillStyle = '#f4f4ef'), g.beginPath(), g.arc(44, 52, 40, 0, 7), g.fill(), (g.fillStyle = '#1550a3'), g.beginPath(), g.arc(44, 52, 36, 0, 7), g.fill();
  g.save(), g.translate(44, 52), g.rotate(Math.PI * 0.75), (g.fillStyle = '#f4f4ef'), g.beginPath();
  for (const [a, b] of [[0, -27], [17, -7], [6, -7], [6, 24], [-6, 24], [-6, -7], [-17, -7]]) g.lineTo(a, b);
  g.fill(), g.restore(), (g.fillStyle = '#17181a'), g.fillRect(0, 118, 88, 10);
}
