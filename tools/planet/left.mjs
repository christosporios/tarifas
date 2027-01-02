// What OpenStreetMap says of a street "on the left" or "from the left", put the way our map lies where they drive on the left (CITY.left, src/side.js): as in a mirror, so that whoever builds
// the map goes by one side only. And speeds in miles, as km/h in tens: 20 mph is the 30 of here, 30 mph the 50.
const other = (s) => s.replace(/left|right/g, (w) => (w === 'left' ? 'right' : 'left'));
/** The tags of anything, as they are in the mirror. */
export function mirrored(tags) {
  const out = {};
  for (const [k, v] of Object.entries(tags)) {
    const key = other(k), lanes = /(^|:)lanes(:|$)/.test(k) && v.includes('|') ? v.split('|').reverse().join('|') : v; // lanes are listed from the left
    out[key] = /^(turn|side|placement|parking|sidewalk|cycleway|destination)(:|$)/.test(k) && !/^(destination|parking:(left|right|both):(restriction|condition))/.test(k) ? other(lanes) : lanes;
  }
  return out;
}
export const metric = (v) => { const m = /^(\d+) ?mph$/.exec(v); return m ? String(Math.round((m[1] * 1.609) / 10) * 10) : v; };
