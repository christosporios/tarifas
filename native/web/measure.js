// The same in Chrome and in the program: waits for the game, puts the cab on Syntagma at the hour and in the weather of the trial, and counts. `trial` says what is wanted and hears what came of it.
// Chance is made the same for all, so that the same cars and people stand there.
{
  let s = 12345;
  Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  localStorage.setItem('tarifas-graphics', 'high'); // chosen: then it stays, with every pixel
}
globalThis.measure = async ({ hour = 13, rain = false, secs = 30, fill = 20, scale = 0, tell }) => {
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), say = (what, more) => tell(JSON.stringify({ what, at: Math.round(performance.now()), ...more }));
  while (!globalThis.dbg) await wait(50);
  const d = globalThis.dbg;
  say('built');
  while (!document.querySelector('.start.fit')) await wait(50);
  say('ready');
  d.start(false);
  await wait(500);
  d.fares.save = () => {};
  d.view.adapt = () => {}, d.view.due = () => true; // as many pictures as there can be, all of the same size
  d.weather.set(rain ? 'rain' : 'clear'), d.weather.snap(), (d.clock.hour = hour), d.clock.tick && (() => { const t = d.clock.tick.bind(d.clock); d.clock.tick = (...a) => { const r = t(...a); d.clock.hour = hour; return r; }; })();
  if (!rain) d.U.wet.value = 0;
  Object.defineProperty(d.gaze, 'yaw', { get: () => -0.25, set() {} }), Object.defineProperty(d.gaze, 'pitch', { get: () => 0.02, set() {} });
  if (scale) (d.view.pace.scale = scale), d.view.resize(); // fewer dots, which the game enlarges by itself
  const end = performance.now() + fill * 1000;
  while (performance.now() < end || d.city.pending) await wait(200);
  say('full', { squares: d.city.chunks.size, cars: d.traffic.cars.length, size: [d.view.current.width, d.view.current.height, d.renderer.domElement.width, d.renderer.domElement.height], scale: d.view.scale });
  const own = [], gaps = [];
  let last = 0, calls = 0, tri = 0;
  const tick = d.view.render.bind(d.view), frame = d.frame;
  let draw = 0;
  d.view.render = (...a) => { const t = performance.now(); tick(...a); draw += performance.now() - t; };
  d.renderer.setAnimationLoop((now) => { const t = performance.now(); frame(now); own.push(performance.now() - t); if (last) gaps.push(t - last); last = t; calls += d.renderer.info.render.calls; tri += d.renderer.info.render.triangles; });
  const from = performance.now();
  await wait(secs * 1000);
  const ms = performance.now() - from, n = own.length, at = (l, k) => +(l.sort((a, b) => a - b)[Math.floor(l.length * k)] ?? 0).toFixed(2);
  d.renderer.setAnimationLoop(frame);
  const r = { fps: +((n / ms) * 1000).toFixed(1), gap: at(gaps, 0.5), late: at(gaps, 0.99), own: +(own.reduce((a, b) => a + b, 0) / n).toFixed(2), draw: +(draw / n).toFixed(2), card: d.view.timer?.ms, calls: Math.round(calls / n), triangles: Math.round(tri / n), pictures: n };
  say('measured', r);
  return r;
};
