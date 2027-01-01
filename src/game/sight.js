// How much the driver sees at once: 0 as ever, 1 more, 2 more still. Only this browser knows. What it does is in view.js (`see`).
export const WIDTHS = [1, 1.15, 1.3]; // times the width of what one sees, and its height. Less than 1 would cut off the mirror
const STORE = 'tarifas-sight';
let wide = 0;
try {
  const kept = +localStorage.getItem(STORE);
  if (WIDTHS[kept]) wide = kept;
} catch {} // no storage: as ever

export const sight = {
  get wide() {
    return wide;
  },
  set wide(n) {
    wide = n;
    try {
      localStorage.setItem(STORE, n);
    } catch {}
  },
};
