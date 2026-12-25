// Cabs on the small map of a city, for the front page, for whoever waits and for /admin. What it shows: `small` in the city's description. The pictures are in public/icons, made by tools/small-map.mjs.

/** Where to put the dots, in percent of the picture. Cabs too close to tell apart share a dot, with their number: everybody sets off from Syntagma. */
export function dots(cabs, box, near = 6) {
  const out = [], share = (m) => Math.min(99, Math.max(1, (m / box.size) * 100));
  for (const [x, z] of cabs) {
    const dot = { x: share(x - box.x), y: share(z - box.z), n: 1 };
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
/** Puts them on the map of a page of the game. */
export function put(map, cabs, small) {
  map.style.setProperty('--small', `url(${small.picture})`);
  map.innerHTML = dots(cabs, small).map((d) => `<i style="left:${d.x}%;top:${d.y}%">${d.n > 1 ? d.n : ''}</i>`).join('');
}
