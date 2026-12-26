// The windows and doors of the houses in upper.js: pictures for the wall shader, painted like the others in src/world/textures.js, and what of the shader chooses among them. LOOK.folk.
// A bay of these houses is narrower than elsewhere (2.3 m), so everything here is painted wider than it looks.
const WOOD = '#b4b0a8', DARK = '#8f8b84', STONE = { color: '#e6dfd0', h: 0.68, plaster: 1, rough: 0.75 };

/** kit: what textures.js paints with. The timber is grey here: every house has its own colour. */
export const pictures = ({ Painter, glass, PL, N }) => {
  const wood = (h, color = WOOD) => ({ color, h, rough: 0.62 });
  /** Two sashes with small panes in a frame. */
  const sashes = (p, x, y, w, h, cols, rows, curtain, seed) => {
    p.rect(x, y, w, h, wood(0.42));
    const f = 9, cw = (w - f * 2) / cols, ch = (h - f * 2) / rows;
    glass(p, x + f, y + f, w - f * 2, h - f * 2, curtain, seed);
    for (let i = 1; i < cols; i++) p.rect(x + f + i * cw - (cols === 2 || i * 2 === cols ? 5 : 2.5), y + f, cols === 2 || i * 2 === cols ? 10 : 5, h - f * 2, wood(0.38));
    for (let j = 1; j < rows; j++) p.rect(x + f, y + f + j * ch - (j * 2 === rows ? 5 : 2), w - f * 2, j * 2 === rows ? 10 : 4, wood(j * 2 === rows ? 0.42 : 0.37));
    p.dusk(x, y, w, Math.min(70, h * 0.3), 0.55);
  };
  const casing = (p, x, y, w, h, t = 16) => {
    p.rect(x - t, y - t * 0.8, w + t * 2, h + t * 1.2, wood(0.7));
    p.rect(x - t - 8, y - t * 0.8 - 8, w + t * 2 + 16, 11, wood(0.8, '#c2beb6'));
  };
  const sill = (p, x, y, w) => (p.rect(x, y, w, 12, wood(0.8, '#c2beb6')), p.dusk(x, y + 12, w, 18, 0.4), p.stains(x + 6, y + 12, w - 12, x + y, 90, 0.14));
  /** One leaf of a shutter, of boards with rails across. */
  const leaf = (p, x, y, w, h) => {
    p.rect(x, y, w, h, wood(0.7));
    for (let i = 1; i < 4; i++) p.rect(x + (w * i) / 4 - 1.5, y, 3, h, wood(0.64, DARK));
    for (const t of [0.08, 0.47, 0.86]) p.rect(x + 3, y + h * t, w - 6, h * 0.06, wood(0.76, '#c2beb6')), p.dusk(x + 3, y + h * (t + 0.06), w - 6, 7, 0.35);
    p.shade((g) => ((g.fillStyle = 'rgba(0,0,0,.35)'), g.fillRect(x + w - 2, y, 2, h)));
  };
  const rubble = (p, y, h, seed) => {
    // the foot of the wall: stones from the walls of the city, as often as not
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
    p.rect(0, y, N, h, { ...PL, color: '#cfc6b6', h: 0.57 });
    for (let v = y + 3; v < N; ) {
      const t = 24 + r() * 16;
      for (let u = -r() * 30; u < N; ) { const w = 36 + r() * 60, c = 0.72 + 0.24 * r(); p.rect(u + 3, v, w - 6, t - 5, { color: `rgb(${Math.round(196 * c)},${Math.round(184 * c)},${Math.round(166 * c)})`, h: 0.62 + 0.06 * r(), rough: 0.95 }), (u += w); }
      v += t;
    }
  };
  return [
    // a tall window, its shutters folded open
    () => {
      const p = new Painter(PL), y = 92, h = 292;
      casing(p, 158, y, 196, h), sashes(p, 158, y, 196, h, 2, 3, 0.5, 5);
      leaf(p, 44, y + 2, 98, h - 4), leaf(p, 370, y + 2, 98, h - 4), sill(p, 136, y + h + 6, 240);
      return p;
    },
    // the σαχνισί: one window beside the other, with a post between them, and boards below
    () => {
      const p = new Painter(PL), y = 78, h = 292;
      p.rect(0, 40, N, 16, wood(0.76)), p.dusk(0, 56, N, 16, 0.35);
      for (const x of [46, 284]) casing(p, x, y, 182, h, 13), sashes(p, x, y, 182, h, 2, 4, x < 200 ? 0.42 : 0.6, x);
      p.rect(0, y + h + 6, N, 15, wood(0.8, '#c2beb6')), p.dusk(0, y + h + 21, N, 22, 0.45), p.stains(10, y + h + 21, N - 20, 9, 70, 0.12);
      return p;
    },
    // ground floor: a small window behind bars, high up, over the stones of its foot
    () => {
      const p = new Painter(PL), x = 158, y = 132, w = 196, h = 170;
      rubble(p, 414, 98, 77);
      p.rect(x - 20, y - 18, w + 40, h + 36, STONE), sashes(p, x, y, w, h, 2, 2, 0.7, 8);
      for (let i = 0; i < 6; i++) p.rect(x + 12 + i * 34, y - 2, 6, h + 4, { color: '#2a2622', h: 0.66, rough: 0.6 });
      for (const t of [0.3, 0.7]) p.rect(x, y + h * t, w, 5, { color: '#2a2622', h: 0.68, rough: 0.6 });
      p.rect(x - 30, y + h + 14, w + 60, 12, { ...STONE, color: '#f4eee0', h: 0.8 }), p.dusk(x - 30, y + h + 26, w + 60, 16, 0.4), p.stains(x - 24, y + h + 26, w + 48, 41, 60, 0.16);
      return p;
    },
    // the front door: two leaves of walnut under a small window with an iron sun in it
    () => {
      const p = new Painter(PL), x = 118, w = 276, y = 58;
      rubble(p, 414, 98, 177);
      p.rect(x - 26, y - 22, w + 52, N - y + 22, STONE), p.rect(x - 34, y - 34, w + 68, 16, { ...STONE, color: '#f4eee0', h: 0.82 }), p.dusk(x - 26, y - 18, w + 52, 20, 0.35);
      p.rect(x, y, w, N - y, wood(0.44));
      glass(p, x + 14, y + 12, w - 28, 82);
      for (let i = 0; i < 7; i++) p.path({ color: '#26231f', h: 0.46, rough: 0.6 }, (g) => { const a = Math.PI + ((i + 0.5) / 7) * Math.PI; g.moveTo(256, y + 94), g.lineTo(256 + Math.cos(a) * 150, y + 94 + Math.sin(a) * 96); }, 5);
      p.rect(x, y + 94, w, 14, wood(0.52));
      for (const s of [0, 1]) {
        const u = x + 10 + (s * w) / 2, v = w / 2 - 18;
        for (const [t, k] of [[178, 92], [284, 92], [390, 104]]) p.rect(u + 12, t, v - 24, k, wood(0.36, DARK)), p.rect(u + 22, t + 10, v - 44, k - 20, wood(0.43)), p.dusk(u + 12, t, v - 24, 12, 0.4);
      }
      p.rect(253, y + 108, 7, N, wood(0.3, '#5d5952'));
      p.path({ color: '#3a342c', h: 0.56, rough: 0.35 }, (g) => (g.arc(236, 352, 11, 0, 7), g.arc(278, 352, 11, 0, 7)), 5);
      p.dusk(x, y, w, 70, 0.5);
      return p;
    },
    // the same as the second one, on houses that are all boards
    () => {
      const p = new Painter({ ...PL, color: '#ece8e0' }), y = 86, h = 286;
      for (let v = 0; v < N; v += 27) p.rect(0, v, N, 4, { ...PL, color: '#8a857c', h: 0.5 }), p.shade((g) => ((g.fillStyle = `rgba(60,46,30,${0.04 + 0.12 * ((v * 7.3) % 1)})`), g.fillRect(0, v, N, 27)));
      for (const x of [58, 292]) casing(p, x, y, 162, h, 14), sashes(p, x, y, 162, h, 2, 4, x < 200 ? 0.6 : 0.4, x);
      p.rect(0, y + h + 6, N, 13, wood(0.8, '#c2beb6')), p.dusk(0, y + h + 19, N, 18, 0.4);
      return p;
    },
  ];
};

/** Which of them a window is: `first` is the number of the first. In vBal.w stands 4 for the house itself, 5 for a σαχνισί, 6 for one of boards. */
export const choose = (first) => `
            if (vBal.w > 3.5) {
              if (vBal.w > 4.5) return vBal.w > 5.5 ? ${first + 4} : ${first + 1};
              if (c.y < .5) {
                if (flag == 1 && abs(c.x - floor(vBal.z * .5)) < .5) return ${first + 3};
                if (flag == 1 && wareAt(c.x) > 0) return 15;
                return cell < (flag == 1 ? .72 : .4) ? ${first + 2} : 0;
              }
              if (c.x >= vBal.x && c.x < vBal.y) return 19;
              return flag == 1 ? (cell < .3 ? 20 : ${first}) : cell < .34 ? ${first} : cell < .5 ? 20 : 0;
            }`;
/** And its timber. */
export const colour = (first) => `
            if (layer >= ${first}) t.rgb = (w < .3 ? vec3(.36, .21, .12) : w < .45 ? vec3(.24, .15, .10) : w < .58 ? vec3(.17, .30, .23) : w < .72 ? vec3(.86, .83, .76) : w < .84 ? vec3(.20, .32, .42) : vec3(.46, .40, .34)) * dot(t.rgb, vec3(.8));`;
