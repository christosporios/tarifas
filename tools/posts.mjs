// Where the posts of the traffic lights stand. One by the stop line on the right, on the pavement; avenues have an arm over the road there,
// and wide one-way roads a second post on the left. But the first in the line sees nothing of those: they are too high and too close, behind
// the roof and the mirror. So there is always one that can be seen from there as well, mostly across the junction.
const DEG = 180 / Math.PI;
export const HEAD = 2.95; // metres from the pavement to the middle of the lights
export const EYES = { back: 2.54, up: 1.2, left: 0.37 }; // of the driver, from the front bumper: EYE in src/cab/cabin.js

/** Is something in sight from the driver's seat, looking straight on? Metres from the eyes: ahead, to the right, up. slack: degrees more on every side, for what is only just in sight. */
export function inSight(ahead, right, up, slack = 0) {
  const side = Math.atan2(right, ahead) * DEG, high = Math.atan2(up, Math.hypot(ahead, right)) * DEG;
  if (ahead < 4 || side < -15 - slack || side > 25.5 + slack * 2) return false; // the pillar, and the beads that hang from the mirror
  return high < (side < 17.5 ? 20 : 8.5) + slack; // the roof; on the right the mirror is lower
}

/** stops: from Nav.lights(), with `pts`: the way from where one enters the street to the junction, `lanes`: metres from the middle of the
    street to each lane, and what else is known of the street. Returns the lights: { x, z, a: where they look, cl, ph, arm: metres, or 0,
    bare: on a post that is there already, stop: index, kind, sight: a line that should stay free of trees }. raised: they are on a bridge or
    in an underpass, where the only place for a post is the edge of the road. */
export function posts(stops, { roadDist, inB, H, raised, style }) {
  const out = [], poles = [];
  const turned = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const free = (x, z, r) => {
    if (inB(x, z)) return false;
    for (let k = 0; k < 8; k++) if (inB(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r)) return false;
    return true;
  };
  /** What a place costs: nothing for a good one by the kerb, null where no post can stand. */
  const stand = (x, z) => {
    const d = roadDist(x, z, 2.2);
    if (raised) return d > 0.2 && d < 0.34 ? 0 : null;
    if (d < 0.3 || !free(x, z, 0.3)) return null;
    return (d < 0.42 ? 0.1 : 0) + (d >= 2.2 ? 3 : 0) + (free(x, z, 0.7) ? 0 : 1.2); // close to a wall there may be a door
  };
  /** A post nearby can carry this light too, if it looks another way. */
  const share = (x, z, a, r) => poles.find((p) => Math.hypot(p.x - x, p.z - z) < r && p.heads.every((h) => turned(h, a) > 0.9));
  const put = (k, kind, x, z, a, from, arm = 0) => {
    const s = stops[k], old = share(x, z, a, 0.9);
    if (old) (x = old.x), (z = old.z), old.heads.push(a);
    else poles.push({ x, z, heads: [a] });
    if (old && arm) for (const o of out) if (o.x === x && o.z === z) o.bare = true; // the taller one stands in its place
    out.push({ x, z, a, cl: s.cl, ph: s.ph, arm, bare: !!old && !arm, stop: s.id, kind, sight: [from[0], from[1], x, z] });
  };
  const wear = (x, z, a, w) => { const o = out.findLast((o) => o.a === a && Math.hypot(o.x - x, o.z - z) < 1); if (o) o.wears = w; };
  const frames = stops.map((s) => {
    const cum = [0];
    for (let k = 1; k < s.pts.length; k++) cum.push(cum[k - 1] + Math.hypot(s.pts[k][0] - s.pts[k - 1][0], s.pts[k][1] - s.pts[k - 1][1]));
    /** u metres past the stop line, w to the right of the middle of the street */
    const at = (u, w) => {
      const d = s.s + u;
      let k = 1;
      while (k < cum.length - 1 && cum[k] < d) k++;
      const a = s.pts[k - 1], b = s.pts[k], l = cum[k] - cum[k - 1] || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, t = d - cum[k - 1];
      return [a[0] + dx * t - dz * w, a[1] + dz * t + dx * w, dx, dz];
    };
    const [x, z, dx, dz] = at(0, 0), y = H(x, z), slope = (y - H(x - dx * 4.6, z - dz * 4.6)) / 4.6;
    /** The lanes from which the first in the line sees a light there. */
    const sees = (px, pz) => {
      const rx = px - x, rz = pz - z, ahead = rx * dx + rz * dz + EYES.back, w = -rx * dz + rz * dx, up = H(px, pz) + HEAD + 0.55 - y - EYES.up - slope * ahead;
      const from = s.lanes.filter((l) => inSight(ahead, w - l + EYES.left, up)), d = Math.hypot(rx, rz);
      for (let k = 2; from.length && k < d - 0.5; k += 1.5) if (inB(x + (rx * k) / d, z + (rz * k) / d)) return [];
      return from;
    };
    return { at, sees, x, z, dx, dz, to: cum.at(-1) - s.s };
  });

  // by the stop line. style: a city without arms over the road, where there is one light on either side of whoever waits, the second on the island if there is one (`lights` in tools/cities/london.mjs)
  stops.forEach((s, k) => {
    const f = frames[k], best = s.cross ? 3.2 : s.zebra ? 2 : 1.2, wide = s.lanes.length > 2;
    const find = (side, most) => {
      let hit = null;
      for (let u = Math.min(best + 5, f.to); u > -9; u -= 0.8)
        for (let o = raised ? 0.27 : 0.35; o < most; o += 0.3) {
          const cost = Math.abs(u - best) * (u < 0 ? 0.6 : 0.45) + o;
          if (hit && cost >= hit.cost) break;
          const [x, z, dx, dz] = f.at(u, side * (s.hw + o)), c = stand(x, z);
          if (c !== null && (!hit || cost + c < hit.cost)) hit = { cost: cost + c, x, z, o, a: Math.atan2(-dz, -dx) };
        }
      return hit;
    };
    const from = f.at(-24, s.lanes.at(-1)), r = find(1, 4.6), l = (wide || style) && s.one ? find(-1, 2.2) : r ? null : find(-1, 4.6), men = s.zebra || s.cross, plate = style && s.cls <= 2 ? 1 : 0; // what a light wears: a white-edged plate 1, red and green men towards the other side 2, or to the right 4, and nothing for cars 8
    if (r) put(k, 'near', r.x, r.z, r.a, from, !style && wide && s.cls <= 2 ? Math.round(Math.min(5.5, Math.max(3, r.o + s.hw * 0.55)) * 4) / 4 : 0);
    if (l) put(k, 'left', l.x, l.z, l.a, from);
    if (!style) return;
    if (r) wear(r.x, r.z, r.a, plate + (men ? 2 : 0));
    if (l) wear(l.x, l.z, l.a, plate + (men ? 4 : 0));
    if (s.isle && !s.one) { const [x, z, dx, dz] = f.at(...s.isle); put(k, 'isle', x, z, Math.atan2(-dz, -dx), from), wear(x, z, Math.atan2(-dz, -dx), plate + (men ? 6 : 0)); }
    else if (!l && men && !raised) { const o = find(-1, 2.6); if (o && !poles.some((p) => Math.hypot(p.x - o.x, p.z - o.z) < 0.9)) put(k, 'men', o.x, o.z, o.a, from), wear(o.x, o.z, o.a, 12); } // only for those on foot
  });

  // where the first in the line can see it
  stops.forEach((s, k) => {
    const f = frames[k];
    let lanes = s.lanes; // from which nobody sees one yet
    const seen = (x, z) => (lanes = lanes.filter(((from) => (l) => !from.includes(l))(f.sees(x, z))));
    for (const o of out) if (o.cl === s.cl && o.ph === s.ph && o.kind !== 'men' && turned(o.a, Math.atan2(f.z - o.z, f.x - o.x)) < 0.6) seen(o.x, o.z);
    if (!lanes.length) return;
    const far = EYES.back + f.to + (s.cross ? 2.5 : s.m + 0.9), kerb = s.hw + 0.6, spots = [];
    /** What it costs to be anywhere but at the far kerb, on the right. */
    const away = (d, w) => Math.abs(d - far) * (d < far ? 0.2 : 0.16) + (w > 0 ? Math.abs(w - kerb) * 0.25 : 1.2 + Math.abs(w + kerb) * 0.25);
    for (let d = 7; d < 48; d++) for (let w = -14; w <= 14; w += 0.5) spots.push([d, w, away(d, w)]);
    spots.sort((a, b) => a[2] - b[2]);
    const mid = f.at(0, 0), world = (d, w) => [mid[0] + f.dx * (d - EYES.back) - f.dz * w, mid[1] + f.dz * (d - EYES.back) + f.dx * w];
    const facing = (x, z) => Math.atan2(f.z - z, f.x - x);
    /** Would somebody who waits for another light take this one for theirs? */
    const misleads = (x, z) => stops.some((o, i) => {
      if (o.cl !== s.cl || o.ph === s.ph) return false;
      const g = frames[i], rx = x - g.x, rz = z - g.z, ahead = rx * g.dx + rz * g.dz + EYES.back;
      return ahead > 5 && ahead < g.to + o.m + 10 && Math.abs(rz * g.dx - rx * g.dz) < ahead * 0.45 && turned(facing(x, z), Math.atan2(-rz, -rx)) < 0.62;
    });
    // one for everybody, or on a wide road one for each half
    for (let tries = 0; tries < 2 && lanes.length; tries++) {
      let hit = null;
      const offer = (x, z, cost, c) => {
        if (c === null || (hit && cost + c >= hit.cost)) return;
        const from = f.sees(x, z), n = lanes.filter((l) => from.includes(l)).length / lanes.length;
        if (n) (cost += c + (1 - n) * 3 + (misleads(x, z) ? 4 : 0)), (!hit || cost < hit.cost) && (hit = { x, z, cost });
      };
      for (const p of poles) {
        const rx = p.x - f.x, rz = p.z - f.z, d = rx * f.dx + rz * f.dz + EYES.back, a = facing(p.x, p.z);
        if (d > 7 && d < 48 && p.heads.every((h) => turned(h, a) > 0.9)) offer(p.x, p.z, away(d, -rx * f.dz + rz * f.dx) - 2, 0);
      }
      for (const [d, w, cost] of spots) {
        if (hit && cost >= hit.cost) break;
        const [x, z] = world(d, w);
        if (poles.some((p) => Math.hypot(p.x - x, p.z - z) < 0.9)) continue; // no two posts side by side
        offer(x, z, cost, stand(x, z));
      }
      if (!hit) break;
      put(k, 'far', hit.x, hit.z, facing(hit.x, hit.z), f.at(-EYES.back, lanes[lanes.length >> 1]));
      seen(hit.x, hit.z);
    }
  });
  return out;
}
