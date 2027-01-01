// The cars in the outer lanes of Μεγάλου Αλεξάνδρου: that they are there, on both sides and with gaps, and out of the way of everybody else.
import assert from 'node:assert/strict';
import { test } from 'node:test';

process.env.CITY_ID = 'thessaloniki'; // before anything asks which city it is: every test file is a process of its own
const [{ open, Town, whole }, { ours, stretch }, { PLACE }, { CHUNK, X0, Z0 }, { Checks, SPOTS }] = await Promise.all(['tools/halfup.mjs', 'tools/illegal.mjs', 'tools/cities/index.mjs', 'tools/geo.mjs', 'src/game/check.js'].map((f) => import(`../../../${f}`)));
const nav = whole(), streets = PLACE.illegal.flatMap((s) => stretch(nav, s)), AGAIN = 'CITY_ID=thessaloniki node tools/illegal.mjs', all = [];
for (const [k, [file]] of new Town().files) {
  const S = open(file).s.cars || [], [i, j] = k.split('_').map(Number);
  for (let q = 0; q < S.length; q += 4) if (ours(S[q + 3])) all.push([X0 + i * CHUNK + S[q] / 50, Z0 + j * CHUNK + S[q + 1] / 50]);
}
/** Which street one stands in, how far along, and how far to the right of its middle. */
const at = ([x, z]) => { const { e, s } = nav.nearest(x, z, 12, (o) => streets.includes(o)), [mx, mz, dx, dz] = nav.at(e, s); return { e, s, off: (z - mz) * dx - (x - mx) * dz }; };

test('they stand in both outer lanes, and leave those between to the traffic', () => {
  assert.ok(streets.length >= 8 && all.length > 40, `${all.length} cars in ${streets.length} streets: ${AGAIN}`);
  const found = all.map(at), right = found.filter((c) => c.off > 0).length;
  assert.ok(right > 12 && all.length - right > 12, `${right} of ${all.length} on the right`);
  for (const e of streets) assert.equal(e.fwd.length, 4, AGAIN);
  for (const { e, off } of found) for (const lane of e.fwd) assert.ok(Math.abs(off - lane) > 2.5, `one stands ${off} m from the middle, and a lane is at ${lane}`);
});
test('there are gaps for a cab in every row, and none stands before the lights or at a bus stop', () => {
  for (const side of [1, -1]) {
    const row = all.filter((c) => at(c).off * side > 0).sort((a, b) => a[1] - b[1]);
    const gaps = row.slice(1).filter(([x, z], k) => Math.hypot(x - row[k][0], z - row[k][1]) > 4.7 + 8).length;
    assert.ok(gaps >= 5, `${gaps} gaps`);
    for (const [k, [x, z]] of row.slice(1).entries()) assert.ok(Math.hypot(x - row[k][0], z - row[k][1]) > 4.7, `two in one place at ${x}, ${z}`);
  }
  for (const { e, s, off } of all.map(at)) {
    const line = e.stop?.[1]?.s;
    assert.ok(!line || s < line - 12 || s > line + 12, `${s} m along, and the lights are at ${line}`);
    if (off > 0) for (const h of nav.halts.get(e.i) || []) assert.ok(Math.abs(h.s - s) > 11, 'one stands at a bus stop');
  }
});
test('no alcohol test is held between them', () => {
  const checks = new Checks(nav);
  for (const n of SPOTS.keys()) assert.ok(!streets.includes(checks.place(0, n, 0, 0)?.e), `${SPOTS[n]}`);
});
