// The stops of buses and trolleybuses, where OpenStreetMap has them: which side of which street each belongs to, and where on its pavement there is room.
import * as G from './geo.mjs';

/** A shelter, in metres from its middle: its ends along the street, the pole of the stop beyond the front one, the edges of its roof. */
export const SHELTER = { rear: -2.15, front: 2.3, pole: 2.75, kerb: -0.7, wall: 0.85 };
const PASS = 0.9; // left behind a shelter for people and front doors
const EDGE = 0.45; // from the kerb to a pole

/** Which lines call at each stop, which way they go on from there, and where on the road they halt. */
function calls(elements) {
  const at = new Map(elements.filter((e) => e.type === 'node').map((e) => [e.id, [G.toX(e.lon), G.toZ(e.lat)]])), out = new Map();
  for (const r of elements) {
    if (r.type !== 'relation') continue;
    const list = [];
    r.members.forEach((m, i) => /^platform/.test(m.role) && at.has(m.ref) && list.push([m.ref, /^stop/.test(r.members[i - 1]?.role) && at.get(r.members[i - 1].ref)]));
    list.forEach(([id, halt], i) => {
      if (!out.has(id)) out.set(id, { lines: new Map(), dx: 0, dz: 0 });
      const s = out.get(id), a = at.get(list[i - 1]?.[0] ?? id), b = at.get(list[i + 1]?.[0] ?? id), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (halt && Math.hypot(halt[0] - at.get(id)[0], halt[1] - at.get(id)[1]) < 40) s.halt = halt;
      if (r.tags.ref) s.lines.set(r.tags.ref, r.tags.route === 'trolleybus');
      (s.dx += (b[0] - a[0]) / l), (s.dz += (b[1] - a[1]) / l);
    });
  }
  return out;
}
const byNumber = (a, b) => (parseInt(a) || 1e4) - (parseInt(b) || 1e4) || (a < b ? -1 : 1);

/** The streets round a point, from a hash of { e, k }: how far to the right of each it lies, how far along, and which way the street goes there. */
export const beside = (hash, R = 34) => (x, z) => {
  const best = new Map();
  for (const { e, k } of hash.query(x - R, z - R, x + R, z + R)) {
    if (e.cls >= 6 || e.priv) continue;
    const [ax, az] = e.pts[k - 1], dx = e.pts[k][0] - ax, dz = e.pts[k][1] - az, l = Math.hypot(dx, dz) || 1e-6;
    const t = Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / l, 0), l), px = x - ax - (dx / l) * t, pz = z - az - (dz / l) * t, far = Math.hypot(px, pz);
    if (far > R || far >= (best.get(e)?.far ?? 1e9)) continue;
    let d = t;
    for (let i = 1; i < k; i++) d += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    best.set(e, { e, far, d, off: Math.sign(dx * pz - dz * px) * far, dx: dx / l, dz: dz / l });
  }
  return [...best.values()];
};

/** Every stop with its street. `side` 1 is the right-hand pavement for who goes along the street the way it is drawn, -1 the left-hand one. */
export function stops(elements, near) {
  const known = calls(elements), out = [];
  for (const el of elements) {
    const t = el.tags || {};
    if (el.type !== 'node' || !(t.highway === 'bus_stop' || (t.public_transport === 'platform' && (t.bus === 'yes' || t.trolleybus === 'yes')))) continue;
    const x = G.toX(el.lon), z = G.toZ(el.lat), c = known.get(el.id), l = c ? Math.hypot(c.dx, c.dz) : 0;
    const road = c?.halt && new Set(near(...c.halt).filter((n) => n.far < 2.5).map((n) => n.e));
    let best = null;
    for (const n of near(x, z))
      for (const side of [1, -1]) {
        // near the kerb of that side; the buses that call there must go that way, and be allowed to
        const { e, off } = n, ahead = l > 0.3 ? (side * (c.dx * n.dx + c.dz * n.dz)) / l : 0;
        const cost = Math.abs(off - side * e.hw) + 16 * Math.max(0, -ahead) + (e.one && side < 0 && !(e.bus & 2) && !(ahead > 0.5 && off < -1) ? 40 : 0) + (e.main ? 0 : 8) + (road?.size && !road.has(e) ? 14 : 0) + (side < 0 ? 0.1 : 0);
        if (cost < 32 && (!best || cost < best.cost)) best = { ...n, side, cost, ahead };
      }
    if (!best) continue;
    const lines = c?.lines.size ? [...c.lines] : (t.route_ref || '').split(/[;,]\s*/).filter(Boolean).map((r) => [r, t.trolleybus === 'yes' && t.bus !== 'yes']);
    out.push({ ...best, id: el.id, x, z, name: (t.name || '').trim(), roof: t.shelter ? t.shelter === 'yes' : best.e.cls <= 2, lines: lines.sort((a, b) => byNumber(a[0], b[0])).map(([r, trolley]) => r + (trolley ? '*' : '')) });
  }
  return out;
}

/** Points on the middle of its street where a stop could be, the nearest first. `ends(e)` says how much of both ends belongs to the junctions. */
export function places(s, near, ends, along) {
  const [x0, z0] = along(s.e.pts, s.d), out = [];
  for (const n of near(x0, z0)) {
    const { e } = n, same = n.dx * s.dx + n.dz * s.dz, [a, b] = ends(e);
    if (e !== s.e && (!e.name || e.name !== s.e.name || Math.abs(same) < 0.8 || (same < 0 && (e.one || s.e.one)))) continue;
    for (let d = a + ((((n.d - a) % 1) + 1) % 1); d < e.len - b; d++) {
      const [x, z, dx, dz] = along(e.pts, d), off = Math.hypot(x - x0, z - z0);
      if (off < 25) out.push({ e: e.i, side: same < 0 ? -s.side : s.side, d, x, z, dx, dz, hw: e.hw, off, end: Math.min(d - a, e.len - b - d) });
    }
  }
  return out.sort((a, b) => a.off - b.off);
}

/** Finds room on the pavement for some stops. `kerb` is the distance to the asphalt as it is drawn, `inB` tells what lies in a house, and `free(x, z, r, roof)` where nothing else stands. */
export function stand(list, { kerb, inB, free }) {
  const out = [];
  for (const s of list.slice().sort((a, b) => b.roof - a.roof || a.id - b.id)) {
    const taken = keepsClear(out);
    const put = (roof) => {
      for (const { e, side, d, x, z, dx, dz, hw, off, end } of s.places) {
        if (off > (roof ? 15 : 25)) return;
        if (end < (roof ? 3 : 0.5)) continue;
        // u goes ahead, the way the traffic on this side does, and v away from the road
        const ux = dx * side, uz = dz * side, at = (u, v) => [x + ux * u - uz * (hw + v), z + uz * u + ux * (hw + v)];
        const open = (u, v, r = 0.3) => { const p = at(u, v); return kerb(...p) > r && !inB(...p); };
        let v = 0;
        while (v < 2.5 && kerb(...at(roof ? SHELTER.pole : 0, v)) < EDGE) v += 0.05;
        if (v >= 2.5) continue; // no pavement
        if (roof) {
          v += 0.65; // the pole stands at the kerb, and the roof ends where the pole is
          let ok = open(SHELTER.pole, v - 0.65) && free(...at(SHELTER.pole, v - 0.65), 0.4) && !taken(...at(SHELTER.pole, v - 0.65), 1);
          for (let u = SHELTER.rear; ok && u <= SHELTER.front + 0.01; u += (SHELTER.front - SHELTER.rear) / 4) {
            const k = kerb(...at(u, v + SHELTER.kerb));
            ok = k > 0.25 && k < 1.5 && open(u, v + SHELTER.wall) && !inB(...at(u, v + SHELTER.wall + PASS / 2)) && !inB(...at(u, v + SHELTER.wall + PASS)) && free(...at(u, v + 0.1), 0.85, true) && !taken(...at(u, v + 0.1), 1);
          }
          if (!ok) continue;
        } else if (!open(0, v) || inB(...at(0, v + 0.5)) || kerb(...at(0, v)) > 1 || !free(...at(0, v), 0.35) || taken(...at(0, v), 1)) continue;
        const [px, pz] = at(0, v);
        return { id: s.id, x: px, z: pz, a: Math.atan2(uz, ux), e, side, d, roof: !!roof, name: s.name, lines: s.lines };
      }
    };
    const hit = (s.roof && put(true)) || put(false);
    if (hit) out.push(hit);
  }
  return out;
}

/** Whether something of radius r would be in the way of one of these stops. */
export function keepsClear(list) {
  const hash = new G.Hash(8), R = 3.2;
  for (const s of list) hash.insert(s.x - R, s.z - R, s.x + R, s.z + R, s);
  return (x, z, r) => {
    for (const s of hash.query(x - r, z - r, x + r, z + r)) {
      const c = Math.cos(s.a), n = Math.sin(s.a), u = (x - s.x) * c + (z - s.z) * n, v = (z - s.z) * c - (x - s.x) * n;
      const du = s.roof ? Math.max(SHELTER.rear - u, u - SHELTER.pole, 0) : Math.abs(u), dv = s.roof ? Math.max(SHELTER.kerb - v, v - SHELTER.wall, 0) : Math.abs(v);
      if (Math.hypot(du, dv) < r) return true;
    }
    return false;
  };
}

/** Numbers the shelters street by street, so that the next one along the way has the next advert. `street` gives a number for the name of an edge's street. */
export function number(list, street) {
  const roofs = list.filter((s) => s.roof).sort((a, b) => street(a.e) - street(b.e) || a.x + a.z - b.x - b.z || a.id - b.id);
  roofs.forEach((s, i) => (s.n = i));
  return roofs.length;
}
