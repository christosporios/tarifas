// What is painted on the streets of London, by the rules for the whole country (TSRGD 2016): the numbers are those of its diagrams. For tools/chunk-worker.mjs, which leaves its own lines out where a city has these.
// Everything is laid as if one drove on the right; the picture is mirrored later (src/side.js). So the kerb of whoever drives is at the right here, and words run from right to left.
import * as G from '../geo.mjs';
import { CYCLES, DEEP, DISABLED, LOADING } from './london-bays.mjs';
import { PLATE } from './london-street.mjs';

const YELLOW = 1, POINT = 2, RED = 128; // src/world/streets.js, avenues.js; red is what LOOK.paint adds
const { abs, atan2, hypot, max, min, sign, floor, PI, cos, sin } = Math;

/** Letters of strokes, on a grid of 4 by 6 from the lower left. A stroke is a row of points; the letters of a road have no curves to speak of. */
const FONT = {
  A: '00 26 40|12 32', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '00 06 26 44 42 20 00', E: '46 06 00 40|03 33', F: '46 06 00|03 33', G: '45 36 16 05 01 10 30 41 43 23', H: '00 06|40 46|03 43', I: '20 26', K: '00 06|46 03 40',
  L: '06 00 40', M: '00 06 23 46 40', '/': '00 46', N: '00 06 40 46', O: '10 01 05 16 36 45 41 30 10', P: '00 06 36 45 44 33 03', R: '00 06 36 45 44 33 03|23 40', S: '45 36 16 05 04 13 33 42 41 30 10 01', T: '06 46|26 20', U: '06 01 10 30 41 46', W: '06 10 24 30 46', X: '00 46|06 40', Y: '06 23 46|23 20',
  0: '10 01 05 16 36 45 41 30 10', 2: '05 16 36 45 44 00 40', 3: '05 16 36 45 44 33 13|33 42 41 30 10 01',
};
const STROKES = Object.fromEntries(Object.entries(FONT).map(([k, s]) => [k, s.split('|').flatMap((row) => row.split(' ').map((p) => [p[0] / 4, p[1] / 6]).flatMap((p, i, all) => (i ? [[...all[i - 1], ...p]] : [])))]));

/** Streets of Transport for London have red lines instead of yellow ones, and some small ones have no line down their middle. For who makes the map: what the worker has to know about a street. */
export function told(e, nodes) {
  const arms = (n) => n.e.filter((o) => o.cls < 6), dir = (o, id) => { const p = o.a === id ? o.pts : o.pts.slice().reverse(), q = p.find((v) => hypot(v[0] - p[0][0], v[1] - p[0][1]) > 6) || p.at(-1), l = hypot(q[0] - p[0][0], q[1] - p[0][1]) || 1; return [(q[0] - p[0][0]) / l, (q[1] - p[0][1]) / l]; };
  /** Who comes to this end gives way: a smaller street, or the one that ends at a street that goes on. */
  const gives = (id) => {
    const n = nodes[id], A = arms(n);
    if (n.deg < 3 || n.sig || A.length < 3 || e.a === e.b) return 0;
    const top = min(...A.filter((o) => o !== e).map((o) => o.cls));
    if (e.cls > top) return 1;
    if (e.cls < top) return 0;
    const [u, v] = dir(e, id), on = (o, [a, b]) => { const [p, q] = dir(o, id); return a * p + b * q < -0.8; };
    if (A.some((o) => o !== e && o.cls === e.cls && on(o, [u, v]))) { const first = A.filter((o) => o.cls === e.cls).sort((p, q) => q.hw - p.hw || p.i - q.i)[0]; return first === e || on(first, [u, v]) ? 0 : 1; }
    return A.some((o) => A.some((q) => q !== e && o !== e && q !== o && on(q, dir(o, id)))) ? 1 : 0;
  };
  return { mk: { red: e.tags?.operator === 'Transport for London' && e.cls <= 2 ? 1 : 0, bare: e.tags?.lane_markings === 'no' ? 1 : 0, ga: gives(e.a), gb: gives(e.b), priv: e.priv ? 1 : 0, ...cycled(e.tags || {}, e.one) } };
}
/** Lanes for bicycles at the kerb. Left and right are those of the real street, so left is the kerb to the right of ours (s = 1 in `marks`). 1: none but bicycles, 2: cars may drive on it too, 3: only bicycles painted on the road. */
function cycled(t, one) {
  const at = (side) => { const v = t[`cycleway:${side}`] || t['cycleway:both'] || (!one || side === 'left' ? t.cycleway : ''), how = t[`cycleway:${side}:lane`] || t['cycleway:both:lane'] || t['cycleway:lane']; return v === 'lane' || v === 'track' ? (how === 'advisory' ? 2 : how === 'pictogram' ? 3 : 1) : v === 'shared_lane' ? 3 : 0; }, turned = one && t.oneway === '-1', l = at('left'), r = at('right');
  return l || r ? { cy: turned ? [r, l] : [l, r] } : null;
}

/** The point of a street nearest to a place: [how far to the right of its middle, how far along it]. */
function on(e, x, z) {
  let best = 1e9, off = 0, at = 0;
  for (let k = 1, s = 0; k < e.pts.length; k++) {
    const [ax, az] = e.pts[k - 1], dx = e.pts[k][0] - ax, dz = e.pts[k][1] - az, l = hypot(dx, dz) || 1e-6, t = min(1, max(0, ((x - ax) * dx + (z - az) * dz) / (l * l))), d = hypot(ax + dx * t - x, az + dz * t - z);
    if (d < best) (best = d), (off = d * sign((z - az) * dx - (x - ax) * dz)), (at = s + t * l);
    s += l;
  }
  return [off, at];
}

export function marks({ c, streets, line, along, stones, upOn, mine }) {
  const place = (e, d, o) => { const [x, z, u, v] = along(e.pts, d); return [x - v * o, z + u * o]; };
  const dash = (e, o, d0, d1, w, type, o1 = o) => line(...place(e, d0, o), ...place(e, d1, o1), w, type, upOn(e));
  const run = (e, o, from, to, on, gap, w, type) => { for (let d = from; d < to - 0.3; d += on + gap) dash(e, o, d, min(d + on, to), w, type); };
  /** Something square to a street, from o0 to o1. */
  const across = (e, d, o0, o1, w, type, on = 0, gap = 0) => { for (let o = o0; o < o1 - 0.05; o += on + gap || 1e9) line(...place(e, d, o), ...place(e, d, on ? min(o + on, o1) : o1), w, type, upOn(e)); };
  /** A word: x, z the middle of its foot, u, v the way its letters look up. h: how high it is, w: how wide a letter. */
  const word = (s, x, z, [u, v], h, w, thick, type, up) => {
    const gap = w * 0.42, R = [v, -u], wide = s.length * w + (s.length - 1) * gap;
    [...s].forEach((ch, k) => {
      const left = -wide / 2 + k * (w + gap);
      for (const [a, b, p, q] of STROKES[ch] || []) {
        const l = hypot((p - a) * w, (q - b) * h) || 1, more = thick / 2 / l, da = (p - a) * more, db = (q - b) * more, at = (m, n) => [x + R[0] * (left + m * w) + u * n * h, z + R[1] * (left + m * w) + v * n * h];
        line(...at(a - da, b - db), ...at(p + da, q + db), thick, type, up);
      }
    });
  };
  /** A bicycle from its side, as tall as wide for whoever comes along: its wheels, its frame, its handlebars and its saddle. */
  const bicycle = (x, z, [u, v], up) => {
    const R = [v, -u], H = 2.2, at = (a, b) => [x + R[0] * a + u * b * H, z + R[1] * a + v * b * H], bar = (a, b, p, q, w = 0.07) => line(...at(a, b), ...at(p, q), w, 0, up);
    for (const o of [-0.46, 0.46]) for (let k = 0; k < 10; k++) { const p = (q) => [o + cos((q / 10) * 2 * PI) * 0.3, -0.17 + sin((q / 10) * 2 * PI) * 0.2]; bar(...p(k - 0.08), ...p(k + 1.08)); }
    for (const b of [[-0.46, -0.17, -0.2, 0.15], [-0.2, 0.15, 0.3, 0.15], [0.3, 0.15, -0.02, -0.17], [-0.02, -0.17, -0.46, -0.17], [-0.02, -0.17, -0.23, 0.24], [0.46, -0.17, 0.26, 0.3], [0.26, 0.3, 0.44, 0.3], [-0.34, 0.25, -0.12, 0.25]]) bar(...b);
  };
  const clearOf = [], keepOff = (x, z) => clearOf.some(([px, pz, r]) => hypot(x - px, z - pz) < r), out = [];

  // ---- where people cross. A zebra has stripes, a line to wait behind, zigzags on either side and a beacon at each end; one with lights has only two rows of studs (1055.1), and no stripes at all
  for (const q of c.crossings) {
    const { x, z, dx, dz, hw, lit } = q, e = streets.find((e) => { const [o, d] = on(e, x, z); return e.cls < 6 && abs(o) < 0.6 && d > 0.5 && d < e.len - 0.5; }) || streets.find((e) => e.cls < 6 && abs(on(e, x, z)[0]) < 0.6);
    const at = (s, o) => [x + dx * s - dz * o, z + dz * s + dx * o], half = lit ? 1.6 : 1.5;
    if (!lit) {
      const n = max(3, floor((hw * 2 - 0.5) / 0.65) | 1), wide = (hw * 2 - 0.5) / n;
      for (let k = 0; k < n; k += 2) { const o = -hw + 0.25 + (k + 0.5) * wide; line(...at(-half, o), ...at(half, o), wide, 0); }
      for (const s of [1, -1]) if (!(e?.one && s < 0)) for (let o = e?.one ? -hw + 0.3 : 0.1; o < hw - 0.5; o += 0.8) line(...at(-s * (half + 1.1), o * s), ...at(-s * (half + 1.1), (o + 0.5) * s), 0.2, 0); // 1001.3
    }
    for (const s of [1, -1]) for (let o = -hw + 0.3; o < hw - 0.2; o += 0.55) line(...at(s * (half + 0.18) - 0.055, o), ...at(s * (half + 0.18) + 0.055, o), 0.11, 0);
    for (const s of [1, -1]) if (!lit && mine(...at(0, s * (hw + 0.45)))) out.push([...at(0, s * (hw + 0.45)), 0, 0]);
    clearOf.push([x, z, hw + 1.6]);
    if (!e) continue;
    const [, mid] = on(e, x, z), room = { [-1]: mid - e.ta * 0.8 - half, 1: e.len - e.tb * 0.8 - mid - half };
    q.zig = [];
    for (const s of [-1, 1]) {
      const n = min(8, floor((room[s] - 2.4) / 2.15));
      if (n < 2) continue;
      const from = mid + s * (half + 1.9);
      for (const o of e.one ? [-hw + 0.45, hw - 0.45] : [-hw + 0.45, 0, hw - 0.45]) for (let k = 0; k < n; k++) dash(e, o + (k % 2 ? 0.16 : -0.16), from + s * k * 2.15, from + s * (k * 2.15 + 2), 0.11, 0, o + (k % 2 ? -0.16 : 0.16)); // 1001.4
      (e.zigs ??= []).push([min(from, from + s * n * 2.15) - 0.6, max(from, from + s * n * 2.15) + 0.6]);
    }
  }
  const zigged = (e, d) => e.zigs?.some(([a, b]) => d > a && d < b);

  for (const e of streets) {
    if (e.cls >= 6) continue;
    const wide = e.hw * 2, walked = !e.high && e.len > c.zebra, atA = e.sa && walked, atB = e.sb && walked, m = e.mk || {};
    // the crossings at lights: studs, and what tells whoever is new here where to look
    for (const [there, node, dir] of [[atA, e.ta, 1], [atB, e.len - e.tb, -1]]) if (there) for (const o of [0.15, 3.05]) for (let q = -e.hw + 0.35; q < e.hw - 0.2; q += 0.55) dash(e, q, node + dir * o - 0.055, node + dir * o + 0.055, 0.11, 0);
    for (const [there, node, dir] of [[atA, e.ta, 1], [atB, e.len - e.tb, -1]]) if (there && e.cls <= 3) for (const s of [1, -1]) {
      // s: at the kerb to the right of the street as drawn. The cars that pass right before one's feet there come from behind for s = 1
      const [x, z] = place(e, node + dir * 1.6, s * (e.hw - 0.95)), [, , u, v] = along(e.pts, node + dir * 1.6), look = [v * s, -u * s], word_ = e.one && s < 0 ? 'LEFT' : 'RIGHT', w = word_ === 'LEFT' ? 1 : -1; // looking into the street
      word('LOOK', x + look[0] * 0.3, z + look[1] * 0.3, look, 0.36, 0.2, 0.06, 0, upOn(e)), word(word_, x - look[0] * 0.2, z - look[1] * 0.2, look, 0.36, 0.2, 0.06, 0, upOn(e));
      const R = [look[1], -look[0]], p = [x - look[0] * 0.42, z - look[1] * 0.42], a = (t, o = 0) => [p[0] - R[0] * w * t + look[0] * o, p[1] - R[1] * w * t + look[1] * o];
      line(...a(-0.55), ...a(0.35), 0.06, 0, upOn(e)), line(...a(0.3), ...a(0.62), 0.24, POINT, upOn(e));
    }
    const from = e.ta * 0.85 + (atA ? 4.9 : 0), to = e.len - e.tb * 0.85 - (atB ? 4.9 : 0), rows = [];
    // ---- the bays where cars are left (1028.4): a broken line along them and one across each end. Who may stand there is written beside them, for those who look at them from the road
    if (!e.high) for (const r of e.bays || []) {
      const { s, a, b, kind } = r, o = s * (e.hw - DEEP), kerb = s * (e.hw - 0.12), says = { [DISABLED]: 'DISABLED', [LOADING]: 'LOADING ONLY', [CYCLES]: 'SOLO M/CYCLES ONLY' }[kind];
      rows.push(r), run(e, o, a, b, 1.2, 0.6, 0.075, 0);
      for (const d of [a, b]) across(e, d, min(o, kerb), max(o, kerb), 0.075, 0);
      if (says) { const [x, z, u, v] = along(e.pts, (a + b) / 2), q = o - s * 0.55, up = [-v * s, u * s], w = says.length > 12 ? 0.2 : 0.27; word(says, x - v * q, z + u * q, up, 0.38, w, 0.055, 0, upOn(e)); }
      const [x, z, ang] = (([x, z, u, v]) => [x - v * s * (e.hw + 0.42), z + u * s * (e.hw + 0.42), atan2(v, u) + (s > 0 ? 0 : PI)])(along(e.pts, (a + b) / 2 + 0.6));
      if (mine(x, z)) out.push([x, z, ang, PLATE + kind]);
    }
    if (e.high && e.cls > 3) continue;
    const parkR = rows.some((r) => r.s > 0) ? 2.05 : 0, parkL = rows.some((r) => r.s < 0) ? 2.05 : 0;
    const paint = (o, a, b, on, gap, w, type = 0) => { for (let d = a; d < b - 0.4; d += on + gap) if (!zigged(e, d) && !zigged(e, min(b, d + on)) && !keepOff(...place(e, min(b, d + on / 2), o))) dash(e, o, d, min(b, d + on), w, type); };
    /** The line between those who come and those who go: short dashes (1008), and long ones where it warns, before a junction (1004). */
    const middle = (o) => { const warn = 20; for (let d = from; d < to - 1; d += 6) { const near = d - from < warn || to - d < warn; paint(o, d, min(d + (near ? 4 : 2), to), 9, 9, 0.1); } };
    if (to - from > 5 && e.cls <= 3 && !m.bare) {
      const free = wide - parkR - parkL, shift = (parkL - parkR) / 2, bus = (s) => e.bus & (s > 0 ? 1 : 2) && !(e.one && e.lanes === 1);
      if (e.one) {
        const n = max(1, e.lanes || floor(free / 3.1)), lw = min(free / n, 3.6);
        for (let k = 1; k < n; k++) if (!((e.bus & 1 && k === n - 1) || (e.bus & 2 && k === 1))) paint(shift + (k - n / 2) * lw, from, to - 14, 1, 5, 0.1), paint(shift + (k - n / 2) * lw, max(from, to - 14), to, 4, 2, 0.1); // 1005
      } else if (free >= 5.4) {
        middle(shift);
        for (const s of [1, -1]) { const b = bus(s) ? 1 : 0, n = max(1, (e.lanes >> 1) || 0) - b, side = free / 2 - 3.3 * b; for (let k = 1; k < n && side / n > 2.5; k++) paint(shift + (s * side * k) / n, from, to, 1, 5, 0.1); }
      }
      for (const s of [1, -1]) {
        if (!bus(s)) continue;
        const n = max(2, e.lanes || floor(free / 3.1)), side = e.one ? (n / 2 - 1) * min(free / n, 3.6) : e.hw - 3.3, mid = (side + e.hw) / 2;
        if (!e.one && side < 1.5) continue;
        paint(s * side, from + 2, to - 2, 6, 0, 0.25); // 1049
        for (let d = from + 12; d < to - 10; d += 70) { const [x, z, u, v] = along(e.pts, d), px = x - v * s * mid, pz = z + u * s * mid, w = e.one ? 1 : s; word('LANE', px + u * w * 2.3, pz + v * w * 2.3, [u * w, v * w], 1.6, 0.42, 0.13, 0, upOn(e)), word('BUS', px, pz, [u * w, v * w], 1.6, 0.42, 0.13, 0, upOn(e)); }
      }
    }
    // ---- lanes for bicycles: a line that cars stay behind (1049B), or one that they may cross (1004), and bicycles in them (1057)
    if (m.cy && to - from > 14) for (const [k, s] of [[0, 1], [1, -1]]) {
      const kind = m.cy[k], w = e.one ? 1 : s, lanes = e.one ? wide - parkR - parkL : e.hw - (s > 0 ? parkR : parkL), fits = kind < 3 && !(e.bus & (s > 0 ? 1 : 2)) && lanes > (e.one ? 4.1 : 3.9), edge = e.hw - (s > 0 ? parkR : parkL), mid = s * (fits ? edge - 0.78 : max(0.6, edge - 1.5));
      if (!kind || e.bus & (s > 0 ? 1 : 2)) continue;
      if (fits) paint(s * (edge - 1.5), from, to, kind === 1 ? 6 : 4, kind === 1 ? 0 : 2, 0.12);
      for (let d = from + 7; d < to - 5; d += fits ? 45 : 60) { const [x, z, u, v] = along(e.pts, d); if (!zigged(e, d) && !keepOff(...place(e, d, mid))) bicycle(x - v * mid, z + u * mid, [u * w, v * w], upOn(e)); }
    }
    // ---- who gives way: two broken lines (1003), and on some streets the triangle before them (1023)
    for (const [give, node, dir, comes] of [[m.ga, e.ta - 1.15, -1, !e.one], [m.gb, e.len - e.tb + 1.15, 1, true]]) {
      if (!give || e.len < e.ta + e.tb + 2) continue;
      const lo = !comes || e.one ? -e.hw + 0.2 : 0.05, hi = e.hw - 0.2, span = (a, b) => (dir > 0 ? [a, b] : [-b, -a]);
      if (comes) for (const o of [0, 0.5]) across(e, node - dir * o, ...span(lo, hi), 0.2, 0, 0.6, 0.3);
      if (!comes || !e.one) across(e, node, ...span(comes ? -e.hw + 0.2 : lo, comes ? -0.15 : hi), 0.1, 0, 0.6, 0.3); // 1009
      if (!comes) continue;
      if (!e.one && wide > 4.6 && e.cls > 3 || m.bare) dash(e, 0, node - dir * 0.6, node - dir * min(5, e.len * 0.4), 0.1, 0); // the middle, only just there
      if (wide > 5 && e.len > 26 && G.rnd(e.i, 401) < 0.45 && e.cls <= 4) {
        const o = dir * (e.one ? 0 : (e.hw - (dir > 0 ? parkR : parkL)) / 2), a = node - dir * 2.6, b = a - dir * 3.4, tri = [[a, o - 0.6], [a, o + 0.6], [b, o]];
        tri.forEach(([d, q], k) => { const [d1, q1] = tri[(k + 1) % 3]; dash(e, q, d, d1, k ? 0.15 : 0.3, 0, q1); });
      }
    }
    // ---- twenty, in a ring (1065), and slow
    if (!e.high && e.cls <= 4 && e.len > 60 && G.rnd(e.i, 402) < (e.cls <= 3 ? 0.4 : 0.22)) for (const s of e.one ? [1] : [1, -1]) {
      const d = s > 0 ? min(26, e.len * 0.4) : e.len - min(26, e.len * 0.4), o = e.one ? (parkL - parkR) / 2 : (s * (e.hw - (s > 0 ? parkR : parkL))) / 2;
      if (zigged(e, d) || (e.one && e.lanes > 1) || (e.lanes > 2)) continue;
      const [x, z, u, v] = along(e.pts, d), px = x - v * o, pz = z + u * o, ring = (k) => { const a = (k / 14) * 2 * PI, l = cos(a) * 0.85, f = sin(a) * 2; return [px - v * l + u * f, pz + u * l + v * f]; };
      for (let k = 0; k < 14; k++) line(...ring(k - 0.06), ...ring(k + 1.06), 0.13, 0, upOn(e));
      word('20', px - u * s * 1, pz - v * s * 1, [u * s, v * s], 2, 0.4, 0.14, 0, upOn(e));
    }
  }

  // ---- the ways for bicycles alone, a kerb higher than the road: bicycles, and a broken line between those who come and those who go
  const kerb = () => 0.13;
  for (const p of c.peds) if (p.kind === 'cycleway' && !p.area) {
    const cum = [0]; for (let k = 1; k < p.pts.length; k++) cum.push(cum[k - 1] + hypot(p.pts[k][0] - p.pts[k - 1][0], p.pts[k][1] - p.pts[k - 1][1]));
    const len = cum.at(-1), lone = (x, z) => !streets.some((e) => e.cls < 6 && abs(on(e, x, z)[0]) < e.hw + 0.3);
    if (len < 12) continue;
    if (!p.one) for (let d = 2; d < len - 3; d += 6) { const [x, z] = along(p.pts, d), [u, v] = along(p.pts, d + 2); if (lone(x, z) && lone(u, v)) line(x, z, u, v, 0.08, 0, kerb); }
    for (let d = 8; d < len - 3; d += 55) for (const s of p.one ? [1] : [1, -1]) { const [x, z, u, v] = along(p.pts, d), o = p.one ? 0 : 0.6 * s; if (lone(x - v * o, z + u * o)) bicycle(x - v * o, z + u * o, [u * s, v * s], kerb); }
  }

  // ---- yellow boxes with a net of lines, which nobody may stop in (1043): at the larger junctions with lights
  for (const n of c.nodes) {
    const A = n.arms.filter((a) => a.cls <= 4);
    if (!n.sig || A.length < 3 || A.filter((a) => a.cls <= 3).length < 2 || G.rnd(n.id, 403) > 0.55) continue;
    const main = A.slice().sort((a, b) => a.cls - b.cls || b.hw - a.hw)[0], side = A.filter((a) => abs(sin(a.ang - main.ang)) > 0.7);
    if (!side.length) continue;
    const L = max(...side.map((a) => a.hw)) + 0.4, W = main.hw - 0.35, u = [cos(main.ang), sin(main.ang)], at = (a, b) => [n.x + u[0] * a - u[1] * b, n.z + u[1] * a + u[0] * b];
    if (L > 12 || W > 12 || L * W < 14) continue;
    for (const [a, b] of [[[-L, -W], [L, -W]], [[L, -W], [L, W]], [[L, W], [-L, W]], [[-L, W], [-L, -W]]]) line(...at(...a), ...at(...b), 0.18, YELLOW);
    for (const s of [1, -1]) for (let k = -L - W + 1.6; k < L + W; k += 1.9) { const a0 = max(-L, k - W), a1 = min(L, k + W); if (a1 - a0 > 0.4) line(...at(a0, s * (k - a0)), ...at(a1, s * (k - a1)), 0.12, YELLOW); }
  }

  // ---- the lines where cars wait
  for (const l of c.stopLines) {
    const [ax, az, bx, bz] = l, w = hypot(bx - ax, bz - az) || 1, u = [(bz - az) / w, (ax - bx) / w], go = (x, z, d) => [x + u[0] * d, z + u[1] * d]; // u: the way one drives
    line(ax, az, bx, bz, 0.3, 0);
    if (!l.box) continue;
    // the box for bicycles (1001.2A): a second line further on, lines along its sides, and a bicycle in it (1057). One lane, one bicycle
    const on = l.box - 0.2, n = max(1, Math.round(w / 3.4));
    line(...go(ax, az, on), ...go(bx, bz, on), 0.2, 0);
    for (const [x, z] of [[ax, az], [bx, bz]]) line(...go(x, z, 0.1), ...go(x, z, on), 0.1, 0);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; bicycle(...go(ax + (bx - ax) * t, az + (bz - az) * t, on / 2), u); }
  }

  // ---- bus stops (1025.1): a broken yellow line round the bay and the two words across it
  const bays = [];
  for (const h of c.halts) {
    let best = null;
    for (const e of streets) if (e.cls < 6) { const [o, d] = on(e, h.x, h.z), far = abs(abs(o) - e.hw); if (far < 5 && (!best || far < best.far) && d > 1 && d < e.len - 1) best = { e, d, s: sign(o), far }; }
    if (!best) continue;
    const { e, d, s } = best, way = e.one ? 1 : s, inn = s * (e.hw - min(2.9, e.hw * 0.55)), a = max(e.ta + 1, d - (way > 0 ? 17 : 6)), b = min(e.len - e.tb - 1, d + (way > 0 ? 6 : 17));
    if (b - a < 9) continue;
    bays.push({ e, s, a, b }), run(e, inn, a, b, 1, 1, 0.15, YELLOW);
    for (const q of [a, b]) across(e, q, min(inn, s * (e.hw - 0.3)), max(inn, s * (e.hw - 0.3)), 0.15, YELLOW, 0.6, 0.5);
    for (const q of b - a > 17 ? [0.12, 0.78] : [0.4]) { const [x, z, u, v] = along(e.pts, way > 0 ? a + (b - a) * q : b - (b - a) * q), o = (inn + s * e.hw) / 2, px = x - v * o, pz = z + u * o, up = [u * way, v * way]; word('STOP', px, pz, up, 0.75, 0.4, 0.11, YELLOW), word('BUS', px + up[0] * 1.05, pz + up[1] * 1.05, up, 0.75, 0.4, 0.11, YELLOW); }
  }

  // ---- along the kerb: two lines, one or none, yellow or red (1017, 1018.1, 1019). They follow it round the corners
  const near = streets.filter((e) => e.cls < 6 && !e.high);
  const rule = ({ x, z }) => {
    let e = null, o = 0, d = 0, gap = 1.6;
    for (const s of near) { const [p, q] = on(s, x, z), far = abs(p) - s.hw; if (far < gap - (e && s.cls >= e.cls ? 0.5 : 0) && far > -3) (gap = max(far, 0.2)), (e = s), (o = p), (d = q); }
    if (!e || e.mk?.priv || e.cls === 5) return 0;
    if (keepOff(x, z) || zigged(e, d)) return 0;
    for (const [there, node] of [[e.sa, e.ta + 1.6], [e.sb, e.len - e.tb - 1.6]]) if (there && abs(d - node) < 1.7) return 0;
    if (e.bays?.some((r) => r.s === sign(o) && d > r.a - 0.2 && d < r.b + 0.2)) return 0;
    if (bays.some((b) => b.e === e && b.s === sign(o) && d > b.a && d < b.b)) return e.mk?.red ? 0 : 0;
    const end = min(d - e.ta, e.len - e.tb - d), dice = G.rnd(e.name || e.i, 404, 1);
    if (e.mk?.red) return RED + 2;
    return e.cls <= 2 || end < 9 ? YELLOW + 2 : e.cls === 3 ? (dice < 0.55 ? YELLOW + 2 : YELLOW) : dice < 0.3 ? YELLOW + 2 : YELLOW;
  };
  let was = null;
  const lay = () => {
    if (!was?.kind) return;
    const { ax, az, bx, bz, nx, nz, kind } = was, two = kind & 2, type = kind & ~2;
    for (const o of two ? [0.25, 0.45] : [0.3]) line(ax + nx * o, az + nz * o, bx + nx * o, bz + nz * o, 0.09, type);
  };
  for (const s of stones) {
    const kind = rule({ x: (s.ax + s.bx) / 2 + s.nx * 0.2, z: (s.az + s.bz) / 2 + s.nz * 0.2 });
    if (was && was.kind === kind && hypot(was.bx - s.ax, was.bz - s.az) < 0.03 && was.nx * s.nx + was.nz * s.nz > 0.9985 && hypot(s.bx - was.ax, s.bz - was.az) < 6) (was.bx = s.bx), (was.bz = s.bz);
    else lay(), (was = { ...s, kind });
  }
  lay();
  return out;
}
