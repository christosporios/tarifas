// The trees of London: every one of them stands where the city's own list has it, with its kind and height (tools/london-data.py), and these are the kinds that the other cities do not have. They take the place of the bitter
// orange, the mulberry, the palm and the plane in treeKinds() of src/world/props.js, which gives this its tools. The trunks are as wide as they are for a tree of the height below; a taller one is the same one, larger.
export const TALL = { 0: 11, 1: 6.4, 2: 8.5, 3: 9.2, 4: 10.5, 5: 18, 7: 7, 8: 7.4 }; // metres, as they are modelled
const TWIG = [0.1, 0.082, 0.062], RED = [0.115, 0.062, 0.05], DARK = [0.5, 0.57, 0.52], FRESH = [0.95, 1, 0.8];

/** A tree without its leaves, grown from the trunk outwards, so that every twig hangs on a branch. high, wide: of its head, whose middle is at `mid`; fork: where the trunk parts. arms: thick ones, each with a bend. boughs, twigs, hair: how many
    of each. From afar the hair is gone, and every other twig is there, thicker. hang: how far the twigs point down. Returns { leaf, near, far ..., wood }, as treeKinds() wants it. */
function bareTree({ Both, rng, limb }, { seed, top, fork, mid, high, wide, girth, arms, forks = 2, boughs, twigs, hair, colour, bark = TWIG, hang = 0, upright = 0.6 }) {
  const r = rng(seed), out = new Both(), wood = [], held = [], G = 2.39996;
  const put = (a, b) => held.push([a, b]), mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const spot = (i, n, reach) => { const u = -0.55 + (1.5 * (i + 0.5)) / n, s = Math.sqrt(Math.max(0, 1 - u * u)), a = i * G + seed; return [Math.cos(a) * s * wide * reach, mid + u * high * reach, Math.sin(a) * s * wide * reach]; };
  const trunk = [(r() - 0.5) * 0.3, fork, (r() - 0.5) * 0.3], crest = [trunk[0] * 2, top, -trunk[2]];
  wood.push(limb(0, 0, 0, ...trunk, girth, girth * 0.78, colour));
  for (let i = 0; i < arms; i++) {
    const a = i * G + 1, lead = i === 0, end = lead ? crest : [Math.cos(a) * wide * (0.5 + 0.12 * r()), mid + high * (0.1 + 0.34 * r()), Math.sin(a) * wide * (0.5 + 0.12 * r())], from = lead ? trunk : [trunk[0], fork - 0.1 + (i / arms) * (mid - fork) * 0.55, trunk[2]];
    const knee = mix(from, end, 0.45).map((v, k) => v + (k === 1 ? (lead ? 0 : (end[1] - from[1]) * (upright - 0.5)) : (r() - 0.5) * wide * 0.12)), w = girth * (lead ? 0.66 : 0.44);
    wood.push(limb(...from, ...knee, w, w * 0.62, colour), limb(...knee, ...end, w * 0.62, w * 0.12, colour)), put(from, knee), put(knee, end);
    // each parts again into two or three: with the arms alone it looked like a broom
    const turn = Math.atan2(end[2] - knee[2], end[0] - knee[0]);
    for (let q = 0; q < forks; q++) {
      const t = 0.1 + 0.62 * (q / forks), at = mix(knee, end, t), side = turn + (q % 2 ? 1 : -1) * (0.55 + 0.5 * r()) + (lead ? q * 2.1 : 0), reach = wide * (0.34 + 0.16 * r()), tip = [at[0] + Math.cos(side) * reach, at[1] + high * (0.16 + 0.26 * r()), at[2] + Math.sin(side) * reach], k = w * (0.46 - 0.2 * t);
      wood.push(limb(...at, ...tip, k, k * 0.2, colour)), put(at, tip);
    }
  }
  /** Where a branch that ends at p leaves those that are there: below it and near. */
  const root = (p, list) => {
    let best = null, least = 1e9;
    for (const [a, b] of list) for (const t of [0.25, 0.45, 0.65, 0.85]) { const q = mix(a, b, t), d = far(q, p) + Math.max(0, q[1] - p[1] + 0.75 * Math.hypot(q[0] - p[0], q[2] - p[2])) * 1.6; if (d < least) (least = d), (best = q); }
    return best;
  };
  const sliver = (a, b, half, distant, ink) => {
    const way = b.map((v, k) => v - a[k]), l = Math.hypot(...way) || 1, c = [r() - 0.5, r() - 0.5, r() - 0.5], x = [way[1] * c[2] - way[2] * c[1], way[2] * c[0] - way[0] * c[2], way[0] * c[1] - way[1] * c[0]], m = Math.hypot(...x) || 1;
    const o = [b[0], (b[1] - mid) * (wide / high) + wide * 0.35, b[2]], ol = Math.hypot(...o) || 1, n = o.map((v) => v / ol), k = out.size, g = 0.75 + 0.5 * r(), col = ink.map((v) => v * g), at = (t, e) => a.map((v, q) => v + way[q] * t + (x[q] / m) * e);
    for (const [t, e] of [[0, 1], [0, -1], [1, 0]]) out.corner(at(t, e * half), n, [0.02, 0.98], col, distant ? at(t, e * distant) : a.slice(), n);
    out.faces([k, k + 1, k + 2], distant > 0);
    return l;
  };
  const big = held.slice(), middling = [], fine = [], S = wide / 5.6;
  for (let i = 0; i < boughs; i++) { const p = spot(i, boughs, 0.7 + 0.16 * r()), a = root(p, big); sliver(a, p, 0.06 * S, 0.1 * S, bark), middling.push([a, p]); }
  for (let i = 0; i < twigs; i++) { const p = spot(i + 0.37, twigs, 0.74 + 0.26 * Math.sqrt(r())), a = root(p, middling); (p[1] -= hang * far(a, p)), sliver(a, p, 0.026 * S, i % 3 === 2 ? 0 : 0.075 * S, bark), fine.push([a, p]); }
  for (let i = 0; i < hair; i++) {
    const [a, b] = fine[i % fine.length], t = 0.3 + 0.65 * r(), q = mix(a, b, t), l = wide * (0.09 + 0.11 * r()), d = b.map((v, k) => (v - a[k]) / (far(a, b) || 1) + (r() - 0.5) * 1.5 + (k === 1 ? 0.25 - hang : 0)), m = Math.hypot(...d) || 1;
    sliver(q, q.map((v, k) => v + (d[k] / m) * l), 0.013 * S, 0, bark);
  }
  return { leaf: 1, ...out.finish(), wood };
}

const evergreen = ({ crown, limb }) => ({
    // holm oak, holly, yew, magnolia: a dense dark head on a trunk
    8: { leaf: 1, ...crown([[0, 4.6, 0, 1.9, 1.1], [1.0, 3.9, 0.5, 1.4, 1.0], [-1.0, 4.1, -0.5, 1.45, 1.0], [-0.1, 3.8, 1.1, 1.25, 1.0], [0.1, 6.1, -0.1, 1.3, 1.0]], [520, 70], [0.34, 0.78], 29, { pick: 0.5, pull: 0.8, hues: [[100, DARK]] }), wood: [limb(0, 0, 0, 0.05, 2.5, 0.03, 0.16, 0.12, 0x4f463b), limb(0.05, 2.4, 0.03, 0.8, 4, 0.4, 0.08, 0.03, 0x4f463b), limb(0.05, 2.4, 0.03, -0.8, 4.1, -0.4, 0.08, 0.03, 0x4f463b)] },
    7: { leaf: 1, ...crown([[0, 3.1, 0, 2.2, 1.25], [1.2, 2.0, 0.5, 1.6, 1.1], [-1.1, 2.1, -0.6, 1.6, 1.1], [0.1, 5.2, -0.1, 1.5, 1.15], [-0.2, 1.5, 1.1, 1.4, 0.95]], [620, 80], [0.32, 0.8], 19, { pick: 0.7, pull: 0.8, hues: [[100, DARK]] }), wood: [limb(0, 0, 0, 0, 1.4, 0, 0.16, 0.12, 0x4a4036)] },
});

export function kinds(tools, bare) {
  const { crown, limb } = tools;
  /** bare: its twigs. Otherwise its leaves. */
  const head = (blobs, seed, twigs, leaves, more = {}) => crown(blobs, bare ? [0, 0] : leaves[0], bare ? [0, 0] : leaves[1], seed, bare ? { twigs: { rare: 7, bark: TWIG, ...twigs } } : { pick: 0.5, pull: 1, ...more });
  const GREY = 0x5d564b, CHERRY = 0x4b332b, WHITE = 0xc9c6bb, PLANE = 0x8b8570;
  // lime, maple, ash, oak: taller than wide, the lower boughs hanging down again
  const broad = [[0, 6.3, 0, 2.5, 1.05], [1.5, 5.1, 0.6, 1.9, 0.9], [-1.4, 5.3, -0.8, 1.9, 0.9], [0.2, 8.6, 0.1, 2.0, 1.2], [-0.3, 5.0, 1.5, 1.6, 0.9]];
  // cherry, pear, apple, hawthorn: a vase, its boughs going up from one height
  const vase = [[0, 4.3, 0, 1.6, 0.9], [1.15, 4.3, 0.5, 1.35, 1.0], [-1.1, 4.4, 0.4, 1.35, 1.0], [0.1, 4.5, -1.15, 1.3, 1.0], [0, 5.3, 0.1, 1.05, 1]];
  // birch: a slim white stem right to the top, and twigs as fine as hair
  const slim = [[0, 8.4, 0, 1.15, 1.8], [0.5, 6.3, 0.3, 1.35, 1.3], [-0.5, 5.6, -0.35, 1.35, 1.3], [0.1, 4.0, 0.3, 1.2, 1.0]];
  // London plane: huge and open, with few thick boughs that fork high above the street
  const plane = [[0, 12.4, 0, 3.7, 0.95], [3.1, 10.8, 1.0, 3.0, 0.95], [-2.9, 11.2, 1.3, 3.0, 0.95], [0.5, 10.6, -3.1, 2.9, 0.95], [-0.4, 15.3, 0.2, 2.9, 0.95], [1.9, 14.0, -1.3, 2.4, 0.95], [-1.9, 8.6, -1.5, 2.2, 0.9]];
  if (bare) return {
    ...evergreen({ crown, limb }),
    0: bareTree(tools, { seed: 33, top: 9.8, fork: 2.7, mid: 6.7, high: 4.2, wide: 3.3, girth: 0.2, arms: 5, boughs: 24, twigs: 120, hair: 260, colour: GREY }),
    1: bareTree(tools, { seed: 37, top: 5.6, fork: 1.9, mid: 4.3, high: 2.0, wide: 2.3, girth: 0.13, arms: 5, boughs: 18, twigs: 80, hair: 170, colour: CHERRY, bark: RED, upright: 0.62 }),
    4: bareTree(tools, { seed: 41, top: 10.3, fork: 3.2, mid: 6.6, high: 3.9, wide: 1.9, girth: 0.12, arms: 4, boughs: 24, twigs: 110, hair: 250, colour: WHITE, bark: RED, hang: 0.3 }),
    5: bareTree(tools, { seed: 43, top: 16.4, fork: 5.4, mid: 11.2, high: 6.9, wide: 6.0, girth: 0.42, arms: 6, forks: 3, boughs: 54, twigs: 240, hair: 420, colour: PLANE }),
  };
  return {
    0: { leaf: 1, ...head(broad, 33, { boughs: 9, twigs: 8 }, [[380, 44], [0.5, 1.1]]), wood: [limb(0, 0, 0, 0.05, 2.9, 0, 0.21, 0.16, GREY), limb(0.05, 2.8, 0, 0, 8.6, 0.05, 0.14, 0.04, GREY), limb(0.04, 3.1, 0, 1.6, 5.4, 0.7, 0.09, 0.03, GREY), limb(0.04, 3.3, 0, -1.5, 5.6, -0.8, 0.09, 0.03, GREY), limb(0.04, 3.6, 0, -0.3, 5.4, 1.5, 0.07, 0.03, GREY)] },
    1: { leaf: 1, ...head(vase, 37, { boughs: 7, twigs: 7, bark: RED }, [[260, 36], [0.42, 0.9]]), wood: [limb(0, 0, 0, 0, 2.0, 0, 0.13, 0.12, CHERRY), limb(0, 1.95, 0, 1.15, 4.2, 0.5, 0.075, 0.03, CHERRY), limb(0, 1.95, 0, -1.1, 4.3, 0.4, 0.075, 0.03, CHERRY), limb(0, 1.95, 0, 0.1, 4.4, -1.15, 0.07, 0.03, CHERRY)] },
    4: { leaf: 1, ...head(slim, 41, { boughs: 10, twigs: 9, rare: 8, bark: RED }, [[260, 34], [0.34, 0.85]], { hues: [[100, FRESH]] }), wood: [limb(0, 0, 0, 0.1, 5, 0.04, 0.12, 0.085, WHITE), limb(0.1, 5, 0.04, 0, 10, 0, 0.085, 0.02, WHITE)] },
    5: { leaf: 1, ...head(plane, 43, { boughs: 10, twigs: 10, rare: 7 }, [[620, 64], [0.7, 1.6]], { pull: 1.2 }), wood: [limb(0, 0, 0, 0.1, 6.2, 0.05, 0.42, 0.33, PLANE), limb(0.1, 6.0, 0.05, -0.2, 14.5, 0.1, 0.26, 0.09, PLANE), limb(0.1, 6.0, 0.05, 3.2, 11.2, 1.1, 0.2, 0.07, PLANE), limb(0.1, 6.2, 0.05, -3.0, 11.6, 1.4, 0.2, 0.07, PLANE), limb(0.1, 5.8, 0.05, 0.6, 11, -3.2, 0.19, 0.07, PLANE), limb(0, 9, 0.05, 1.9, 14.3, -1.3, 0.14, 0.05, PLANE)] },
    ...evergreen({ crown, limb }),
  };
}
