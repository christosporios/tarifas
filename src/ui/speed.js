// How fast the cab goes, as a number over the street, for whoever cannot read the dial on a small screen. It is off until somebody switches it on in the menu. Only this browser knows.
const STORE = 'tarifas-speed';
let on = false;
try {
  on = localStorage.getItem(STORE) === 'on';
} catch {} // no storage: only the dial, as ever

export const speed = {
  get on() {
    return on;
  },
  set on(is) {
    on = is;
    try {
      localStorage.setItem(STORE, is ? 'on' : 'off');
    } catch {}
  },
};
