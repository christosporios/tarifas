// Who is at the wheel. No other player sees the driver, and passengers use the polite plural. Our server keeps the choice with the rest of what they have (saved.js), and how long each of the two has driven (record.js).
const STORE = 'tarifas-driver';
let woman = false;
try {
  woman = localStorage.getItem(STORE) === 'woman';
} catch {} // no storage: a man, as before

export const driver = {
  get woman() {
    return woman;
  },
  set woman(is) {
    woman = is;
    try {
      localStorage.setItem(STORE, is ? 'woman' : 'man');
    } catch {}
  },
};
/** Greek has a word for each of them. */
export const called = (him, her) => (woman ? her : him);
