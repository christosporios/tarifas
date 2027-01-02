// The name of a street at its corner. Each borough has plates of its own: mostly black on white with the postal district in red, but Lewisham's are white on blue, Hackney's letters are green,
// and the City and Lambeth write in Albertus, or in what comes nearest to it on this machine. Drawn after descriptions and photographs; the arms on those of the City are only its red cross.
// Colours and letters: https://www.londontravelwatch.org.uk/wp-content/uploads/2021/02/Where_am_I_-_Street_name_signs_in_London_June_2003.pdf and https://thebeautyoftransport.com/2021/11/03/how-serifs-lost-the-road-war-but-won-the-streets/
import { district } from './districts.js';

const INK = '#17181a', PAPER = '#f6f5f0', RED = '#b5141b', SANS = '"Helvetica Neue", Arial, sans-serif', NARROW = '"Helvetica Neue Condensed", "Arial Narrow", "Helvetica Neue", Arial, sans-serif', ALBERTUS = 'Albertus, "Albertus MT", "Albertus Medium", Optima, Candara, Georgia, serif';
const ROYAL = { 'Kensington and Chelsea': 1, Greenwich: 1 };
/** What is different from PLAIN, by borough. ink, paper, code: colours. rule: a line across, above the borough. low: in small letters. arms: a shield at the left. */
const PLAIN = { ink: INK, paper: PAPER, code: RED, under: INK, font: SANS };
const OWN = {
  'City of Westminster': { font: NARROW, under: RED, rule: true }, 'City of London': { font: ALBERTUS, arms: true }, Lambeth: { font: ALBERTUS },
  Hackney: { ink: '#0c5a3a', under: '#0c5a3a' }, Lewisham: { ink: '#f6f5f0', paper: '#1b4b91', code: '#f6f5f0', under: '#f6f5f0', low: true },
};
export const styleOf = (borough) => ({ ...PLAIN, ...OWN[borough] });
/** What stands under the name. */
export const council = (borough) => (!borough ? '' : /^City of/.test(borough) ? borough : `${ROYAL[borough] ? 'Royal' : 'London'} Borough of ${borough}`);

export function nameplate(g, w, h, name, x, z) {
  const [code, borough] = district(x, z), S = styleOf(borough), left = S.arms ? 34 : 9, right = w - 9, text = S.low ? name : name.toUpperCase().replace(/’S\b/g, '’S'), below = council(borough);
  (g.fillStyle = S.paper === PAPER ? INK : S.ink), g.fillRect(0, 0, w, h), (g.fillStyle = S.paper), g.fillRect(3, 3, w - 6, h - 6);
  if (S.arms) (g.fillStyle = RED), g.fillRect(17, 11, 4, h - 24), g.fillRect(9, 22, 20, 4), (g.strokeStyle = INK), (g.lineWidth = 1.5), g.beginPath(), g.moveTo(9, 10), g.lineTo(29, 10), g.lineTo(29, h - 24), g.quadraticCurveTo(28, h - 14, 19, h - 9), g.quadraticCurveTo(10, h - 14, 9, h - 24), g.closePath(), g.stroke();
  // the name and the district on one line, in the middle together
  const gap = 12, small = `700 19px ${S.font}`, big = `700 30px ${S.font}`;
  g.font = small;
  const own = g.measureText(code).width;
  g.font = big;
  const room = right - left - own - gap, wide = Math.min(room, g.measureText(text).width), from = (left + right - wide - gap - own) / 2;
  (g.textAlign = 'center'), (g.fillStyle = S.ink), g.fillText(text, from + wide / 2, 34, room);
  (g.font = small), (g.fillStyle = S.code), g.fillText(code, from + wide + gap + own / 2, 34);
  if (S.rule) (g.fillStyle = INK), g.fillRect(3, 41, w - 6, 1.5);
  (g.font = `700 13px ${S.font}`), (g.fillStyle = S.under), g.fillText(S.low ? below : below.toUpperCase(), (left + right) / 2, 54, right - left);
}
