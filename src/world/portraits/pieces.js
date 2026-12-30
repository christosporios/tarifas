// How a piece of the map gets the houses on it that were measured on photographs. Each city has a list of its corners, src/cities/<id>/portraits/index.js.
import { brought } from './brought.js';

/** Where a house stands on the map today: it was measured before tools/aside.mjs took houses out of the lanes, and goes along with all that stands before it. */
const today = (moved, piece, of = {}) => Object.fromEntries(Object.entries(of).map(([seed, p]) => { const by = moved[piece]?.[seed]; return [seed, by ? { ...p, at: [p.at[0] + by[0], p.at[1] + by[1]] } : p]; }));
/** A connection can go silent without breaking (src/files.js), and what one imports cannot be asked for a second time. */
export const SILENCE = 8e3;
/** What a file brings, or null if it does not come within `most` milliseconds. */
export async function soon(load, most) {
  let late;
  try { return await Promise.race([load(), new Promise((ok) => (late = setTimeout(ok, most, null)))]); } catch { return null; } finally { clearTimeout(late); }
}
/** The portraits on a piece of the map, by the number that the map has for the house. Without them the street has the houses it had before, so nothing may stop here, and nothing may wait for long. */
export const portraits = (all, moved) => async function portraitsOf(piece, corners = all, most = SILENCE) {
  const here = Object.entries(corners).filter(([, [pieces]]) => pieces.includes(piece));
  if (!here.length) return null;
  const found = (await Promise.all(here.map(([, [, load]]) => soon(load, most)))).map((m) => Object.fromEntries(Object.entries(m?.PORTRAITS || {}).map(([k, of]) => [k, today(moved, k, of)])));
  // what stands before a house may stand on the next piece already
  const street = found.flatMap((m) => Object.values(m)).flatMap((of) => Object.values(of)).filter((p) => p.street);
  // and a front can end on the next piece, where others would hang their signs on it
  const beside = found.flatMap((m) => Object.entries(m)).filter(([k]) => k !== piece).flatMap(([, of]) => Object.values(of));
  return Object.assign({}, ...found.map((m) => m[piece]), street.length && { street }, beside.length && { beside });
};
/** The same for the ground of a city (ground.js), which must not import its list: the bundler would put it into the program, and that would be another one with every new corner.
    own(): src/cities/<id>/portraits/index.js. list(): what the built game has in its place, or null. */
export function measured(own, list = brought, most = SILENCE) {
  let asked = null;
  return async function portraitsOf(piece) {
    if (!list) return (await own()).portraitsOf(piece);
    const began = performance.now(), all = await soon(() => (asked ??= list().catch(() => (asked = null))), most); // if it does not come, the next piece asks again
    return all && portraits(all.corners, all.moved)(piece, undefined, Math.max(0, most - (performance.now() - began)));
  };
}
