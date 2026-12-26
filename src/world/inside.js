// Shops that one sees right into, because the place is known for what is in there: not a picture behind a window (rooms.js), but a room as deep as it is, open to the street.
// Which shops, and all that stands in them, belongs to a city: `rooms` of a part drawn by hand (`sites` in src/cities/<id>/ground.js), a list of
//   { name: as the map calls the shop, x, z: a place at its front, in metres of the world, wide, deep, high: in metres, wall, floor: colours,
//     furnish(P, L, s, want, flat, fine): builds and writes, as `marquee` in cinema.js, glows(s): its lamps, [u, o, v, how far they reach, r, g, b], spots: what stands outside and is in
//     the way, [u, o, how wide] }
// In `s`: y, the floor, and rise(u, o), how much higher the pavement lies there; at, r, n, u0, u1 as for every front.
// A room takes whole bays of its wall, so that the windows to either side stay whole.

const NEAR = 1.5; // metres from the place on the map to its wall

/** The room behind wall i of a house, and which bays it opens, as `recess` in houses.js says it of an arcade; nothing for every other wall. ring: the outline, w: the plan of the wall. */
export function shopIn(rooms, ring, i, w, ox, oz) {
  if (!rooms.length || w.flag !== 1) return null;
  const A = ring[i], B = ring[(i + 1) % ring.length], len = Math.hypot(A[0] - B[0], A[1] - B[1]), r = [(A[0] - B[0]) / len, (A[1] - B[1]) / len], bay = len / w.n;
  for (const room of rooms) {
    const x = room.x - ox - B[0], z = room.z - oz - B[1], u = x * r[0] + z * r[1];
    if (u < 0 || u > len || Math.abs(x * r[1] - z * r[0]) > NEAR) continue;
    const many = Math.max(1, Math.min(w.n, Math.round(room.wide / bay))), door = w.door - 1;
    let k0 = -1, least = 1e9;
    for (let k = 0; k + many <= w.n; k++) { // the door to the flats stays where it is
      const d = Math.abs((k + many / 2) * bay - u);
      if (d < least && !(door >= k && door < k + many)) (least = d), (k0 = k);
    }
    if (k0 >= 0) return { kind: 'room', room, k0, k1: k0 + many, deep: room.deep, high: room.high };
  }
  return null;
}
