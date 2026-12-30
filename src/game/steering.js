// How sharply the cab answers whoever steers: 0 as ever, 1 softer, 2 softer still. Only this browser knows. What it does is in cab/drive.js (`wheel`).
const STORE = 'tarifas-steering', MOST = 2;
let soft = 0;
try {
  soft = Math.min(MOST, Math.max(0, Math.round(+localStorage.getItem(STORE)) || 0));
} catch {} // no storage: as ever

export const steering = {
  get soft() {
    return soft;
  },
  set soft(n) {
    soft = n;
    try {
      localStorage.setItem(STORE, n);
    } catch {}
  },
};
