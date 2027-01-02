// Tells the log when the cab, or the street beside it, moves further than it can have driven. How far and how fast, and not where.
{
  const first = globalThis.picture, waits = { n: 0, ms: 0, all: 0 };
  const draw = (now) => { const w = host.waited(), t = host.uptime(), back = first(now); waits.n++, (waits.ms += host.waited() - w), (waits.all += host.uptime() - t); return back; };
  // how finely it draws, and how much there is around: a rate that falls has to do with one of them, or with neither
  setInterval(() => { const d = globalThis.dbg; if (d?.licence?.started) host.log(`[street] scale ${d.view.scale.toFixed(2)}, every ${d.view.pace.every}, card ${(d.view.timer?.ms.all ?? 0).toFixed(1)} ms and ${(d.view.timer?.ms.dots ?? 0).toFixed(1)} for the pixels, a picture ${(d.view.pace.last.at(-1) ?? 0).toFixed(1)}, our own code ${(d.view.pace.ours.at(-1) ?? 0).toFixed(1)} (${(waits.all / waits.n).toFixed(1)} with ${(waits.ms / waits.n).toFixed(1)} of waiting for the drawing), the screen taken for ${d.view.pace.screen.toFixed(1)}${d.view.pace.check ? ', on trial' : ''}, ${d.renderer.info.render.calls} draws, ${d.traffic.cars.length} cars, ${d.city.chunks.size} squares, ${Math.abs(d.car.v * 3.6).toFixed(0)} km/h`), Object.assign(waits, { n: 0, ms: 0, all: 0 }); }, 10000);
  // the game itself puts a cab that is stuck for 25 s somewhere else (src/game/tips.js), and that looks like a fault to whoever did not read the line about it
  const wait = setInterval(() => { const r = globalThis.dbg?.record; if (!r) return; clearInterval(wait); const note = r.note; r.note = function (what, more) { if (what === 'freed') host.log(`[freed] by ${more.by}, ${more.free ? 'put on a street' : 'no room found'}, after ${more.secs ?? 0} s`); return note.apply(this, arguments); }; }, 500);
  setInterval(() => {
    const d = globalThis.dbg;
    if (!d?.licence?.started) return;
    const { memory, programs } = d.renderer.info;
    let things = 0;
    d.scene.traverse(() => things++);
    host.log(`[grown] the game knows of ${memory.geometries} shapes, ${memory.textures} textures, ${programs?.length} programs, ${things} things in the street, ${d.city.chunks.size} squares, ${document.getElementsByTagName?.('*').length ?? 0} elements`);
  }, 60000);
  let was = null, cars = new Map(), told = -1e9, more = 0;
  const say = (now, text) => { if (now - told < 1000) return void more++; host.log(`[jump] ${text}${more ? `; ${more} more since the last` : ''}`), (told = now), (more = 0); };
  globalThis.picture = (now) => {
    const back = draw(now), d = globalThis.dbg, car = d?.car;
    if (!car || !d.licence?.started) return (was = null), back;
    const at = { x: car.x, z: car.z, v: Math.abs(car.v), h: car.h, now }, near = new Map();
    // the game never lets more than 0.06 s go by in one picture; a knock may add some
    if (was) {
      const far = Math.hypot(at.x - was.x, at.z - was.z), can = Math.max(at.v, was.v) * 0.12 + 0.6, turn = Math.abs(Math.atan2(Math.sin(at.h - was.h), Math.cos(at.h - was.h)));
      if (far > can || turn > 0.5) say(now, `the cab: ${far.toFixed(1)} m and ${turn.toFixed(2)} rad in a picture of ${Math.round(now - was.now)} ms, at ${(was.v * 3.6).toFixed(0)} then ${(at.v * 3.6).toFixed(0)} km/h, hits ${car.hits.map((h) => `${h.kind} ${h.force.toFixed(1)}`).join() || 'none'}`);
    }
    let n = 0, most = 0;
    for (const c of d.traffic?.cars ?? []) if (Math.hypot(c.x - at.x, c.z - at.z) < 40) {
      near.set(c, [c.x, c.z]);
      const p = cars.get(c), far = p && was ? Math.hypot(c.x - p[0], c.z - p[1]) : 0;
      if (far > 4 && far > 25 * 0.12) n++, (most = Math.max(most, far));
    }
    if (n) say(now, `${n} cars near it, the furthest ${most.toFixed(1)} m, in a picture of ${Math.round(now - was.now)} ms`);
    (cars = near), (was = at);
    return back;
  };
}
