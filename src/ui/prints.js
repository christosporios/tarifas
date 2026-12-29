// What is printed, painted and written in the workshop (workshop.js), all on one sheet: signs, labels, a calendar, and the yard that one sees through the door. Drawn here, and with words that belong to nobody.
import * as THREE from 'three';

/** Where each of them is on the sheet, which is 16 fields wide and 8 high: x, y, width, height. */
export const PRINT = {
  calendar: [0, 0, 2, 3], smoke: [2, 0, 4, 2], credit: [6, 0, 4, 2], clock: [10, 0, 2, 2], flag: [12, 0, 3, 2], eye: [15, 0, 1, 1], gauge: [15, 1, 1, 1],
  oil: [2, 2, 1, 2], oil2: [3, 2, 1, 2], boxA: [4, 2, 2, 2], boxB: [6, 2, 2, 2], chart: [8, 2, 2, 3], plugs: [10, 2, 2, 3], danger: [12, 2, 1, 1], handoil: [13, 2, 2, 1], ask: [12, 3, 4, 1],
  yard: [0, 4, 8, 4],
};
const FACE = '"Arial Narrow", Arial, "Liberation Sans", sans-serif', HAND = '"Comic Sans MS", "Segoe Print", "Marker Felt", Arial, sans-serif';

/** Each draws in a field of w by h units, 64 to a field. */
const DRAW = {
  calendar(g, w, h) {
    fill(g, '#efeadb', 0, 0, w, h);
    const sky = g.createLinearGradient(0, 6, 0, 90);
    sky.addColorStop(0, '#5f9fd0'), sky.addColorStop(0.62, '#cfe3ea'), sky.addColorStop(0.63, '#2b6f9d'), sky.addColorStop(1, '#174b74');
    fill(g, sky, 6, 6, w - 12, 84);
    fill(g, '#8d7b5e', 6, 60, 50, 9), fill(g, '#f4f2ea', 70, 52, 46, 32), fill(g, '#f4f2ea', 82, 40, 20, 14), fill(g, '#2459a8', 76, 66, 8, 18), fill(g, '#2459a8', 98, 62, 7, 9);
    g.fillStyle = '#2459a8', g.beginPath(), g.arc(92, 41, 10, Math.PI, 0), g.fill();
    text(g, 'ΜΑΪΟΣ', w / 2, 103, 17, '#a11d1d');
    for (let i = 0; i < 7; i++) text(g, 'ΔΤΤΠΠΣΚ'[i], 16 + i * 16, 119, 9, i > 5 ? '#a11d1d' : '#333');
    for (let d = 1; d < 32; d++) { const c = d + 3; text(g, d, 16 + (c % 7) * 16, 132 + Math.floor(c / 7) * 12, 9, c % 7 === 6 ? '#a11d1d' : '#222'); }
  },
  smoke(g, w, h) {
    fill(g, '#ece8dc', 0, 0, w, h), (g.strokeStyle = '#b01c1c'), (g.lineWidth = 5), g.strokeRect(5, 5, w - 10, h - 10);
    g.lineWidth = 8, g.beginPath(), g.arc(56, 64, 34, 0, 7), g.stroke(), fill(g, '#222', 34, 60, 36, 9), fill(g, '#b01c1c', 71, 60, 6, 9);
    g.beginPath(), g.moveTo(32, 40), g.lineTo(80, 88), g.stroke();
    text(g, 'ΑΠΑΓΟΡΕΥΕΤΑΙ', 172, 48, 24, '#b01c1c', 146), text(g, 'ΤΟ ΚΑΠΝΙΣΜΑ', 172, 82, 24, '#1c1c1c', 146);
  },
  credit(g, w, h) { fill(g, '#d9cfae', 0, 0, w, h), text(g, 'ΒΕΡΕΣΕ', w / 2, 42, 38, '#1d2c63', 220, HAND), text(g, 'ΤΕΛΟΣ', w / 2, 88, 38, '#a11d1d', 220, HAND), fill(g, 'rgba(90,70,40,.25)', 0, h - 9, w, 9); },
  clock(g, w) {
    fill(g, '#1a1a1a', 0, 0, w, w), (g.fillStyle = '#ece9df'), g.beginPath(), g.arc(64, 64, 62, 0, 7), g.fill();
    for (let i = 1; i < 13; i++) text(g, i, 64 + Math.sin((i * Math.PI) / 6) * 48, 65 - Math.cos((i * Math.PI) / 6) * 48, 17, '#1a1a1a');
    for (const [a, l, t] of [[5.55, 27, 6], [1.05, 42, 4]]) (g.strokeStyle = '#111'), (g.lineWidth = t), g.beginPath(), g.moveTo(64, 64), g.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l), g.stroke();
  },
  flag(g, w, h) { for (let i = 0; i < 9; i++) fill(g, i % 2 ? '#e9e9e4' : '#1c5296', 0, (i * h) / 9, w, h / 9 + 1); const s = (h * 5) / 9; fill(g, '#1c5296', 0, 0, s, s), fill(g, '#e9e9e4', (s * 2) / 5, 0, s / 5, s), fill(g, '#e9e9e4', 0, (s * 2) / 5, s, s / 5); },
  eye(g, w) { fill(g, '#143a9c', 0, 0, w, w); for (const [r, c] of [[23, '#f0f0ee'], [15, '#58a6dc'], [7, '#0c0c14']]) (g.fillStyle = c), g.beginPath(), g.arc(32, 32, r, 0, 7), g.fill(); },
  gauge(g, w) { fill(g, '#e8e6dc', 0, 0, w, w), (g.strokeStyle = '#222'), (g.lineWidth = 3), g.beginPath(), g.arc(32, 34, 22, 2.4, 7), g.stroke(), (g.strokeStyle = '#b01c1c'), g.beginPath(), g.moveTo(32, 34), g.lineTo(44, 20), g.stroke(); },
  oil(g, w, h) { fill(g, '#d9a21a', 0, 0, w, h), fill(g, '#17181c', 0, 30, w, 46), text(g, 'ΛΑΔΙ', 32, 53, 24, '#f1e9d0', 56), text(g, '10W-40', 32, 92, 15, '#17181c', 56), text(g, '4 L', 32, 113, 13, '#17181c'); },
  oil2(g, w, h) { fill(g, '#c8ccd0', 0, 0, w, h), fill(g, '#a32020', 0, 14, w, 40), text(g, 'ΛΑΔΙ', 32, 35, 24, '#fff', 56), text(g, '20W-50', 32, 74, 15, '#222', 56), text(g, 'ΚΙΝΗΤΗΡΑ', 32, 102, 11, '#222', 58); },
  boxA(g, w) { fill(g, '#a8865c', 0, 0, w, w), fill(g, '#ded8c8', 12, 20, 104, 66), text(g, 'ΦΙΛΤΡΑ', 64, 44, 26, '#1d3a78', 92), text(g, 'ΑΕΡΟΣ', 64, 70, 17, '#333', 92), text(g, '↑ ↑', 64, 106, 24, '#40301c'); },
  boxB(g, w) { fill(g, '#a8865c', 0, 0, w, w), text(g, 'ΤΑΚΑΚΙΑ', 64, 44, 27, '#8a1a14', 108), text(g, '12 ΤΕΜ.', 64, 76, 19, '#40301c', 108); },
  chart(g, w, h) { fill(g, '#e3dfcf', 0, 0, w, h), fill(g, '#1b4a7a', 0, 0, w, 32), text(g, 'ΠΙΕΣΗ ΕΛΑΣΤΙΚΩΝ', w / 2, 17, 15, '#fff', 116); for (let i = 0; i < 9; i++) fill(g, i % 2 ? '#cfd6d8' : '#e3dfcf', 6, 42 + i * 16, w - 12, 16), text(g, `${155 + i * 10}/${i < 4 ? 65 : 55}`, 36, 51 + i * 16, 11, '#222'), text(g, (1.9 + i * 0.1).toFixed(1), 92, 51 + i * 16, 11, '#222'); },
  plugs(g, w, h) {
    fill(g, '#dcd6c2', 0, 0, w, h), text(g, 'ΜΠΟΥΖΙ', w / 2, 18, 20, '#8a1a14', 100);
    g.save(), g.translate(w / 2, 32);
    for (const [y, r, d, c] of [[0, 7, 12, '#999'], [12, 13, 46, '#f2efe6'], [58, 21, 17, '#8c8c8c'], [75, 15, 9, '#777'], [84, 12, 34, '#9a9a9a'], [118, 4, 9, '#eee']]) fill(g, c, -r, y, r * 2, d);
    for (let i = 0; i < 8; i++) fill(g, '#5c5c5c', -12, 86 + i * 4, 24, 1.5);
    for (let i = 0; i < 4; i++) fill(g, '#c9c4b6', -13, 18 + i * 9, 26, 2);
    g.restore(), fill(g, '#444', 66, 163, 12, 3), text(g, 'ΔΙΑΚΕΝΟ 0,8', w / 2, 178, 14, '#222', 110);
  },
  danger(g, w) { fill(g, '#cfcbbd', 0, 0, w, w), (g.fillStyle = '#e0ab10'), g.beginPath(), g.moveTo(32, 5), g.lineTo(61, 57), g.lineTo(3, 57), g.fill(), (g.fillStyle = '#111'), g.beginPath(), g.moveTo(35, 17), g.lineTo(24, 39), g.lineTo(31, 39), g.lineTo(28, 53), g.lineTo(41, 33), g.lineTo(33, 33), g.fill(); },
  handoil(g, w, h) { fill(g, '#b08e60', 0, 0, w, h), text(g, 'ΛΑΔΙΑ', w / 2, h / 2 + 2, 36, '#15151a', 112, HAND); },
  ask(g, w, h) { fill(g, '#d8d2c0', 0, 0, w, h), text(g, 'ΡΩΤΑΤΕ ΠΡΙΝ ΑΓΓΙΞΕΤΕ', w / 2, h / 2 + 2, 24, '#1d2c63', 240, HAND); },
  /** 16 m of the other side of a yard, 8 m high, in the sun. */
  yard(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, 90);
    sky.addColorStop(0, '#8fc0ea'), sky.addColorStop(1, '#d6e8f2'), fill(g, sky, 0, 0, w, h);
    fill(g, '#d8c7a4', 0, 34, 330, h), fill(g, '#efe6d2', 330, 74, w - 330, h), fill(g, '#a7977a', 0, 32, 330, 5), fill(g, '#b9654a', 326, 68, w, 8), fill(g, 'rgba(70,60,60,.35)', 330, 76, 16, h);
    const window_ = (x, y, a, b) => { fill(g, '#efe9dc', x - 4, y - 4, a + 8, b + 8), fill(g, '#28333a', x, y, a, b), fill(g, '#3d6b58', x - a / 2 - 3, y, a / 2, b), fill(g, '#3d6b58', x + a + 3, y, a / 2, b); for (let i = 4; i < b; i += 5) fill(g, 'rgba(0,0,0,.25)', x - a / 2 - 3, y + i, a / 2, 1.5), fill(g, 'rgba(0,0,0,.25)', x + a + 3, y + i, a / 2, 1.5); };
    window_(60, 70, 36, 52), window_(210, 70, 36, 52), window_(400, 110, 34, 46);
    fill(g, '#cfc3a8', 190, 166, 52, 90), fill(g, '#3a4f4a', 196, 172, 40, 84), fill(g, '#1d2826', 201, 178, 13, 40), fill(g, '#1d2826', 218, 178, 13, 40), fill(g, 'rgba(0,0,0,.3)', 196, 172, 40, 5), fill(g, '#b9ae98', 186, 250, 60, 6);
    for (let i = 0; i < 40; i++) fill(g, `rgba(${i % 2 ? '90,70,50' : '255,250,235'},.10)`, (i * 97) % w, 40 + ((i * 53) % 190), 14 + ((i * 31) % 60), 6 + ((i * 17) % 34)); // plaster that has been mended
    fill(g, 'rgba(110,95,75,.35)', 0, 226, w, 30);
    // a bitter orange, pots, and a vine along the wall
    let s = 5;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647, leaves = (x, y, rx, ry, n, size) => { for (let i = 0; i < n * 5; i++) { // the light ones on top, to the sun
      const a = r() * 7, d = Math.sqrt(r()), dy = Math.sin(a) * d; (g.fillStyle = ['#16260f', '#22381a', '#31502a', '#4a6b34', '#71904c'][Math.min(4, Math.max(0, Math.floor(r() * 3 + (i / n / 5) * 2 - dy * 1.2)))]), g.beginPath(), g.ellipse(x + Math.cos(a) * d * rx * (0.8 + 0.3 * r()), y + dy * ry * (0.8 + 0.3 * r()), size * (0.25 + r() * 0.35), size * 0.22, r() * 3, 0, 7), g.fill();
    } };
    fill(g, 'rgba(60,50,50,.3)', 296, 150, 60, 106), fill(g, '#5b4634', 316, 168, 8, 88), leaves(320, 132, 50, 44, 420, 5);
    for (let i = 0; i < 16; i++) (g.fillStyle = '#df8118'), g.beginPath(), g.arc(280 + r() * 80, 105 + r() * 60, 2.6, 0, 7), g.fill();
    for (const x of [20, 46, 260, 420, 450]) fill(g, '#a9552f', x, 232, 17, 22), leaves(x + 8, 222, 13, 14, 40, 4);
    leaves(440, 84, 70, 10, 150, 4), fill(g, 'rgba(60,50,40,.25)', 0, h - 12, w, 12);
  },
};
function fill(g, c, x, y, w, h) { (g.fillStyle = c), g.fillRect(x, y, w, h); }
function text(g, s, x, y, size, c, most, face = FACE) { (g.font = `bold ${size}px ${face}`), (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.fillStyle = c), most ? g.fillText(s, x, y, most) : g.fillText(s, x, y); }

/** The sheet. Two bytes to a dot and half the size on small machines. */
export function prints(lean) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), k = lean ? 0.5 : 1;
  (canvas.width = 1024 * k), (canvas.height = 512 * k);
  if (g) for (const [name, [x, y, w, h]] of Object.entries(PRINT)) g.save(), g.scale(k, k), g.beginPath(), g.rect(x * 64, y * 64, w * 64, h * 64), g.clip(), g.translate(x * 64, y * 64), DRAW[name](g, w * 64, h * 64), g.restore();
  const t = new THREE.CanvasTexture(canvas);
  if (lean) t.type = THREE.UnsignedShort5551Type;
  t.anisotropy = lean ? 2 : 8;
  return t;
}
