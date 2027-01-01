// What the workers lay over the map of London. See ../athens/ground.js.
import { central } from './central.js';
import { district } from './districts.js';
import { ARROWS, CINEMAS, ENDS, GUIDES, OVER, WAYS } from './avenues-map.js';
import { RAILS } from './dividers.js';
import { GREENS } from './greens-map.js';
import { GROVES, LINES, SCHOOLS, TAUGHT } from './yards-map.js';
import * as terrace from './terrace.js';
import * as posts from './posts.js';
import * as oxford from './oxford.js';
import * as birds from './birds.js';
import * as things from './things.js';
import { STANDS } from './stands-map.js';
import { stop } from './halts.js';
import { LOCAL, TRADES, firm, girls } from './trades.js';

export default {
  stands: STANDS, fuel: [], garages: [],
  gone: {}, known: {}, rim: {}, seen: {},
  levels: '', shut: [],
  /** Nothing here is written in Greek but what is in `local`: the shops that all Greek cities have are left out (src/world/signs.js). */
  abroad: true,
  /** No bitter oranges among its trees, and no privet. */
  trees: { orange: 0, privet: 0 },
  /** In the West End, Westminster and the City there is no bare earth: courts, mews and squares are paved, and what is green is a garden of the map. */
  stone: central,
  quarters: false, trades: TRADES, local: LOCAL, firm, girls, says: {},
  /** The name of a street at its corner: black on white, with the district in red. */
  plate(g, w, h, name, x, z) {
    const [code, borough] = district(x, z), city = /^City of/.test(borough);
    (g.fillStyle = '#17181a'), g.fillRect(0, 0, w, h), (g.fillStyle = '#f6f5f0'), g.fillRect(3, 3, w - 6, h - 6), (g.textAlign = 'center'), (g.fillStyle = '#17181a');
    (g.font = '700 31px "Helvetica Neue", Arial, sans-serif'), g.fillText(name.toUpperCase().replace(/’S\b/g, '’S'), w / 2, 35, w - 24);
    (g.font = '700 15px "Helvetica Neue", Arial, sans-serif'), (g.fillStyle = '#b5141b'), g.fillText(`${code}   ${city || !borough ? '' : 'BOROUGH OF '}${borough}`.toUpperCase(), w / 2, 55, w - 24);
  },
  /** Give way in words, as the law of this country has it; all other plates are as in Greece. */
  sign(g, S, kind) {
    if (kind !== 2) return false;
    (g.fillStyle = '#9a0d14'), g.fillRect(0, 0, S, S), (g.fillStyle = '#d9dad6'), g.beginPath(), g.moveTo(S * 0.5, S * 0.8), g.lineTo(S * 0.835, S * 0.17), g.lineTo(S * 0.165, S * 0.17), g.fill();
    (g.fillStyle = '#15171a'), (g.textAlign = 'center'), (g.font = `700 ${S * 0.135}px "Helvetica Neue", Arial, sans-serif`), g.fillText('GIVE', S / 2, S * 0.33, S * 0.44), g.fillText('WAY', S / 2, S * 0.47, S * 0.3);
    return true;
  },
  /** The boards before a junction: white letters on green. */
  way(g, W, H, lines) {
    (g.fillStyle = '#f4f4f0'), g.fillRect(0, 0, W, H), (g.fillStyle = '#0b4a32'), g.fillRect(6, 6, W - 12, H - 12);
    const row = (H - 12) / lines.length;
    lines.forEach(([dir, , name], k) => {
      const y = 6 + row * (k + 0.5), right = dir === 'r', x = right ? W - 40 : 40;
      (g.fillStyle = '#f4f4f0'), g.save(), g.translate(x, y), g.rotate(right ? Math.PI / 2 : dir === 'l' ? -Math.PI / 2 : 0), g.beginPath();
      for (const [a, b] of [[0, -26], [18, -6], [6, -6], [6, 24], [-6, 24], [-6, -6], [-18, -6]]) g.lineTo(a, b);
      g.fill(), g.restore(), (g.textAlign = right ? 'right' : 'left'), (g.font = '500 38px "Helvetica Neue", Arial, sans-serif'), g.fillText(name, x + (right ? -34 : 34), y + 13, W - 92);
    });
  },
  folk: terrace, stop, slim: 0.68,
  rails: RAILS, greens: GREENS, stairs: {}, bollards: {}, free: {}, yards: { GROVES, LINES, SCHOOLS, TAUGHT }, arrows: ARROWS, over: OVER, ways: WAYS, ends: ENDS, guides: GUIDES, cinemas: CINEMAS,
  works: { NAMES: [], RINGS: [], LINES: [], BOARDS: [], THINGS: [], SPRAYS: [], WORDS: [] },
  sites: [things, posts, oxford, birds],
};
