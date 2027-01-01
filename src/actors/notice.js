// The blue notice on the rear right window of every Greek taxi since October 2024 (decision Α.1118/2024 of the tax authority, ΑΑΔΕ): the driver has to give a receipt and to take cards. 25 by 12 cm, in Greek and English.
// The words and their places are those of the real one. The names at the foot are only written: the arms of the state and the mark of the ΑΑΔΕ are not ours to use.
// It costs no picture, no attribute and no draw call: the picture of the roof signs is white and black, so only its red is ever read, and this stands in the green of it (vehicles.js). The cities that have it say so: `cab.notice` in src/cities/<id>/city.js.
import { CITY } from '#here';
import { FONT } from '../ui/bits.js';

export const ON = !!CITY.cab.notice;
export const SIZE = [0.25, 0.12]; // metres
/** Its middle on the cars that are cabs: how far to the front, and how high. This one place is on the glass of the rear door of them all (notice.test.js), but for the Tesla, whose windows begin higher: there it is RAISED. */
export const AT = [-0.585, 1.155], HIGH = 1.04, RAISED = 0.085;
export const BLUE = [0.004, 0.014, 0.066], WHITE = 0.72;

const LEFT = [['Ο οδηγός υποχρεούται:', 'να εκδίδει απόδειξη|στο τέλος της διαδρομής.', 'να δέχεται πληρωμή με κάρτα.'], ['Ο πελάτης ΔΕΝ υποχρεούται:', 'να πληρώσει με μετρητά.', 'να πληρώσει, πριν λάβει|τη νόμιμη απόδειξη.']];
const RIGHT = [['The driver is obliged:', 'to issue a receipt at the end|of the route.', 'to accept payment by card.'], ['The customer is NOT obliged:', 'to pay in cash.', 'to pay, before receiving|the legal receipt.']];
const FOOT = [[239, ['ΕΛΛΗΝΙΚΗ ΔΗΜΟΚΡΑΤΙΑ', 'Υπουργείο Εθνικής Οικονομίας', 'και Οικονομικών']], [509, ['ΕΛΛΗΝΙΚΗ ΔΗΜΟΚΡΑΤΙΑ', 'ΥΠΟΥΡΓΕΙΟ ΑΝΑΠΤΥΞΗΣ']], [790, ['ΑΑΔΕ', 'Ανεξάρτητη Αρχή', 'Δημοσίων Εσόδων']]];

/** All that is white on it, from the upper left corner of a canvas on, w pixels wide, in the colour that is set. */
export function write(x, w) {
  const W = 1054;
  x.save();
  x.scale(w / W, w / W), (x.textBaseline = 'alphabetic');
  const put = (s, at, y, size, weight, wide) => ((x.font = `${weight} ${size}px ${FONT}`), x.fillText(s, at, y, wide));
  x.textAlign = 'left';
  for (const [left, wide, parts] of [[51, 470, LEFT], [566, 470, RIGHT]]) parts.forEach(([head, ...points], k) => {
    let y = 84 + k * 158;
    put(head, left, y, 32, 800, wide);
    for (const point of points) for (const [i, line] of point.split('|').entries()) {
      y += i ? 27 : 32;
      if (!i) put('•', left, y, 26, 700);
      put(line, left + 19, y, 26, 500, wide - 19);
    }
  });
  x.fillRect(0, 371, W, 3);
  x.textAlign = 'center';
  for (const [at, [name, ...rest]] of FOOT) put(name, at, 414, 18, 800, 240), rest.forEach((s, i) => put(s, at, 441 + i * 24, 19, 600, 250));
  x.restore();
}

/** How large it can be in a picture of this size: [wide, high]. */
export const room = (wide, high) => { const h = Math.min(high, Math.floor((wide * SIZE[1]) / SIZE[0])); return [Math.round((h * SIZE[0]) / SIZE[1]), h]; };
/** Into the green of the picture with the signs, once all else is in it. */
export function hide(x) {
  const { width, height } = x.canvas, [w] = room(width, height);
  x.save();
  x.globalCompositeOperation = 'multiply', (x.fillStyle = '#f0f'), x.fillRect(0, 0, width, height);
  x.globalCompositeOperation = 'lighter', (x.fillStyle = '#0f0'), write(x, w);
  x.restore();
}

const f = (v) => v.toFixed(4);
/** noticeOn(map, p, n, low, base, rough, coat): puts it on the glass at p, metres on the car, and takes the shine of the glass away there. low: how high its windows begin. wide, high: of the picture, in pixels. */
export const NOTICE_GLSL = (wide, high) => { const [w, h] = room(wide, high); return /* glsl */ `
  void noticeOn(sampler2D map, vec3 p, vec3 n, float low, inout vec3 base, inout float rough, inout float coat){
    vec2 u = (p.xy - vec2(${f(AT[0])}, ${f(AT[1])} + ${f(RAISED)} * step(${f(HIGH)}, low))) / vec2(${SIZE.map(f)}) + .5, dx = dFdx(u), dy = dFdy(u), e = (.5 - abs(u - .5)) / max(abs(dx) + abs(dy), vec2(1e-4)) + .5;
    float on = clamp(min(e.x, e.y), 0., 1.);
    if (p.z < 0. || abs(n.z) < .5 || on <= 0.) return;
    const vec2 S = vec2(${f(w / wide)}, ${f(h / high)});
    float ink = textureGrad(map, vec2(0., 1. - S.y) + clamp(u, .004, .996) * S, dx * S, dy * S).g;
    base = mix(base, mix(vec3(${BLUE.map(f)}), vec3(${f(WHITE)}), ink), on); rough = mix(rough, .6, on); coat *= 1. - .9 * on;
  }`; };
