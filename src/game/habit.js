// Whether the driver lights one by himself now and then (cab/smoke.js). Only this browser knows. Not in smoke.js: the first page has the switch too, and does without all that the cab needs.
const STORE = 'tarifas-smoking';
let alone = true;
try {
  alone = localStorage.getItem(STORE) !== 'asked';
} catch {} // no storage: as ever

export const habit = {
  get on() {
    return alone;
  },
  set on(is) {
    alone = is;
    try {
      localStorage.setItem(STORE, is ? 'alone' : 'asked');
    } catch {}
  },
};
