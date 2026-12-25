// The lines of the buses and trolleys where we know which one calls at which stop: in Athens in the southern suburbs. In its centre a bus shows any line there is; there it shows one
// that really calls at the stops around the place where it comes from. Which one goes with its look, so that everybody in town reads the same on it.
import { ROADS } from '#here';

export const { lines: LINES } = ROADS;
export const FROM = 500; // looks from here on are such lines, those below it are for the rest
const NEAR = 250; // metres: lines that call as near as this may all come by

const NUMBERS = new Map(LINES.map((l, i) => [l.split(' ')[0], i])), wired = (i) => LINES[i].split(' ')[0].endsWith('*');

/** Where which of them call. list: stops.json of the sheet. */
export function calls(list) {
  return list.flatMap(([, , , x, z, , , said]) => {
    const lines = said.split(' ').map((n) => NUMBERS.get(n)).filter((i) => i !== undefined);
    return lines.length ? [{ x: x / 10, z: z / 10, lines }] : [];
  });
}
/** The look of a bus or a trolley that comes from here. stops: what `calls` found. */
export function lookOf(stops, x, z, trolley) {
  const all = [];
  for (const s of stops) {
    const lines = s.lines.filter((i) => wired(i) === trolley);
    if (lines.length) all.push({ far: Math.hypot(s.x - x, s.z - z), lines });
  }
  const reach = Math.max(NEAR, Math.min(...all.map((s) => s.far)));
  const here = [...new Set(all.filter((s) => s.far <= reach).flatMap((s) => s.lines))];
  return FROM + here[Math.floor(Math.random() * here.length)];
}
