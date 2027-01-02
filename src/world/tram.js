// Where the tram runs: rails in a paved bed with a yellow kerb, in grass further out, or flush with the asphalt where it crosses; poles
// and wires; and the stops. The lines themselves come from tools/tram.mjs, the trams from src/actors/trams.js.
import * as THREE from 'three';
import { trams } from '../game/tram.js';
import { SMALL } from '../level.js';
import { Build, buildMaterial, Frame, GRANITE, GRASS, IRON, PLAIN, SHEET, STEEL, Works } from './build.js';
import { fit, spent } from './photo.js';
import { inRoad } from './rails.js';
import { CLOSE, MIDDLE } from './rings.js';

const GAUGE = 0.7175, EDGE = 1.32, WIDE = 1.45; // metres from the middle of the track to a rail, a platform, and the edge of its bed
const BED = 0.165, ROAD = 0.018, TOP = 0.36; // how high above the ground: the bed, the rails in asphalt, a platform
const WIRE = 5.5, RUN = 20, CELL = 200; // the wire's height; metres in one go, and of the squares that make one mesh
const UNDER = [0, 0.004, 0.008, 0.012, 0, 0.004]; // metres that the bed of a line lies lower than another one, where both are
const PAVED = 0xb3aa9b, KERB = 0xd29a1c, RAIL = 0x8d8a86, GROOVE = 0x1c1b1a, POLE = 0x3f4a4c, SLAB = 0xc9c5ba, BLUE = 0x2a2d86, ROOF = 0x8f989b, CHROME = 0xb4b7b8;

const SEVEN = [{ no: 7, to: 'ΑΣΚΛΗΠΙΕΙΟ ΒΟΥΛΑΣ' }, { no: 7, to: 'ΑΚΤΗ ΠΟΣΕΙΔΩΝΟΣ' }]; // where the trams go that are only seen in the south

/** Everything there is to read on the stops of these lines, and with `faces` on the trams. */
export function board(lines, faces = true) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), N = 1024, cells = new Map();
  c.width = c.height = N;
  g.fillStyle = '#fff', g.fillRect(0, 0, N, N);
  g.textAlign = 'center', g.textBaseline = 'alphabetic';
  let x = 0, y = 0, row = 0;
  const cell = (name, w, h, draw) => {
    if (x + w > N) (x = 0), (y += row), (row = 0);
    cells.set(name, [x, y, w, h]), (row = Math.max(row, h));
    g.save(), g.beginPath(), g.rect(x, y, w, h), g.clip(), g.translate(x, y), draw(w, h), g.restore();
    x += w;
  };
  const write = (text, at, y, size, most, bold = 700, font = '"Helvetica Neue", Arial, sans-serif') => ((g.font = `${bold} ${size}px ${font}`), g.fillText(text, at, y, most));
  // the faces of the two kinds of tram, seen from in front
  if (faces) cell('sirio', 256, 352, (w, h) => {
    g.fillStyle = '#c3c6c8', g.fillRect(0, 0, w, h);
    const egg = (r, top, low, fill) => { g.fillStyle = fill, g.beginPath(), g.ellipse(w / 2, (top + low) / 2, r, (low - top) / 2, 0, 0, 7), g.fill(); };
    egg(113, 18, 268, '#8b9094'), egg(108, 22, 264, '#0f1316');
    g.save(), g.beginPath(), g.ellipse(w / 2, 143, 108, 121, 0, 0, 7), g.clip();
    const sky = g.createLinearGradient(0, 70, 0, 210);
    sky.addColorStop(0, '#26333c'), sky.addColorStop(0.6, '#45555e'), sky.addColorStop(1, '#1b2226'), (g.fillStyle = sky), g.fillRect(0, 74, w, 132);
    g.fillStyle = '#20263f', g.fillRect(0, 206, w, 70), g.restore();
    g.fillStyle = '#c5392d', g.fillRect(36, 300, w - 72, 5), g.fillStyle = '#6c7073', g.fillRect(0, 330, w, 22);
    g.strokeStyle = '#0a0c0d', g.lineWidth = 5, g.beginPath(), g.moveTo(140, 204), g.lineTo(180, 120), g.stroke();
  });
  if (faces) cell('citadis', 256, 352, (w, h) => {
    g.fillStyle = '#ee7419', g.fillRect(0, 0, w, h);
    g.fillStyle = '#101214', g.beginPath(), g.roundRect(20, 16, w - 40, 312, [46, 46, 30, 30]), g.fill();
    const sky = g.createLinearGradient(0, 74, 0, 204);
    sky.addColorStop(0, '#2b3a42'), sky.addColorStop(0.55, '#50626b'), sky.addColorStop(1, '#222b30'), (g.fillStyle = sky), g.beginPath(), g.roundRect(28, 74, w - 56, 134, 10), g.fill();
    g.fillStyle = '#0b0c0d', g.fillRect(24, 212, w - 48, 3), g.fillStyle = '#2c2f31', g.fillRect(30, 296, w - 60, 3);
    g.strokeStyle = '#07090a', g.lineWidth = 6, g.beginPath(), g.moveTo(96, 208), g.lineTo(168, 122), g.stroke(), g.fillStyle = '#ee7419', g.fillRect(0, 330, w, 22);
  });
  for (const l of faces ? [...lines, ...SEVEN] : lines) {
    cell(`to ${l.to}`, 320, 56, (w, h) => ((g.fillStyle = '#0c0a07'), g.fillRect(0, 0, w, h), (g.fillStyle = '#ff9d1e'), write(`${l.no}  ${l.to}`, w / 2, 43, 42, w - 16, 700, '"Courier New", monospace')));
    if (!SEVEN.includes(l)) cell(`towards ${l.to}`, 320, 48, (w, h) => ((g.fillStyle = '#262a80'), g.fillRect(0, 0, w, h), (g.fillStyle = '#fff'), write(`προς ${l.to}`, w / 2, 33, 27, w - 20, 600)));
  }
  const names = new Map(lines.flatMap((l) => l.stops.map((o) => [o.name, o.latin]))), S = names.size > 12 ? 0.79 : 1; // many of them have to be a little smaller
  for (const [name, latin] of names) cell(name, Math.floor(256 * S), Math.floor(72 * S), () => {
    const w = 256, h = 72;
    g.scale(S, S);
    g.fillStyle = '#eceeea', g.fillRect(0, 0, w, h), g.fillStyle = '#4f9a3a', g.fillRect(0, 0, 9, h), g.fillStyle = '#1b1d22';
    write(name, w / 2 + 4, 36, 33, w - 30), write(latin, w / 2 + 4, 62, 21, w - 30, 500);
  });
  // posters: the sea, the city at night, a play
  cell('sea', 192, 160, (w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#5fa9dd'), s.addColorStop(0.5, '#cfe7f3'), s.addColorStop(0.52, '#1f79b5'), s.addColorStop(1, '#0f4f86'), (g.fillStyle = s), g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9dfc6', g.beginPath(), g.moveTo(0, h), g.quadraticCurveTo(90, 108, w, h), g.fill(), g.fillStyle = '#fff', g.beginPath(), g.moveTo(120, 78), g.lineTo(120, 42), g.lineTo(146, 78), g.fill();
    write('με το τραμ στη θάλασσα', w / 2, 24, 15, w - 14, 700);
  });
  cell('night', 192, 160, (w, h) => {
    g.fillStyle = '#1b2350', g.fillRect(0, 0, w, h), (g.fillStyle = '#0d1230');
    for (let k = 0; k < 14; k++) g.fillRect(k * 14, 92 - ((k * 37) % 40), 13, 80);
    g.fillStyle = '#ffd978';
    for (let k = 0; k < 60; k++) g.fillRect((k * 53) % 190, 78 + ((k * 29) % 80), 3, 4);
    g.fillStyle = '#f5efe0', g.beginPath(), g.arc(150, 32, 14, 0, 7), g.fill();
  });
  cell('plan', 128, 160, (w, h) => {
    g.fillStyle = '#f4f4ee', g.fillRect(0, 0, w, h), (g.strokeStyle = '#ee7419'), (g.lineWidth = 6), g.beginPath(), g.moveTo(96, 24), g.lineTo(78, 60), g.lineTo(40, 104), g.lineTo(20, 144), g.stroke();
    g.fillStyle = '#fff', g.strokeStyle = '#222', g.lineWidth = 2;
    for (const [px, py] of [[96, 24], [87, 42], [78, 60], [59, 82], [40, 104], [30, 124], [20, 144]]) g.beginPath(), g.arc(px, py, 5, 0, 7), g.fill(), g.stroke();
  });
  const t = spent(new THREE.CanvasTexture(fit(c)));
  t.colorSpace = THREE.SRGBColorSpace, t.anisotropy = 8;
  /** A piece of a cell, all as parts of 0 to 1: u to the right, v up. */
  const at = (name, u, v) => { const [x, y, w, h] = cells.get(name); return [(x + 1 + (w - 2) * u) / N, 1 - (y + h - 1 - (h - 2) * v) / N]; };
  return { map: t, at, cell: (name, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => [at(name, u0, v0), at(name, u1, v0), at(name, u1, v1), at(name, u0, v1)] };
}

export class Tracks {
  /** lines: numbers of those that it lays, two by two. rocks: gets what a cab bumps into, glows: what shines (lamplight.js). */
  constructor(scene, city, mats, nav, lines, { rocks, glows }) {
    const T = trams();
    Object.assign(this, { T, H: city.H, nav, scene, lines, rocks, glows, map: { value: null }, beds: [] });
    for (const l of lines) this.beds[l] = new Float32Array(Math.ceil(T.lines[l].rail.len) + 2).fill(-1);
    this.letter();
    this.mat = buildMaterial(mats, this.map);
    this.works = new Works(scene, this.mat);
    this.wire = city.wireMat;
  }
  /** What is written on it all. */
  letter() {
    this.sheet = board(this.lines.map((l) => this.T.lines[l]), !this.lines[0]);
    this.map.value = this.sheet.map;
  }
  /** Out of sight and out of memory, until it is lettered again. */
  clear() {
    this.works.clear();
    this.sheet.map.dispose();
    this.sheet = this.map.value = null;
  }
  /** The pieces of a line with rails of their own: [from, to] in metres. */
  own(l) {
    const { rail, bare } = this.T.lines[l], out = [];
    let s = 0;
    for (const [a, b] of [...bare].sort((p, q) => p[0] - q[0])) { if (a / 10 > s) out.push([s, a / 10]); s = b / 10; }
    if (s < rail.len) out.push([s, rail.len]);
    return out;
  }
  /** In steps: where everything goes. */
  *plan() {
    const { T, scene } = this, cells = new Map(), p = [];
    for (const l of this.lines) for (const [a, b] of this.own(l)) {
      const { rail } = T.lines[l];
      for (let s = a; s < b; s += RUN) {
        rail.at(Math.min(rail.len, s + RUN / 2), p);
        if (l & 1 && this.beside(l, Math.min(rail.len, s + RUN / 2), 0.3)) continue; // up here it is the track it came on
        const k = Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL);
        if (!cells.has(k)) cells.set(k, []);
        cells.get(k).push([l, s, p[0], p[1], Math.min(b, s + RUN)]);
      }
      yield;
    }
    for (const runs of cells.values()) {
      const [, , x, z] = runs[runs.length >> 1];
      this.works.add(x, z, (B, G, meshes) => this.lay(scene, B, runs, x, z, meshes), SMALL ? 190 : 420, SMALL ? 0 : CLOSE, runs.map((r) => [r[2], r[3]]));
    }
    yield* this.masts();
    for (const l of this.lines) for (const o of T.lines[l].stops) {
      if (!o.long) continue;
      const line = T.lines[l], [x, z] = line.rail.at(o.s), v = o.side * (EDGE + o.deep / 2);
      this.works.add(x, z, (B) => this.stop(B, l, o, x, z), SMALL ? 120 : 260, SMALL ? CLOSE : CLOSE | MIDDLE, [[x, z]]);
      const P = (s, w) => this.on(l, s, w), q = [P(o.s - o.long / 2, o.side * (EDGE + 0.12)), P(o.s, o.side * (EDGE + 0.12)), P(o.s + o.long / 2, o.side * (EDGE + 0.12)), P(o.s + o.long / 2, o.side * (EDGE + o.deep)), P(o.s, o.side * (EDGE + o.deep)), P(o.s - o.long / 2, o.side * (EDGE + o.deep))];
      this.block(q, 1.2);
      for (const u of [-2, 2]) { const [gx, gz] = P(o.s + u, v); this.glows.push(gx, this.H(gx, gz) + 2.7, gz, 5, 2.4, 2.3, 2); }
      yield;
    }
  }
  block(q, high) {
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; this.rocks.insert(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a[0], a[1], b[0], b[1], this.H(...a) + high]); });
  }
  update(x, z) { this.works.update(x, z); }
  /** v metres to the right of the track. */
  on(l, s, v) {
    const [x, z, tx, tz] = this.T.lines[l].rail.at(Math.min(this.T.lines[l].rail.len, Math.max(0, s)));
    return [x - tz * v, z + tx * v];
  }
  /** The other track, if it is that near: how far to the right of this one it lies. */
  beside(l, s, R) {
    const [x, z, tx, tz] = this.T.lines[l].rail.at(s), { pts } = this.T.lines[l ^ 1].rail;
    let best = R * R, v = null;
    for (const [n, k] of this.around(x, z, R)) {
      if (n !== (l ^ 1)) continue;
      const [ax, az] = pts[k - 1], dx = pts[k][0] - ax, dz = pts[k][1] - az;
      if (Math.abs(ax - x) > R + 6 || Math.abs(az - z) > R + 6) continue;
      const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = ax + dx * t - x, ez = az + dz * t - z, d = ex * ex + ez * ez;
      if (d < best) (best = d), (v = -ex * tz + ez * tx);
    }
    return v;
  }
  /** Pieces of track [line, number] that may be so near, some of them more than once. */
  around(x, z, R) {
    return [-R, R].flatMap((dx) => [-R, R].flatMap((dz) => this.T.near(x + dx, z + dz)));
  }
  /** Would a pole at this place stand on the track of that line? */
  onTrack(l, x, z) {
    const { pts } = this.T.lines[l].rail;
    return this.around(x, z, 2).some(([n, k]) => n === l && [pts[k - 1], pts[k]].some((p) => Math.hypot(p[0] - x, p[1] - z) < 1.4));
  }
  /** How high the bed lies above the ground at every metre. */
  bed(l, s) {
    const B = this.beds[l], k = Math.min(B.length - 1, Math.max(0, Math.round(s)));
    if (B[k] < 0) {
      const [x, z, tx, tz] = this.T.lines[l].rail.at(Math.min(this.T.lines[l].rail.len, k)), deep = inRoad(this.nav, x, z, tx, tz, 1.6); // beside a lane it keeps its bed, even where our lane is a little too wide
      B[k] = ROAD + (BED - ROAD) * (1 - Math.min(1, Math.max(0, (deep + 0.2) / 1.4)));
    }
    return B[k];
  }
  /** The height of the rails. */
  level(l, s) {
    const [x, z] = this.T.lines[l].rail.at(s), k = Math.floor(s);
    return this.H(x, z) + this.bed(l, k) + (this.bed(l, k + 1) - this.bed(l, k)) * (s - k) + 0.012;
  }

  lay(scene, B, runs, ox, oz, meshes) {
    const { H } = this, wires = [], UP = [0, 1, 0];
    for (const [l, from, , , till] of runs) {
      const { rail } = this.T.lines[l], at = [];
      // a cut every four metres, and at every metre where it climbs out of a street
      for (let s = from; ; s = Math.min(till, s + 1)) {
        const flat = Math.abs(this.bed(l, s) - this.bed(l, Math.max(0, s - 1))) < 0.002 && Math.abs(this.bed(l, s) - this.bed(l, Math.min(rail.len, s + 1))) < 0.002;
        if (s === from || s === till || !flat || Math.round(s - from) % 4 === 0) at.push(s);
        if (s >= till) break;
      }
      const cuts = at.map((s) => {
        const [x, z, tx, tz] = rail.at(s), h = this.bed(l, s) - UNDER[l], other = this.beside(l, s, 4.6), own = h > 0.1;
        // the bed reaches its own kerb, or half way to the other track
        const side = (d) => (other && Math.sign(other) === d ? { v: Math.max(1, Math.abs(other) / 2), shared: true } : { v: WIDE, shared: false });
        const P = (v, y) => { const px = x - tz * v, pz = z + tx * v; return [px - ox, H(px, pz) + y, pz - oz]; };
        return { s, h, own, L: side(-1), R: side(1), P, n: [-tz, 0, tx], grass: own && z > 2215 && x > -5900 }; // no grass at Syntagma, and none in Piraeus
      });
      for (let k = 1; k < cuts.length; k++) {
        const a = cuts[k - 1], b = cuts[k], strip = (v0, v1, w0, w1, y0, y1, n, col, kind, light = 0) => B.quad(a.P(v0, a.h + y0), b.P(w0, b.h + y0), b.P(w1, b.h + y1), a.P(v1, a.h + y1), n, col, kind, [[a.s, v0], [b.s, w0], [b.s, w1], [a.s, v1]], light);
        if (a.own || b.own) {
          const inL = (c) => (c.L.shared ? c.L.v : c.L.v - 0.17), inR = (c) => (c.R.shared ? c.R.v : c.R.v - 0.17);
          if (a.grass && b.grass) {
            strip(-inL(a), -GAUGE - 0.12, -inL(b), -GAUGE - 0.12, 0.01, 0.01, UP, 0x5e6a35, GRASS), strip(GAUGE + 0.12, inR(a), GAUGE + 0.12, inR(b), 0.01, 0.01, UP, 0x5e6a35, GRASS), strip(-GAUGE + 0.12, GAUGE - 0.12, -GAUGE + 0.12, GAUGE - 0.12, 0.01, 0.01, UP, 0x5e6a35, GRASS);
            for (const d of [-1, 1]) strip(d * GAUGE - 0.12, d * GAUGE + 0.12, d * GAUGE - 0.12, d * GAUGE + 0.12, 0, 0, UP, 0x8d8779, GRANITE);
          } else strip(-inL(a), inR(a), -inL(b), inR(b), 0, 0, UP, PAVED, GRANITE);
          for (const [d, A, Q] of [[-1, a.L, b.L], [1, a.R, b.R]]) {
            if (A.shared || Q.shared) continue;
            const col = a.grass ? 0xb4b0a6 : KERB, nor = b.n.map((v) => v * d);
            strip(d * A.v, d * (A.v - 0.17), d * Q.v, d * (Q.v - 0.17), 0.012, 0.012, UP, col, GRANITE);
            B.quad(a.P(d * A.v, a.h + 0.012), b.P(d * Q.v, b.h + 0.012), b.P(d * Q.v, -0.05), a.P(d * A.v, -0.05), nor, col, GRANITE, [[a.s, 0.2], [b.s, 0.2], [b.s, 0], [a.s, 0]]);
          }
        }
        for (const d of [-1, 1]) {
          const g = d * GAUGE;
          strip(g - d * 0.075, g + d * 0.035, g - d * 0.075, g + d * 0.035, 0.008, 0.008, UP, GROOVE, PLAIN); // the groove inside, for the flange
          strip(g - d * 0.03, g + d * 0.035, g - d * 0.03, g + d * 0.035, 0.012, 0.012, UP, RAIL, STEEL);
        }
      }
      // two wires: the one the tram touches, and the one that carries it
      for (let s = from; s < till; s += 5) {
        const e = Math.min(till, s + 5), p = this.on(l, s, 0), q = this.on(l, e, 0), sag = (s) => 0.55 * Math.abs(((s % 40) + 40) % 40 - 20) / 20 + 0.45;
        const y0 = H(...p) + WIRE, y1 = H(...q) + WIRE;
        wires.push(p[0] - ox, y0, p[1] - oz, q[0] - ox, y1, q[1] - oz, p[0] - ox, y0 + sag(s), p[1] - oz, q[0] - ox, y1 + sag(e), q[1] - oz);
        if (Math.round(s / 5) % 2) wires.push(p[0] - ox, y0, p[1] - oz, p[0] - ox, y0 + sag(s), p[1] - oz);
      }
    }
    const cell = Math.floor(ox / CELL) + ',' + Math.floor(oz / CELL);
    for (const m of this.poles) if (m.cell === cell) this.mast(B, m, ox, oz, wires);
    const mesh = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)), this.wire);
    mesh.position.set(ox, 0, oz), scene.add(mesh), meshes.push(mesh);
  }

  /** Where the poles stand: between the two tracks if there is room, or else beside them, but never in a street, on a platform or in a tram. */
  *masts() {
    this.poles = [];
    const platform = (l, s, v) => this.T.lines[l].stops.some((o) => Math.abs(o.s - s) < o.long / 2 + 0.6 && o.side * v > 0 && Math.abs(v) < EDGE + o.deep + 0.4);
    for (const l of this.lines) for (const [a, b] of this.own(l)) {
      const { rail } = this.T.lines[l];
      let last = a - 20;
      for (let s = a + 12; s < b - 5; s += 2) {
        if (s - last < 34) continue;
        yield;
        const other = this.beside(l, s, 9);
        if (l & 1 && other !== null) continue; // the first line's poles carry both
        const [, , tx, tz] = rail.at(s), spots = [...(other && Math.abs(other) > 3 ? [other / 2] : []), ...(other ? [-Math.sign(other) * 1.95, other + Math.sign(other) * 1.95] : [1.95, -1.95])];
        const v = spots.find((v) => {
          const [x, z] = this.on(l, s, v), o = other === null ? null : [x, z];
          if (inRoad(this.nav, x, z, tx, tz) > -0.25 || platform(l, s, v)) return false;
          if (o) { if (this.onTrack(l ^ 1, x, z)) return false; if (this.T.lines[l ^ 1].stops.some((q) => { const [a, b] = this.on(l ^ 1, q.s, q.side * (EDGE + q.deep / 2)); return Math.hypot(a - x, b - z) < q.long / 2; })) return false; }
          return true;
        });
        if (v === undefined) continue;
        const [x, z] = this.on(l, s, v);
        last = s;
        // it belongs to the mesh with its piece of track
        const [cx, cz] = this.on(l, a + Math.floor((s - a) / RUN) * RUN + RUN / 2, 0);
        this.poles.push({ x, z, l, s, v, other, cell: Math.floor(cx / CELL) + ',' + Math.floor(cz / CELL) });
        this.block([[x - 0.1, z - 0.1], [x + 0.1, z - 0.1], [x + 0.1, z + 0.1], [x - 0.1, z + 0.1]], 5);
      }
    }
  }
  mast(B, m, ox, oz, wires) {
    const [, , tx, tz] = this.T.lines[m.l].rail.at(m.s), F = new Frame(m.x, m.z, Math.atan2(tz, tx), ox, oz), g = this.H(m.x, m.z) + 0.1, y = this.H(...this.on(m.l, m.s, 0)) + WIRE;
    B.lathe(F, 0, 0, [[0.2, 0], [0.2, 0.05], [0.125, 0.06], [0.1, y + 1.5 - g], [0, y + 1.55 - g]].map(([r, h]) => [r, g + h]), POLE, IRON, SMALL ? 6 : 8);
    const to = [-m.v, ...(m.other === null ? [] : [m.other - m.v])], out = [Math.min(0, ...to.map((v) => v - 0.25)), Math.max(0, ...to.map((v) => v + 0.25))];
    B.pipe([F.at(0, out[0], y + 0.62), F.at(0, out[1], y + 0.62)], 0.035, POLE, IRON, 5);
    for (const v of to) {
      B.pipe([F.at(0, v, y + 0.62), F.at(0, v + (v > 0 ? -0.5 : 0.5), y + 0.12), F.at(0, v, y + 0.02)], 0.018, 0x7a5a3a, IRON, 4);
      wires.push(...F.at(0, 0, y + 1.4), ...F.at(0, v, y + 0.62));
    }
  }

  /** A platform with a shelter, benches, a board with the name, and what is on the way. */
  stop(B, l, o, ox, oz) {
    const { H } = this, { rail, to } = this.T.lines[l], d = o.side, h = o.long / 2, E = EDGE, back = E + o.deep, UP = [0, 1, 0], S = this.sheet;
    const P = (s, v, y) => { const [x, z] = this.on(l, s, d * v); return [x - ox, H(x, z) + y, z - oz]; }, dir = (s, u, v) => { const [, , tx, tz] = rail.at(Math.min(rail.len, Math.max(0, s))); return [tx * u - tz * d * v, 0, tz * u + tx * d * v]; };
    const cuts = [-h, -h + 1.8]; // it slopes down at both ends
    for (let u = -h + 4; u < h - 2.5; u += 3) cuts.push(u);
    cuts.push(h - 1.8, h);
    const high = (u) => 0.15 + (TOP - 0.15) * Math.min(1, (h - Math.abs(u)) / 1.8);
    for (let k = 1; k < cuts.length; k++) {
      const a = cuts[k - 1], b = cuts[k], sa = o.s + a, sb = o.s + b, ya = high(a), yb = high(b), m = (sa + sb) / 2;
      const top = (v0, v1, up, col, kind) => B.quad(P(sa, v0, ya + up), P(sb, v0, yb + up), P(sb, v1, yb + up), P(sa, v1, ya + up), UP, col, kind, [[sa, v0], [sb, v0], [sb, v1], [sa, v1]]);
      top(E, back, 0, SLAB, GRANITE), top(E, E + 0.3, 0.004, 0xe9e7e0, GRANITE), top(E + 0.5, Math.min(back - 0.2, E + 0.8), 0.005, 0xcfae4a, GRANITE);
      for (const [v, n] of [[E, -1], [back, 1]]) B.quad(P(sa, v, 0), P(sb, v, 0), P(sb, v, yb), P(sa, v, ya), dir(m, 0, n), 0x9e9a90, GRANITE, [[sa, 0], [sb, 0], [sb, yb], [sa, ya]]);
    }
    // the shelter. u along, w away from the track
    const [mx, mz, tx, tz] = rail.at(Math.min(rail.len, Math.max(0, o.s))), F = new Frame(mx, mz, Math.atan2(tz, tx), ox, oz), y = H(mx, mz) + TOP, box = (u0, u1, w0, w1, y0, y1, ...more) => B.box(F, u0, u1, d > 0 ? w0 : -w1, d > 0 ? w1 : -w0, y + y0, y + y1, ...more);
    const deep = Math.min(o.deep - 0.35, 2.3), w0 = back - 0.35, front = w0 - deep, long = Math.min(4.2, o.long / 4);
    const face = (u0, u1, w, y0, y1, what, light, s, col = 0xffffff) => { // s: 1 looks at the track, -1 away from it
      const left = s * d > 0 ? u1 : u0, right = s * d > 0 ? u0 : u1; // as somebody sees it who stands before it
      B.quad(F.at(left, d * w, y + y0), F.at(right, d * w, y + y0), F.at(right, d * w, y + y1), F.at(left, d * w, y + y1), F.dir(0, -s * d), col, SHEET, what, light);
    };
    for (const u of [-long, long]) {
      B.lathe(F, u, d * w0, [[0.17, 0], [0.13, 0.12], [0.11, 0.14], [0.11, 2.75], [0, 2.76]].map(([r, q]) => [r, y + q]), BLUE, PLAIN, SMALL ? 6 : 10);
      B.pipe([F.at(u, d * w0, y + 2.55), F.at(u, d * (front + 0.15), y + 2.95)], 0.05, CHROME, STEEL, 5);
    }
    // the roof rises towards the track
    const R = (u, w, up) => F.at(u, d * w, y + 2.66 + up + ((w0 - w) / deep) * 0.4), e = long + 0.55, n0 = w0 + 0.3, n1 = front - 0.1;
    B.quad(R(-e, n0, 0.09), R(e, n0, 0.09), R(e, n1, 0.09), R(-e, n1, 0.09), UP, ROOF, IRON), B.quad(R(-e, n0, 0), R(e, n0, 0), R(e, n1, 0), R(-e, n1, 0), [0, -1, 0], 0xb9bfc0, PLAIN, null, 0.35);
    B.quad(R(-e, n1, 0), R(e, n1, 0), R(e, n1, 0.09), R(-e, n1, 0.09), F.dir(0, -d), 0x6d7476, IRON), B.quad(R(-e, n0, 0), R(e, n0, 0), R(e, n0, 0.09), R(-e, n0, 0.09), F.dir(0, d), 0x6d7476, IRON);
    for (const s of [-1, 1]) B.quad(R(s * e, n0, 0), R(s * e, n1, 0), R(s * e, n1, 0.09), R(s * e, n0, 0.09), F.dir(s, 0), 0x6d7476, IRON);
    for (const u of [-long / 2, long / 2]) B.quad(R(u - 0.5, (w0 + front) / 2 + 0.08, -0.01), R(u + 0.5, (w0 + front) / 2 + 0.08, -0.01), R(u + 0.5, (w0 + front) / 2 - 0.08, -0.01), R(u - 0.5, (w0 + front) / 2 - 0.08, -0.01), [0, -1, 0], 0xffffff, PLAIN, null, 3);
    // posters behind, lit from inside
    const third = (2 * long - 0.4) / 3;
    ['sea', 'plan', 'night'].forEach((what, k) => {
      const u0 = -long + 0.2 + k * third + 0.06, u1 = u0 + third - 0.12;
      box(u0 - 0.04, u1 + 0.04, w0 - 0.05, w0 + 0.05, 0.4, 2.05, 0x7d8284, STEEL);
      for (const s of [1, -1]) face(u0, u1, w0 - s * 0.055, 0.45, 2, S.cell(what), 0.8, s, 0xe8e8e8);
    });
    if (deep > 1.2) for (const u of [-long / 2, long / 2]) box(u - 0.9, u + 0.9, w0 - 0.55, w0 - 0.2, 0.42, 0.47, 0xd9a11c, IRON), [-0.7, 0.7].forEach((v) => box(u + v - 0.03, u + v + 0.03, w0 - 0.5, w0 - 0.25, 0, 0.42, CHROME, STEEL));
    // the name hangs from the roof, and stands at both ends
    const w = front + 0.35;
    box(-0.95, 0.95, w - 0.04, w + 0.04, 2.28, 2.82, 0x7d8284, STEEL);
    for (const s of [1, -1]) face(-0.92, 0.92, w - s * 0.045, 2.31, 2.79, S.cell(o.name), 0.7, s);
    box(1.35, 2.75, w - 0.09, w + 0.09, 2.36, 2.72, 0x16181a, IRON);
    for (const s of [1, -1]) face(1.4, 2.7, w - s * 0.095, 2.42, 2.66, S.cell(`to ${to}`), 2.2, s);
    for (const u of [-h + 3.2, h - 3.2]) {
      const G = new Frame(...this.on(l, o.s + u, d * (back - 0.3)), Math.atan2(rail.at(Math.min(rail.len, Math.max(0, o.s + u)))[3], rail.at(Math.min(rail.len, Math.max(0, o.s + u)))[2]), ox, oz), gy = H(...G.world(0, 0)) + TOP;
      for (const v of [-0.62, 0.62]) B.lathe(G, 0, v * 0.35, [[0.05, 0], [0.045, 2.9], [0, 2.92]].map(([r, q]) => [r, gy + q]), CHROME, STEEL, 6);
      B.box(G, -0.05, 0.05, -0.8, 0.8, gy + 2.12, gy + 2.86, 0x7d8284, STEEL);
      for (const s of [1, -1]) {
        const q = (y0, y1, what, light) => B.quad(G.at(s * 0.056, -s * -0.76, gy + y0), G.at(s * 0.056, -s * 0.76, gy + y0), G.at(s * 0.056, -s * 0.76, gy + y1), G.at(s * 0.056, -s * -0.76, gy + y1), G.dir(s, 0), 0xffffff, SHEET, what, light);
        q(2.38, 2.82, S.cell(o.name), 0.7), q(2.15, 2.37, S.cell(`towards ${to}`), 0.7);
      }
    }
  }
}
