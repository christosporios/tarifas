// Junctions beside an underpass that stay on the ground although a ramp begins there. bridges.mjs lets a ramp begin as far out as it likes, and where that is behind a junction the whole junction sags with it: a metre at Φιλινού
// and Λαγουμιτζή. Where such a street then crosses the tunnel, decks.mjs takes it for a ramp and leaves the roof out, so whoever drove below saw the zebra hang in the air.
import { ease } from './bridges.mjs';

const NEAR = 3, SHALLOW = -3.1, OVER = 60; // metres: from the place that is named to the junction, how far down a street may get and still be one that only sags, and over how many a ramp finds back to its old height

/** Puts the junctions at these places on the ground, and the streets there that only sag. Those that lead on down begin at the ground and are as deep as before OVER metres later. Returns the streets that have changed. */
export function meets(nav, places = []) {
  const on = new Set(places.map(([x, z]) => {
    const n = nav.nodes.findIndex((o) => o && Math.hypot(o.x - x, o.z - z) < NEAR);
    if (n < 0) throw new Error(`no junction any more at ${x}, ${z}: see \`meets\` in tools/cities`);
    return n;
  })), changed = [];
  for (const e of nav.edges) {
    if (!e.up || !(on.has(e.a) || on.has(e.b))) continue;
    const was = e.up, n = was.length - 1;
    if (Math.min(...was) > SHALLOW) e.up = null;
    else for (const [node, end] of [[e.a, 0], [e.b, n]]) if (on.has(node)) { const by = e.up[end]; e.up = e.up.map((v, k) => Math.round((v - by * ease(((Math.abs(k - end) / n) * e.len) / OVER)) * 100) / 100); }
    if (!e.up || e.up.some((v, k) => v !== was[k])) changed.push(e);
  }
  return changed;
}
