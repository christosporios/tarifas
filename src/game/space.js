// How much room there is on a pavement or beside the cab, for whoever is put there and does not find a way of their own (brought.js).
const CAR = [2.12, 0.86]; // half a parked one, as in collide of src/cab/drive.js

/** Metres from the nearest wall, rail, tree, lamp, scooter, kiosk or car, at most `most`; 0 and less is inside of one. cars: those that are not parked, {x, z, h, len, hw}. */
export function room(city, x, z, cars = [], most = 1) {
  let least = most;
  const car = (cx, cz, h, [hl, hw]) => {
    const dx = x - cx, dz = z - cz, c = Math.cos(h), s = Math.sin(h), u = Math.abs(dx * c + dz * s) - hl, v = Math.abs(dz * c - dx * s) - hw;
    least = Math.min(least, u > 0 && v > 0 ? Math.hypot(u, v) : Math.max(u, v));
  };
  for (const c of city?.around(x, z, 170) ?? []) for (const W of [c.walls, c.rails]) for (const [ax, az, bx, bz] of W?.query(x - most, z - most, x + most, z + most) ?? []) { // the walls of a house belong to the square its middle is in
    const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    least = Math.min(least, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  for (const c of city?.around(x, z, 5) ?? []) {
    for (const S of [c.solid, c.d?.spots]) for (let k = 0; k < (S?.length ?? 0); k += 3) least = Math.min(least, Math.hypot(S[k] - x, S[k + 1] - z) - S[k + 2]);
    const P = c.d?.solid;
    for (let k = 0; k < (P?.length ?? 0); k += 3) if (Math.abs(P[k] - x) < 4 && Math.abs(P[k + 1] - z) < 4) car(P[k], P[k + 1], P[k + 2], CAR);
  }
  for (const m of cars) if (Math.hypot(m.x - x, m.z - z) < m.len / 2 + 2) car(m.x, m.z, m.h, [m.len / 2, m.hw ?? 0.9]);
  return least;
}
