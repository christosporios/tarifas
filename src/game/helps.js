// How often somebody may still ask «Πού στρίβω;»: five times in all, and each is for a whole ride (the owner's word of 31 December 2026; for two days it had been five a day). Whoever has a GPS may ask as often as they like, also while it is off.
// Kept in the browser, so that neither a reload, a new game nor a new day brings any back.
import { bought } from './bought.js';

export const MOST = 5;
const STORE = 'tarifas-helps';

function used() {
  try {
    const { day, n } = JSON.parse(localStorage.getItem(STORE)) || {};
    return !day && n > 0 ? n : 0; // with a day it is from when they were counted by the day: everybody began with five again
  } catch {
    return 0;
  }
}
/** How many are left. */
export const helps = () => (bought.has.has('gps') ? Infinity : Math.max(0, MOST - used()));
/** One of them is taken. False when there is none. */
export function help() {
  const left = helps();
  if (left === Infinity) return true;
  if (!left) return false;
  try {
    localStorage.setItem(STORE, JSON.stringify({ n: used() + 1 }));
  } catch {}
  return true;
}
