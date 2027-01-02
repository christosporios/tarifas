// Traffic signs, after the Greek highway code. Where the map has a sign it is that one; elsewhere the streets say what must stand there.
import { PLACE } from './cities/index.mjs';
import * as G from './geo.mjs';

/** Kinds of sign. SPEED and BOARD say more: a number, or lines of [arrow, Greek, Latin]. */
export const STOP = 1, YIELD = 2, NO_ENTRY = 3, ONE_WAY = 4, NO_PARKING = 5, NO_STOPPING = 6, SPEED = 7, CROSSING = 8, KEEP_RIGHT = 9, BOARD = 10; // 11 is END in src/world/avenues.js
export const NO_LEFT = 12, NO_RIGHT = 13, NO_BACK = 14; // these are not in the pieces of the map: tools/turn-signs.mjs

// What the boards point to, and the avenues that have boards: `signs` in cities/athens.mjs says how
const { places: PLACES, avenues: AVENUES } = PLACE.signs;
for (const p of Object.values(PLACES)) p.at = [G.toX(p[2]), G.toZ(p[3])];

const along = (pts, d) => {
  for (let k = 1; ; k++) {
    const dx = pts[k][0] - pts[k - 1][0], dz = pts[k][1] - pts[k - 1][1], l = Math.hypot(dx, dz) || 1;
    if (d <= l || k === pts.length - 1) return [pts[k - 1][0] + (dx * Math.min(d, l)) / l, pts[k - 1][1] + (dz * Math.min(d, l)) / l, dx / l, dz / l];
    d -= l;
  }
};

/** Where signs are wanted: { x, z, dx, dz, s, w }. x, z is on the kerb at the right hand of the driver whom it is for, dx, dz his way, s the signs on the post from the top,
    w how much it matters (3 keeps the trees away). nose: x, z is a place in the road, and the sign belongs on the tip of the island further on.
    Also the crossings without lights that the map knows, for their stripes. */
export function signs({ els, nodes, edges, P, nearestEdge, log }) {
  const want = [], zebras = [];
  /** A post d metres from the start of a street, for who drives along it (dir 1) or the other way (-1); left: on the wrong side of the road. */
  const post = (e, d, dir, s, w, left = false) => {
    const [x, z, u, v] = along(e.pts, d), side = (left ? -1 : 1) * dir * e.hw;
    want.push({ x: x - v * side, z: z + u * side, dx: u * dir, dz: v * dir, s, w, left });
  };
  const arms = (n) => n.e.filter((e) => e.cls < 6), arrives = (e, id) => e.b === id || !e.one, leaves = (e, id) => e.a === id || !e.one;
  /** The way from a node into a street. */
  const into = (e, id) => { const p = e.a === id ? e.pts : e.pts.slice().reverse(), [x, z] = along(p, Math.min(10, e.len)), l = Math.hypot(x - p[0][0], z - p[0][1]) || 1; return [(x - p[0][0]) / l, (z - p[0][1]) / l]; };
  const count = {};
  const say = (k) => (count[k] = (count[k] || 0) + 1);

  // stop and give way, as mapped: they belong to the next junction down the street
  const told = new Map();
  for (const el of els.values()) {
    const kind = el.type === 'node' && { stop: STOP, give_way: YIELD }[el.tags?.highway];
    if (!kind) continue;
    const [x, z] = P(el), hit = nearestEdge(x, z, 3, (e) => e.cls < 6);
    if (!hit) continue;
    let { e } = hit, s = Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]);
    for (let k = 1; k < hit.k; k++) s += Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]);
    const way = el.tags.direction, dir = e.one || way === 'forward' ? 1 : way === 'backward' ? -1 : s > e.len / 2 ? 1 : -1;
    let id = dir > 0 ? e.b : e.a, far = dir > 0 ? e.len - s : s;
    for (let k = 0; k < 3 && nodes[id].deg === 2; k++) {
      const o = nodes[id].e.find((q) => q !== e && q.cls < 6);
      if (!o || !leaves(o, id)) break;
      (e = o), (id = o.a === id ? o.b : o.a), (far += o.len);
    }
    if (nodes[id].deg > 2 && far < 40 && !nodes[id].sig) told.set(e.i + (e.b === id ? '>' : '<'), kind);
  }

  nodes.forEach((n, id) => {
    if (n.deg < 3) return;
    const A = arms(n), top = Math.min(...A.map((e) => e.cls)), clear = (e) => Math.max(...A.map((o) => (o === e ? 0 : o.hw))) + 1.6;
    // a side street meets a bigger one that goes on: two arms of it here
    const through = A.filter((e) => e.cls === top).length > 1;
    for (const e of A) {
      if (e.a === e.b) continue;
      const end = e.b === id, off = clear(e) + 0.7, d = end ? e.len - off : off, dir = end ? 1 : -1;
      if (e.len < off + 3 || e.priv) continue;
      if (arrives(e, id) && !n.sig) {
        const kind = told.get(e.i + (end ? '>' : '<')) || (through && e.cls >= 3 && e.cls <= 5 && top <= e.cls - (e.cls > 4 ? 2 : 1) && top <= 3 ? (G.rnd(e.i, 91) < 0.8 ? STOP : YIELD) : 0);
        if (kind) post(e, d, dir, [[kind]], 3), say(kind === STOP ? 'stop' : 'yield');
      }
      if (!e.one || A.length < 3) continue;
      // one-way streets: no entry at the far end, seen by who comes from the other streets there; an arrow where they begin
      if (end && A.some((o) => o !== e && arrives(o, id)) && (e.cls < 4 || G.rnd(e.i, 90) < 0.75)) post(e, e.len - off + 0.4, -1, [[NO_ENTRY]], 3), say('no entry');
      if (!end && e.cls >= 3 && e.cls <= 5) {
        const [u, v] = into(e, id), goes = A.some((o) => o.one && o.b === id && o.name === e.name && (([a, b]) => a * u + b * v < -0.8)(into(o, id)));
        if (!goes || G.rnd(e.i, 92) < 0.25) post(e, off + 0.8, 1, [[ONE_WAY]], 2), say('one way');
      }
    }
    // the two sides of an avenue part or meet here: keep right of the island
    for (const e of A) {
      if (!e.one || e.b !== id || e.cls > 3 || !e.name) continue;
      const [u, v] = into(e, id);
      const twin = A.find((o) => o !== e && o.one && o.a === id && o.name === e.name && (([a, b]) => a * u + b * v > 0.75)(into(o, id)));
      if (!twin) continue;
      const [a, b] = into(twin, id), l = Math.hypot(u + a, v + b);
      want.push({ x: n.x, z: n.z, dx: (u + a) / l, dz: (v + b) / l, s: [[KEEP_RIGHT]], w: 3, nose: 30 }), say('keep right');
    }
    for (const link of A) {
      const other = link.a === id ? link.b : link.a, N = nodes[other];
      if (link.len > 30 || link.len < 7 || other < id || N.deg < 3) continue;
      const find = (m, o) => arms(nodes[m]).find((e) => e !== link && e.one && e.cls <= 2 && e.name && e.name !== link.name && e.a === m && (!o || (e.name === o.name && (([a, b], [u, v]) => a * u + b * v < -0.7)(into(e, m), into(o, id)))));
      const e = find(id), o = e && find(other, e);
      if (!o) continue;
      for (const [m, w] of [[id, e], [other, o]]) { const [u, v] = into(w, m); want.push({ x: (n.x + N.x) / 2, z: (n.z + N.z) / 2, dx: u, dz: v, s: [[KEEP_RIGHT]], w: 3, nose: 24 }), say('keep right'); }
    }
  });

  // crossings without lights
  for (const el of els.values()) {
    if (el.type !== 'node' || el.tags?.highway !== 'crossing' || !/^(marked|zebra|uncontrolled)$/.test(el.tags.crossing || '')) continue;
    const [x, z] = P(el), hit = nearestEdge(x, z, 2.5, (e) => e.cls < 5 && !e.priv);
    if (!hit || nodes[hit.e.a].sig && Math.hypot(nodes[hit.e.a].x - x, nodes[hit.e.a].z - z) < 24 || nodes[hit.e.b].sig && Math.hypot(nodes[hit.e.b].x - x, nodes[hit.e.b].z - z) < 24) continue;
    if (zebras.some((q) => Math.hypot(q.x - x, q.z - z) < 9)) continue;
    const { e } = hit;
    let s = Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]);
    for (let k = 1; k < hit.k; k++) s += Math.hypot(e.pts[k][0] - e.pts[k - 1][0], e.pts[k][1] - e.pts[k - 1][1]);
    // not in the middle of the junction it is next to
    const near = (i) => (nodes[i].deg > 2 ? Math.max(...arms(nodes[i]).map((o) => (o === e ? 0 : o.hw))) + 2 : 2);
    if (e.len < near(e.a) + near(e.b) + 1) continue;
    s = Math.max(near(e.a), Math.min(e.len - near(e.b), s));
    const [px, pz, dx, dz] = along(e.pts, s);
    zebras.push({ x: px, z: pz, dx, dz, hw: e.hw });
    post(e, Math.max(0.5, s - 2), 1, [[CROSSING]], 3), say('crossing');
    if (!e.one) post(e, Math.min(e.len - 0.5, s + 2), -1, [[CROSSING]], 3), say('crossing');
  }

  // speed limits: single signs in the map, and where a street with its own limit begins
  const limit = (e) => parseInt(e.tags.maxspeed) || 0;
  for (const el of els.values()) {
    if (el.type !== 'node' || el.tags?.traffic_sign !== 'maxspeed') continue;
    const v = parseInt(el.tags.maxspeed), [x, z] = P(el), hit = v && nearestEdge(x, z, 9, (e) => e.cls < 5);
    if (!hit) continue;
    const { e } = hit, [u, w] = [e.pts[hit.k][0] - e.pts[hit.k - 1][0], e.pts[hit.k][1] - e.pts[hit.k - 1][1]], right = (x - hit.x) * -w + (z - hit.z) * u;
    const s = e.pts.slice(1, hit.k).reduce((t, p, k) => t + Math.hypot(p[0] - e.pts[k][0], p[1] - e.pts[k][1]), Math.hypot(hit.x - e.pts[hit.k - 1][0], hit.z - e.pts[hit.k - 1][1]));
    post(e, s, e.one || (el.tags.direction ? el.tags.direction === 'forward' : right >= 0) ? 1 : -1, [[SPEED, v]], 2), say('speed');
  }
  for (const e of edges) {
    const v = limit(e);
    if (!v || e.cls > 4 || e.len < 45 || e.priv) continue;
    for (const dir of e.one ? [1] : [1, -1]) {
      const id = dir > 0 ? e.a : e.b, before = arms(nodes[id]).filter((o) => o !== e && arrives(o, id)), same = before.find((o) => o.name === e.name && limit(o) === v);
      if (same ? G.rnd(e.i, 93, dir) > (v === 50 ? 0.06 : 0.12) : v === 50 && G.rnd(e.i, 94, dir) > 0.4) continue;
      const d = Math.min(e.len * 0.45, 26);
      post(e, dir > 0 ? d : e.len - d, dir, [[SPEED, v]], 2), say('speed');
    }
  }

  // no stopping on the avenues, no parking in the shopping streets: again and again along the kerb
  for (const e of edges) {
    if (e.cls < 1 || e.cls > 4 || e.priv || e.len < 26 || e.walk < 1.25) continue;
    const t = e.tags, rule = (side) => t[`parking:${side}:restriction`] || t['parking:both:restriction'] || t[`parking:lane:${side}`] || t['parking:lane:both'] || '';
    for (const dir of [1, -1]) {
      const side = dir > 0 ? 'right' : 'left', r = rule(side), wide = e.hw * 2;
      // cars are left here: on the right in narrow one-way streets, on both sides of quiet wide ones
      const cars = PLACE.park ? (dir > 0 ? e.park % 100 : Math.floor(e.park / 100) % 10) : dir > 0 ? e.park || (e.cls === 4 && wide >= 6.2) || (e.cls === 3 && !e.lanes && wide >= 7.6) : e.cls === 4 && wide >= 8.2;
      const kind = /no_stopping/.test(r) ? NO_STOPPING : /no_parking/.test(r) ? NO_PARKING : r || cars ? 0 : e.cls <= 2 ? (G.rnd(e.name || e.i, 95) < 0.6 ? NO_STOPPING : NO_PARKING) : G.rnd(e.name || e.i, 96, dir) < (e.cls === 3 ? 0.8 : 0.3) ? NO_PARKING : 0;
      if (!kind) continue;
      const step = e.cls <= 2 ? 105 : 80;
      for (let d = Math.min(e.len / 2, 16 + 14 * G.rnd(e.i, 97, dir)); d < e.len - 10; d += step) post(e, d, e.one ? 1 : dir, [[kind]], 1, e.one && dir < 0), say(kind === NO_STOPPING ? 'no stopping' : 'no parking');
    }
  }

  // the big blue ones
  const boards = [], avenue = (e) => AVENUES.find(([re]) => re.test(names(e)));
  const names = (e) => e.tags.name || '';
  /** What lies ahead on this avenue for somebody at x, z who heads u, v. Never a place that is not that way. */
  const ahead = (list, x, z, u, v, least) => list.split(' ').filter((k) => { const [a, b] = PLACES[k].at, d = Math.hypot(a - x, b - z); return d > 1300 && ((a - x) * u + (b - z) * v) / d > least; });
  for (const e of edges) {
    const a = avenue(e), tag = e.tags.destination;
    if ((!a && !tag) || e.cls > 2 || e.len < 24 || e.priv) continue;
    for (const dir of e.one ? [1] : [1, -1]) {
      const d = dir > 0 ? Math.max(e.len / 2, e.len - 55) : Math.min(e.len / 2, 55), [x, z, du, dv] = along(e.pts, d), u = du * dir, v = dv * dir, id = dir > 0 ? e.b : e.a;
      const said = tag && dir > 0 ? tag.split(';').map((w) => Object.keys(PLACES).find((k) => PLACES[k][4].test(w.trim()))).filter(Boolean) : [];
      const on = [...new Set(said.length ? said : a ? ahead(a[1], x, z, u, v, 0.45) : [])].slice(0, 2), lines = on.map((k) => ['u', ...PLACES[k].slice(0, 2)]);
      // the next avenue to the right
      const n = nodes[id], turn = n.sig && arms(n).find((o) => o !== e && o.cls <= 2 && leaves(o, id) && avenue(o) && avenue(o) !== a && (([p, q]) => -v * p + u * q > 0.75)(into(o, id)));
      if (turn) { const [p, q] = into(turn, id), k = ahead(avenue(turn)[1], n.x, n.z, p, q, 0.5).find((k) => !on.includes(k)); k && lines.push(['r', ...PLACES[k].slice(0, 2)]); }
      if (!lines.length) continue;
      boards.push({ e, d, dir, x, z, u, v, lines, name: names(e), good: (said.length ? 2 : 0) + (turn && lines.length > 1 ? 2 : 0) + (n.sig ? 1 : 0) + G.rnd(e.i, 98) });
    }
  }
  const set = [];
  for (const b of boards.sort((p, q) => q.good - p.good)) {
    if (set.some((o) => Math.hypot(o.x - b.x, o.z - b.z) < (o.u * b.u + o.v * b.v > 0.5 ? 420 : 25))) continue;
    set.push(b);
    post(b.e, b.d, b.dir, [[BOARD, b.lines]], 3), say('direction');
  }
  PLACE.signs.sift?.(want); // where other rules hold
  log('traffic signs wanted', want.length, JSON.stringify(count), 'zebras without lights', zebras.length);
  return { want, zebras };
}
