// What is known about each house of London beside its outline: when it was built, what it is for, whether it is listed and whether its roof is pitched, from the lists that tools/london-data.py and tools/london-laser.py make.
// One number a house, in the order of the houses of a piece (`known` in tools/chunk-worker.mjs); src/cities/london/terrace.js reads it with told().
import fs from 'node:fs';
import path from 'node:path';
import * as G from '../geo.mjs';
import { ERAS, USES } from '../../src/cities/london/told.js';

const USE = [
  [USES.garage, /^(garages?|shed|carport|hut|container|kiosk|greenhouse|air_shaft|service)$/], [USES.works, /^(industrial|warehouse|hangar|train_station|construction|viaduct)$/],
  [USES.civic, /^(school|university|college|hospital|public|civic|government|kindergarten|museum)$/], [USES.office, /^(office|commercial)$/], [USES.shop, /^(retail|pub|supermarket)$/], [USES.hotel, /^hotel$/],
  [USES.flats, /^(apartments|flats|dormitory)$/], [USES.semi, /^(semidetached_house|detached|bungalow)$/], [USES.house, /^(house|terrace|residential)$/],
];
const eraOf = (year) => (year < 1837 ? ERAS.georgian : year < 1915 ? ERAS.victorian : year < 1945 ? ERAS.between : year < 1980 ? ERAS.postwar : ERAS.modern);

/** buildings: those of the map, which get `known`. tags(id): what the map says. measured: heights.json. within(x, z): the house at a place. */
export function known(buildings, { raw, tags, measured, within, log }) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(raw, f), 'utf8')), years = new Map(), grade = new Map();
  for (const [lat, lon, year] of read('ages.json')) { const b = within(G.toX(lon), G.toZ(lat)); if (b) years.set(b, [...(years.get(b) || []), year]); }
  // a listed building has its point in it, or a few metres beside it
  for (const [lat, lon, g] of read('listed.json')) {
    const x = G.toX(lon), z = G.toZ(lat);
    for (const [dx, dz] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const b = within(x + dx, z + dz); if (b) { grade.set(b, Math.min(g, grade.get(b) || 9)); break; } }
  }
  const sure = new G.Hash(60), eras = new Map();
  for (const [b, ys] of years) { const e = eraOf(ys.sort((p, q) => p - q)[ys.length >> 1]); eras.set(b, e), sure.insert(b.cx, b.cz, b.cx, b.cz, b); }
  const count = { said: 0, told: 0, listed: grade.size, pitched: 0 };
  for (const b of buildings) {
    const t = tags(b.id.split('+')[0]) || {}, year = parseInt(t.start_date), use = USE.find(([, r]) => r.test(t.building))?.[0] || (t.shop ? USES.shop : t.office ? USES.office : 0);
    let era = eras.get(b) || (year > 1000 && year < 2030 ? eraOf(year) : 0);
    if (era) count.said++;
    else {
      // as its neighbours of about its own size and height: the nearer, the more they count
      const votes = [0, 0, 0, 0, 0, 0];
      for (const o of sure.query(b.cx - 90, b.cz - 90, b.cx + 90, b.cz + 90)) {
        const d = Math.hypot(o.cx - b.cx, o.cz - b.cz), like = Math.max(o.area / b.area, b.area / o.area) * (1 + Math.abs(o.height - b.height) / 6);
        if (d < 90 && like < 4) votes[eras.get(o)] += 1 / ((d + 8) * like);
      }
      const most = Math.max(...votes);
      era = most > 0 ? votes.indexOf(most) : b.height > 24 || b.area > 1500 ? ERAS.modern : grade.has(b) ? ERAS.victorian : 0;
      if (era) count.told++;
    }
    const [mid, top] = measured?.[b.id] || [0, 0], pitched = /gabled|hipped|saltbox|gambrel/.test(t['roof:shape']) || (!/flat/.test(t['roof:shape']) && mid && b.area < 420 && top - mid > 1.1 && top - mid < 4);
    count.pitched += pitched ? 1 : 0;
    b.known = era + use * 10 + (grade.get(b) || 0) * 200 + (pitched ? 1000 : 0);
  }
  log('houses whose age is known', count.said, 'and that are taken to be as old as the next', count.told, 'of', buildings.length, 'listed', count.listed, 'with a pitched roof', count.pitched);
}
