// What stands over a station of this metro: a glass roof on steel posts with a dark blue band all round, and at the kerb a tall blue sign. Both carry the name, and both are lit at night.
// src/world/metro.js calls these with what it builds from (B: solid, G: glass, F: the place, cell: where something is in the picture of the signs, K: its surfaces); see LOOK.metro.
const NAVY = 0x1b2c50, STEEL = 0x8f979c, PALE = 0xdfe4e6, LAMP = 0xffeccb;
const UNDER = 2.62, BAND = 0.52, OUT = 0.42; // metres: from the pavement to the band, how high that is, how far it reaches over the posts

/** The sign: the ring at the top, then the lines in their colours with the name, and a map at eye height. lines: their colours. */
export function sign(B, cell, F, g, name, K, lines) {
  const W = 0.7, D = 0.16, H = 5.5, LIT = 10.75; // LIT: its white letters shine by day as well, or they are grey in the shade
  B.box(F, -D - 0.1, D + 0.1, -W - 0.12, W + 0.12, g - 0.3, g + 0.12, 0x6f7275, K.GRANITE);
  B.box(F, -D, D, -W, W, g + 0.12, g + H, NAVY, K.PLAIN);
  // its narrow sides are the lines that call here, one above the other
  for (const s of [-1, 1]) lines.forEach((col, i) => {
    const y = (k) => g + 0.5 + ((H - 0.9) * k) / lines.length, P = (u, h) => F.at(u * (D - 0.05), s * (W + 0.006), h);
    B.quad(P(-1, y(i)), P(1, y(i)), P(1, y(i + 1)), P(-1, y(i + 1)), F.dir(0, s), parseInt(col.slice(1), 16), K.PLAIN, null, 0.9);
  });
  const face = (what, half, y0, y1, glow) => {
    for (const s of [1, -1]) { const P = (v, h) => F.at(s * (D + 0.008), -s * v, g + h); B.quad(P(-half, y0), P(half, y0), P(half, y1), P(-half, y1), F.dir(s, 0), 0xffffff, K.SHEET, cell(what), glow); }
  };
  face('M', 0.68, 4.06, 5.42, LIT), face(name, 0.68, 3.46, 3.97, LIT), face('map', 0.46, 0.95, 2.18, 0.6);
}

const BARE = [[100.76, -534.46], [69.45, -495.18]]; // at Βενιζέλου there is none: the glass wedges of portraits/egnatia-venizelou.js stand there
/** The roof over stairs of this width and length. ground(u, v): how high the pavement is there. */
export function roof(B, G, cell, F, [x, z, , w, l], ground, name, K) {
  if (BARE.some((p) => Math.hypot(p[0] - x, p[1] - z) < 1)) return;
  const h = w / 2 + 0.15, front = -0.75, back = l + 0.15, g = Math.max(ground(front, -h), ground(front, h), ground(back, -h), ground(back, h)), low = g + UNDER, top = low + BAND, n = Math.max(2, Math.round((back - front) / 2.8));
  const at = (k) => front + ((back - front) * k) / n;
  for (let k = 0; k <= n; k++) {
    for (const s of [-1, 1]) B.box(F, at(k) - 0.06, at(k) + 0.06, s * h - 0.06, s * h + 0.06, ground(at(k), s * h) - 0.1, low + 0.1, STEEL, K.STEEL, { skip: 'td' });
    B.box(F, at(k) - 0.05, at(k) + 0.05, -h, h, top - 0.24, top - 0.06, STEEL, K.STEEL, { skip: '' });
    // a line of light under every beam
    B.quad(F.at(at(k) - 0.035, -h + 0.3, top - 0.25), F.at(at(k) + 0.035, -h + 0.3, top - 0.25), F.at(at(k) + 0.035, h - 0.3, top - 0.25), F.at(at(k) - 0.035, h - 0.3, top - 0.25), [0, -1, 0], LAMP, K.PLAIN, null, 3);
  }
  // the band, a box without a top or a bottom, pale on the inside
  const u0 = front - OUT, u1 = back + OUT * 0.6, v0 = h + OUT * 0.6, t = 0.09;
  B.box(F, u0, u0 + t, -v0, v0, low, top, NAVY, K.PLAIN, { skip: '' }), B.box(F, u1 - t, u1, -v0, v0, low, top, NAVY, K.PLAIN, { skip: '' });
  for (const s of [-1, 1]) B.box(F, u0 + t, u1 - t, Math.min(s * v0, s * (v0 - t)), Math.max(s * v0, s * (v0 - t)), low, top, NAVY, K.PLAIN, { skip: 'fb' });
  for (const [a, b, c, d] of [[u0, u1, -v0, -v0 + 0.05], [u0, u1, v0 - 0.05, v0], [u0, u0 + 0.05, -v0, v0], [u1 - 0.05, u1, -v0, v0]]) B.box(F, a, b, c, d, top, top + 0.05, PALE, K.STEEL);
  // which shines at night: from below one sees the far side of it through the glass
  for (const [a, b, c, d, nor] of [[u0 + t, -1, u0 + t, 1, [1, 0]], [u1 - t, -1, u1 - t, 1, [-1, 0]], [u0 + t, -1, u1 - t, -1, [0, 1]], [u0 + t, 1, u1 - t, 1, [0, -1]]]) {
    const e = v0 - t - 0.008, o = [nor[0] * 0.008, 0], P = (u, v, y) => F.at(u + o[0], v * e, y);
    B.quad(P(a, b, low), P(c, d, low), P(c, d, top - 0.05), P(a, b, top - 0.05), F.dir(...nor), PALE, K.PLAIN, null, 1.5);
  }
  // the name on all four sides, with the ring before it
  const word = (mid, half, P, nor) => {
    const y0 = low + 0.05, y1 = top - 0.03, ring = y1 - y0, wide = cell.wide('band ' + name), tall = Math.min(ring, (2 * half - 0.3 - ring) / wide), a = mid - (ring + tall * wide) / 2, b = a + ring + tall * wide, m = (y0 + y1) / 2;
    B.quad(P(a, y0), P(a + ring, y0), P(a + ring, y1), P(a, y1), nor, 0xffffff, K.SHEET, cell('M'), 10.75);
    B.quad(P(a + ring, m - tall / 2), P(b, m - tall / 2), P(b, m + tall / 2), P(a + ring, m + tall / 2), nor, 0xffffff, K.SHEET, cell('band ' + name), 10.75);
  };
  // lit from behind over its whole length, or the names would stand on lighter patches at night
  const shine = (P, half, nor) => B.quad(P(-half, low), P(half, low), P(half, top), P(-half, top), nor, NAVY, K.PLAIN, null, 10.75);
  shine((v, y) => F.at(u0 - 0.004, v, y), v0, F.dir(-1, 0)), shine((v, y) => F.at(u1 + 0.004, -v, y), v0, F.dir(1, 0));
  for (const s of [-1, 1]) shine((u, y) => F.at((u0 + u1) / 2 + u * s, s * (v0 + 0.004), y), (u1 - u0) / 2, F.dir(0, s));
  word(0, v0, (v, y) => F.at(u0 - 0.008, v, y), F.dir(-1, 0)), word(0, v0, (v, y) => F.at(u1 + 0.008, -v, y), F.dir(1, 0));
  for (const s of [-1, 1]) word((u0 + u1) / 2 * s, (u1 - u0) / 2, (u, y) => F.at(u * s, s * (v0 + 0.008), y), F.dir(0, s));
  // glass: the roof, and the sides and the back down to the rail
  const pane = (a, b, c, d, nor) => G.quad(a, b, c, d, nor, 0xa9c9c2);
  pane(F.at(u0 + t, -v0 + t, top - 0.03), F.at(u1 - t, -v0 + t, top - 0.03), F.at(u1 - t, v0 - t, top - 0.03), F.at(u0 + t, v0 - t, top - 0.03), [0, 1, 0]);
  for (let k = 1; k < n; k++) for (const s of [-1, 1]) {
    const a = Math.max(at(k), 0.06), b = at(k + 1), foot = (u) => ground(u, s * h) + 1.09;
    pane(F.at(a, s * h, foot(a)), F.at(b, s * h, foot(b)), F.at(b, s * h, low + 0.02), F.at(a, s * h, low + 0.02), F.dir(0, s));
  }
  pane(F.at(back, -h, ground(back, -h) + 1.09), F.at(back, h, ground(back, h) + 1.09), F.at(back, h, low + 0.02), F.at(back, -h, low + 0.02), F.dir(1, 0));
}
