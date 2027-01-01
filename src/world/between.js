// In a file of its own, because the page asks this and must not load where all the rails are (dividers.js): that is for the workers.
/** Is one of these rails (as in city.js) between two places? */
export function between(all, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  for (const [cx, cz, ex, ez] of all.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz))) {
    const side = (px, pz) => dx * (pz - az) - dz * (px - ax), over = (px, pz) => (ex - cx) * (pz - cz) - (ez - cz) * (px - cx);
    if (side(cx, cz) * side(ex, ez) < 0 && over(ax, az) * over(bx, bz) < 0) return true;
  }
  return false;
}

const STEP = 12, LOW = 1.3; // metres: how long a part of the line we ask about at once, as large as the squares the walls lie in; and what is no higher than this above the lower end is a fence, not a house
/** Does a house stand between two places? all: the walls of each piece of the city, [x, z, x, z, how high it reaches]. Whoever is seen over a low house is seen. */
export function covered(all, ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, n = Math.ceil(Math.hypot(dx, dz) / STEP), low = Math.min(ay, by) + LOW;
  for (let k = 0; k < n; k++) {
    const x = ax + (dx * k) / n, z = az + (dz * k) / n, u = x + dx / n, v = z + dz / n;
    for (const walls of all)
      for (const w of walls.query(Math.min(x, u), Math.min(z, v), Math.max(x, u), Math.max(z, v))) {
        if (w[4] < low) continue;
        const ex = w[2] - w[0], ez = w[3] - w[1], den = dx * ez - dz * ex;
        if (Math.abs(den) < 1e-6) continue;
        const t = ((w[0] - ax) * ez - (w[1] - az) * ex) / den, s = ((w[0] - ax) * dz - (w[1] - az) * dx) / den;
        if (t > 0 && t < 1 && s >= 0 && s <= 1 && ay + dy * t < w[4]) return true;
      }
  }
  return false;
}
