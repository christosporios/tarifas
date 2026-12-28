// Draws the last of a ride once more, picture by picture, and writes it down as a video. A slow phone needs longer for it, and the film is the same.
import { CITY } from '#here';
import { Output, Mp4OutputFormat, BufferTarget, EncodedVideoPacketSource, EncodedPacket, AudioBufferSource, canEncodeAudio } from 'mediabunny';
import { breathe } from '../breathe.js';
import { Springs } from '../cab/springs.js';
import { FPS } from './able.js';
import { LOOKS, Road, best, lips } from './plan.js';
import { Paint, letters } from './paint.js';
import { Route } from './route.js';

const LOADS = 6000; // milliseconds that the streets where it begins may take to come back
const KEY = 2 * FPS; // a whole picture every two seconds, so that one can jump to it
const AIM = 22; // milliseconds that the card may take for a picture of the street: half a minute of film is made in half a minute then
const COARSER = [0.85, 0.7]; // how finely the street is drawn where even the smallest film takes longer
const LETS_GO = 100; // milliseconds in which the card gives back what is no longer needed: an iPhone does that behind our back
const TURNS = 6; // pictures until the mirror and all the shadows have had their turn (view.js)
const STILL = 720; // how wide the picture is that stands for the film
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** The same cab for the camera. Ours stays where it is. */
function double(car) {
  return Object.assign(Object.create(Object.getPrototypeOf(car)), car, { quat: car.quat.clone(), pos: car.pos.clone(), lean: { p: 0, vp: 0, r: 0, vr: 0, y: 0, vy: 0 }, springs: new Springs(), kerbs: [0, 0], hits: [] });
}

/**
 * The pictures of a film. set: the game's (main.js). film: see plan.js. clip: { road, way, mark, paper, who, mood, meter }. sizes: for the encoder, the largest first (able.js).
 * show(canvas) gets the canvas it is painted on, done(share) hears how far it is. rest: { on, over() }: once it is on, the game gets its cab back after the picture that is being drawn, and the film goes on
 * from there when over() is. Returns { packets, config, ms, still, ... }: config is the size that was taken, ms is without the rests, and still will be one picture of it as a JPEG, or null.
 */
export async function shoot(set, film, clip, { sizes, show, done, rest, signal }) {
  const { view, people, city, cabin, weather, sky, U } = set, { camera } = view, FINE = view.q.film ?? 1, passenger = people.passenger, gl = view.renderer.getContext();
  let from = performance.now(), there = false;
  const road = new Road(clip.road), open = lips(film), cab = double(set.car), page = document.createElement('canvas');
  const { nav, pieces } = set.fares.g, route = film.map !== null && new Route(clip), packets = [];
  const small = document.createElement('canvas');
  let still = null, broken = null, clock = from, shot = null, talks = null, waited = 0;
  const video = new VideoEncoder({ output: (chunk, meta) => packets.push([EncodedPacket.fromEncodedChunk(chunk), meta]), error: (e) => (broken = e) });
  const check = () => {
    signal.throwIfAborted();
    if (broken) throw broken;
  };
  const place = (t) => {
    const { cars, time, ...pose } = road.at(film.at(t));
    Object.assign(cab, pose);
    return { cars, time };
  };
  /** One picture of the street, `dt` seconds after the last one. asked: the passenger looks at the driver, as whoever begins to speak does. */
  const draw = (t, dt, asked = false) => {
    const { cars, time } = place(t), look = LOOKS[shot.is], voice = open[Math.round(t * FPS)] || 0;
    clock += dt * 1000;
    U.time.value = clock / 1000;
    cab.settle(dt);
    cab.gaze = cab.h - look.yaw;
    city.update(cab.x, cab.z, dt, 1);
    set.signals.update(time, cab.x, cab.z);
    set.glints.update(time);
    people.update(dt, cab, weather.rain);
    people.setRider(clip.who, -cab.lateral, set.winter);
    passenger.update(dt, { voice, heard: asked || talks?.who === 'd', mood: clip.mood, accel: cab.accel, lateral: cab.lateral, seat: cab.springs.seat });
    weather.update(dt, cab, sky);
    sky.set(set.clock.hour, weather.cover);
    view.renderer.toneMappingExposure *= look.gain;
    set.look(dt, clock, cab, look);
    set.traffic.show(cars, dt, cab);
    set.sunlight();
    set.info.reset();
    view.render(dt, set.mirror);
  };
  const lens = () => {
    for (const c of [camera, view.cabinCamera]) (c.aspect = 9 / 16), (c.fov = LOOKS[shot.is].fov), c.updateProjectionMatrix();
  };
  const turns = (t, dt, asked) => {
    for (let k = TURNS; k; k--) draw(t, dt, asked);
  };
  /** What the pictures so far were made in goes, before the next ones get theirs or a street is loaded: a phone has no room for both. */
  const empty = async () => {
    if (view.rests) return;
    view.rest(true);
    gl.finish();
    await nap(LETS_GO);
  };
  const size = async ({ config: { width, height }, fine }) => {
    await empty();
    view.shoot([width, height], fine);
    view.rest(false);
    lens();
  };
  /** Milliseconds for a picture, once the card has really drawn it: reading one dot of it waits for that. */
  const time = () => {
    const dot = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    dot();
    const t0 = performance.now();
    turns(0, 0.001);
    dot();
    return (performance.now() - t0) / TURNS;
  };
  /** The largest film that this card draws in good time, and if there is none the smallest one, with a coarser street as long as that helps. A computer that takes 40 ms for the game's
      picture took 74 for one of 1080 by 1920: more than a minute for half a minute (25 Dec 2026). */
  const fit = async () => {
    let last = null;
    for (const way of [...sizes.map((config) => ({ config, fine: FINE })), ...COARSER.filter((fine) => fine < FINE * 0.9).map((fine) => ({ config: sizes.at(-1), fine }))]) {
      await breathe();
      if (last) await size(way);
      check();
      way.each = time();
      if (way.fine < FINE && way.each > last.each * 0.93) return await size(last), turns(0, 0.001), last; // something else holds it up
      last = way;
      if (way.each <= AIM) break;
    }
    return last;
  };
  // the streets on the map at the end: they come while the rest is drawn, and without some of them it is still a map
  const streets = route && Promise.all([pieces.hold('film', route.streets).catch(() => {}), CITY.coast().catch(() => {})]);
  /** The cab in the streets where it is at t, with the passenger, who has got out by now. */
  const stage = async (t, way) => {
    there = true;
    await empty();
    cabin.drawMeter(clip.meter[0] ?? 1.8, clip.meter[1], true);
    place(t), cab.settle(1);
    people.setRider(clip.who, 0, set.winter);
    let stand = false; // the famous buildings there: they go when the cab has gone
    city.landmarks.stand(cab, city.q.skyline).then(() => (stand = true));
    for (const end = performance.now() + LOADS; performance.now() < end; await nap()) {
      check();
      city.update(cab.x, cab.z, 0.03, 3);
      passenger.update(0, {});
      if (!passenger.work && city.pending < 3 && stand) break;
    }
    await size(way);
    check();
    turns(t, 1, true); // eyes get used to the light at once
  };
  /** All as the game had it, and the picture is there again before its next one (tick in main.js). */
  const leave = () => {
    if (!there) return;
    there = false;
    people.setRider(set.fares.ride?.p ?? null);
    if (!set.fares.ride) cabin.drawMeter(0, 1, false);
    view.rest(true);
    view.shoot(null);
  };
  try {
    shot = film.shots[0];
    await letters();
    const g = Object.assign(page, { width: 360, height: 640 }).getContext('2d', { alpha: false });
    let way = { config: sizes.at(-1), fine: FINE, each: 0 };
    if (film.map !== 0) {
      await stage(0, { config: sizes[0], fine: FINE });
      g.drawImage(set.canvas, 0, 0, 360, 640); // something to look at while it finds out how large the film can be
      show(page);
      way = await fit();
    }
    const { config, fine, each } = way, { width: W, height: H } = config, paint = new Paint([W, H], clip.paper);
    Object.assign(page, { width: W, height: H });
    show(page);
    video.configure(config);
    for (let i = 0, n = Math.round(film.secs * FPS); i < n; i++) {
      const t = i / FPS, next = film.shots.findLast((s) => s.from <= t), street = t < (film.map ?? film.end);
      if (rest.on) {
        const since = performance.now();
        leave();
        await rest.over();
        check();
        if (street) await stage(t, way);
        from += performance.now() - since;
      }
      if (street) {
        talks = film.says.find((s) => t >= s.from && t < s.to);
        if (next !== shot) {
          (shot = next), lens();
          draw(t, 1);
          if (view.rebuild) turns(t, 0.001); // nothing of the picture before shows through
        }
        draw(t, i ? 1 / FPS : 0);
        g.drawImage(set.canvas, 0, 0, W, H);
      } else {
        leave(); // the map and the receipt need none of it
        if (route && !paint.map) paint.unfold(route, nav, (await Promise.race([streets, nap(LOADS)]))?.[1]?.SEA);
      }
      paint.over(g, t, film);
      if (!still && t >= best(film)) {
        Object.assign(small, { width: STILL, height: (STILL * 16) / 9 }).getContext('2d').drawImage(page, 0, 0, small.width, small.height);
        still = new Promise((ok) => small.toBlob(ok, 'image/jpeg', 0.85));
      }
      const frame = new VideoFrame(page, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      video.encode(frame, { keyFrame: i % KEY === 0 });
      frame.close();
      done((i + 1) / n);
      await breathe(); // a timer after each picture would cost 4 ms, and a second once somebody looks at another tab
      const full = performance.now();
      while (video.encodeQueueSize > 3) await nap(), check(); // an encoder that stands still must not keep whoever has closed the page
      waited += performance.now() - full;
      check();
    }
    await Promise.race([video.flush(), new Promise((_, no) => signal.addEventListener('abort', () => no(signal.reason), { once: true }))]);
    check();
    return { packets, config, still, fine, each: Math.round(each), waited: Math.round(waited), ms: Math.round(performance.now() - from), pictures: Math.round(film.secs * FPS), bare: paint.bare };
  } finally {
    if (video.state !== 'closed') video.close();
    leave();
    if (route) pieces.hold('film', null);
  }
}

/** Pictures and sound in one file. */
export async function join(packets, sound, codec) {
  if (!(await canEncodeAudio('aac'))) (await import('@mediabunny/aac-encoder')).registerAacEncoder(); // iPhones before iOS 26
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const video = new EncodedVideoPacketSource(codec), audio = new AudioBufferSource({ codec: 'aac', bitrate: 128e3 });
  out.addVideoTrack(video, { frameRate: FPS });
  out.addAudioTrack(audio);
  await out.start();
  await audio.add(sound);
  audio.close();
  for (const [packet, meta] of packets) await video.add(packet, meta);
  video.close();
  await out.finalize();
  return new File([out.target.buffer], 'tarifas.mp4', { type: 'video/mp4' });
}
