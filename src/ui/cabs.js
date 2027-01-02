// Cabs on the small map of a city, for the front page, for whoever waits and for /admin. What it shows: `small` in the city's description. The pictures are in public/icons, made by tools/small-map.mjs.

/** Where to put the dots, in percent of the picture. Cabs too close to tell apart share a dot, with their number: everybody sets off from Syntagma. */
export function dots(cabs, box, near = 6) {
  const out = [], share = (m) => Math.min(99, Math.max(1, (m / box.size) * 100));
  for (const [x, z] of cabs) {
    const dot = { x: box.left ? 100 - share(x - box.x) : share(x - box.x), y: share(z - box.z), n: 1 };
    // a shared dot moves to the middle of its cabs, and may meet another one there
    for (let k; (k = out.findIndex((o) => Math.hypot(o.x - dot.x, o.y - dot.y) < near)) >= 0; ) {
      const [o] = out.splice(k, 1), n = o.n + dot.n;
      dot.x = (o.x * o.n + dot.x * dot.n) / n;
      dot.y = (o.y * o.n + dot.y * dot.n) / n;
      dot.n = n;
    }
    out.push(dot);
  }
  return out;
}
/** How wide a dot is where they grow with their cabs, in percent of the picture. */
const wide = (n) => (n > 1 ? 11.5 + 5.5 * Math.min(1, n / 80) : 7);
/** Moves them apart until none covers the number of another: the small ones give way to the big ones. */
export function apart(all) {
  const out = all.map((d) => ({ ...d, d: wide(d.n) }));
  for (let round = 0, met = true; met && round < 200; round++) {
    met = false;
    for (const [i, a] of out.entries()) for (const b of out.slice(i + 1)) {
      const x = b.x - a.x, y = b.y - a.y, far = Math.hypot(x, y), short = (a.d + b.d) / 2 - far;
      if (short < 0.1) continue;
      met = true;
      const [u, v] = far ? [x / far, y / far] : [1, 0], part = b.n / (a.n + b.n);
      for (const [o, by] of [[a, -short * part], [b, short * (1 - part)]]) (o.x = Math.min(99, Math.max(1, o.x + u * by))), (o.y = Math.min(99, Math.max(1, o.y + v * by)));
    }
  }
  return out;
}
/** Puts them on the map of a page of the game. grown: the more cabs, the bigger the dot, and none lies on another. */
export function put(map, cabs, small, grown) {
  map.style.setProperty('--small', `url(${small.picture})`);
  const all = dots(cabs, small);
  map.innerHTML = (grown ? apart(all) : all).map((d) => `<i style="left:${d.x}%;top:${d.y}%${d.d ? `;--d:${d.d}%` : ''}">${d.n > 1 ? d.n : ''}</i>`).join('');
}
