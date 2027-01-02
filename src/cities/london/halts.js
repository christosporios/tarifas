// The bus stops of London, for GROUND.stop (src/world/stops.js): a slim pole with a flag at its top, and a case with the timetable lower down. The ring with a bar across it belongs to Transport for London: here there is a bus instead.
const POLE = 0xd9d9d4, RED = '#c3161c', BLUE = '#14306e', PAPER = '#f5f4ef', SANS = '"Helvetica Neue", Arial, sans-serif';
const W = 254, H = 330, WIDE = 0.24, TALL = 0.312; // of the flag: pixels, and half of it in metres

export const stop = {
  high: H + 2,
  /** The roof is flat and hangs a little towards the back. */
  arch: [[0.85, 2.36], [0.45, 2.42], [0, 2.47], [-0.4, 2.5], [-0.7, 2.5]],
  pole(P, plain, at, r, f, sign) {
    P.box(at(0, 0, -0.2), r, f, 0.045, 0.045, 3.35, plain, POLE), P.box(at(0, 0, 0), r, f, 0.065, 0.065, 0.5, plain, 0x1b1d20), P.box(at(0, 0, 3.15), r, f, 0.055, 0.055, 0.04, plain, 0xa3161b);
    const mid = 0.06 + WIDE;
    P.box(at(0, mid, 2.44), r, f, 0.014, WIDE + 0.012, 2 * TALL + 0.03, plain, 0xbfc1bf);
    for (const s of [1, -1]) sign(s * 0.017, mid, 2.455 + TALL, WIDE, TALL, [-f[0] * s, -f[1] * s]);
    P.box(at(0, 0.02, 1.15), r, f, 0.03, 0.17, 0.52, plain, 0x2a2d30), P.box(at(0.031, 0.02, 1.19), r, f, 0.003, 0.14, 0.44, plain, 0xe9e8e2), P.box(at(-0.031, 0.02, 1.19), r, f, 0.003, 0.14, 0.44, plain, 0xe9e8e2);
  },
  plate(g, u, v, name, lines) {
    (g.fillStyle = PAPER), g.fillRect(u, v, W, H), (g.textAlign = 'center'), (g.textBaseline = 'middle');
    // the same mouth of a tunnel as at the Underground, in blue, and the front of a bus with two decks in it
    (g.strokeStyle = '#1d5fa8'), (g.lineWidth = 17), g.beginPath(), g.moveTo(u + 72, v + 134), g.lineTo(u + 72, v + 68), g.arc(u + W / 2, v + 68, 55, Math.PI, 0), g.lineTo(u + 182, v + 134), g.stroke();
    (g.fillStyle = BLUE), g.beginPath(), g.roundRect(u + 96, v + 34, 62, 82, 8), g.fill(), (g.fillStyle = PAPER), g.fillRect(u + 103, v + 43, 48, 17), g.fillRect(u + 103, v + 69, 48, 18);
    for (const x of [103, 143]) g.fillRect(u + x, v + 97, 8, 8);
    (g.fillStyle = BLUE), g.fillRect(u + 101, v + 116, 12, 8), g.fillRect(u + 141, v + 116, 12, 8), g.fillRect(u, v + 132, W, 48), (g.fillStyle = PAPER);
    (g.font = `700 26px ${SANS}`), g.fillText(name || 'Bus Stop', u + W / 2, v + 157, W - 16);
    const some = lines.slice(0, 9), cols = Math.min(3, Math.max(1, some.length)), w = (W - 16) / cols;
    some.forEach((l, k) => {
      const x = u + 8 + (k % 3) * w, y = v + 184 + Math.floor(k / 3) * 48;
      (g.fillStyle = /^N/.test(l) ? BLUE : RED), g.fillRect(x + 2, y, w - 4, 43), (g.fillStyle = PAPER), (g.font = `700 32px ${SANS}`), g.fillText(l.replace('*', ''), x + w / 2, y + 23, w - 12);
    });
  },
};
