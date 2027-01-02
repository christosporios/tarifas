// Potholes: the asphalt of Athens is not as smooth as the map. Where they are follows from the streets alone, so every page finds them at the same places, whatever has loaded first.
// A wheel that drops into one shakes the body (springs.js) and costs a little speed. Nothing else depends on them.
import { HALF } from './springs.js';

const NEAR = 88; // metres around the cab that are looked at
const MOST = 40; // potholes at once, the nearest
const TRACK = 0.78; // metres from the middle of the cab to a wheel, sideways
const hash = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** The potholes on the streets around x, z: where, how wide (r, metres), how deep (metres) and a number of their own. Only on long streets that are not motorways, and in the tracks of the wheels. */
export function potholes(nav, x, z, radius = NEAR) {
  const seen = new Set(), holes = [];
  for (const { e } of nav.hash.query(x - radius, z - radius, x + radius, z + radius)) {
    if (seen.has(e) || e.len < 26 || !e.fwd.length || e.cls > 5) continue;
    seen.add(e);
    const [a, b] = e.pts[0], seed = Math.round(a * 31 + b * 73 + e.len * 13), lanes = [...e.fwd, ...e.bwd.map((n) => -n)];
    for (let s = 11 + hash(seed) * 61; s < e.len - 8; s += 58 + 76 * hash(seed + s)) {
      const [cx, cz, dx, dz] = nav.at(e, s), k = seed + Math.floor(s);
      if ((cx - x) ** 2 + (cz - z) ** 2 > radius ** 2) continue;
      const lane = lanes[Math.floor(hash(k) * lanes.length)], off = lane + (hash(k + 3) < 0.5 ? -TRACK : TRACK) + (hash(k + 2) - 0.5) * 0.28;
      if (Math.abs(off) > e.hw - 0.38) continue;
      holes.push({ x: cx - dz * off, z: cz + dx * off, r: 0.36 + 0.2 * hash(k + 4), depth: 0.042 + 0.044 * hash(k + 5), seed: k });
    }
  }
  return holes.sort((a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - (b.x - x) ** 2 - (b.z - z) ** 2).slice(0, MOST);
}

/** In every small step of drive.js, for at speed a pothole fits between two pictures. c, s: cos and sin of where the cab points. Each pothole is felt once per wheel. */
export function strike(car, c, s) {
  if (!car.holes?.length || Math.abs(car.v) < 0.5) return;
  for (const p of car.holes) {
    const dx = p.x - car.x, dz = p.z - car.z;
    if (Math.abs(dx) > 2.4 || Math.abs(dz) > 2.4 || Math.abs((car.deck || 0) - (p.deck || 0)) > 1.5) continue; // another road, over or under this one
    const x = dx * c + dz * s, z = dz * c - dx * s, d = Math.hypot(Math.abs(x) - HALF, Math.abs(z) - TRACK), wheel = (x > 0 ? 1 : 2) * (z > 0 ? 1 : -1);
    if (d >= p.r) {
      p.contact = 0;
      continue;
    }
    if (p.contact === wheel) continue;
    p.contact = wheel;
    const k = Math.min(1, Math.abs(car.v) / 17) * p.depth * (1 - 0.63 * Math.min(1, Math.abs(Math.abs(z) - TRACK) / p.r)), S = car.springs;
    S.vy -= k * 6.5;
    S.vp -= Math.sign(x) * k * 5.2;
    S.vr -= Math.sign(z) * k * 5.6;
    car.v *= 1 - k * 0.095;
    car.bump = Math.max(car.bump || 0, k * 11); // main.js lets it be heard and felt
  }
}
