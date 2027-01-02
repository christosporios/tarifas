import * as THREE from 'three';
import './turned.js';
import { CITY, ROADS } from '#here';
import { LOOK } from '#look';
import { remember } from './cities/signs.js';
import { NEW } from './look.js';
import { ambient } from './world/ambient.js';
import { cascades, makeMaterials, U } from './world/materials.js';
import { Sky } from './world/sky.js';
import { City } from './world/city.js';
import { ended } from './world/hills-shape.js';
import { Headlights } from './world/headlights.js';
import { Weather } from './world/weather.js';
import { snow } from './world/snow.js';
import { Signals } from './world/signals.js';
import { Gleam } from './world/gleam.js';
import { Glints } from './world/glints.js';
import { Landmarks } from './world/landmarks.js';
import { addMetro } from './world/metro.js';
import { Trams } from './actors/trams.js';
import { View } from './view.js';
import { Handbrake, Pedal } from './cab/brakes.js';
import { Cabin, EYE } from './cab/cabin.js';
import { MELTS } from './cab/glass.js';
import * as flesh from './cab/flesh.js';
import { driver } from './game/driver.js';
import { Car } from './cab/drive.js';
import { Aid, RIDES } from './cab/aid.js';
import { Dents } from './game/dents.js';
import { Turning } from './cab/turning.js';
import { CELL, CENTRE, DYTIKA, SOUTH } from '../tools/geo.mjs';
import { Dytika, heads, South } from './south.js';
import { away as southward, westward } from './game/south.js';
import { Nav } from './game/nav.js';
import { Pieces } from './game/pieces.js';
import { PRICES, bought, called } from './game/bought.js';
import { garage } from './game/garage.js';
import { TALK } from '#talk';
import { Fares } from './game/fares.js';
import { Shouts } from './game/shouts.js';
import { status } from './game/talk.js';
import { able } from './clip/able.js';
import { FREE, LOUDEST, Sound, USUAL_VOLUME, castFor } from './game/audio.js';
import { FIRST_CARS, paintOf, TAXI, Vehicles } from './actors/vehicles.js';
import { Traffic } from './actors/traffic.js';
import { DRAWN, Others } from './actors/others.js';
import { People } from './actors/people.js';
import { GAVE_UP, TOO_MUCH } from './ui/graphics.js';
import { Atlas, KINDS } from './ui/atlas.js';
import { Held } from './ui/held.js';
import { stay } from './ui/stay.js';
import { hear, keyFor, moved } from './ui/keys.js';
import { leaving } from './going.js';
import { Hud, PaperMap } from './ui/hud.js';
import { Door } from './ui/door.js';
import { APPLE, BELOW, choose, chosen, CONSOLE, earn, EDGES, FEW, FILMS, found, goesOn, half, HANDS, holds, LEAN, LEVEL, LEVELS, LIGHT, lower, meant, noFilm, PROVED, REAL_CARS, restart, restarted, shed, SMALL, spent, TRIAL, WHY, without, yields } from './level.js';
import { joined } from './cab/joined.js';
import { lighter } from './world/lean.js';
import { TOUCH, Touch, hold } from './ui/touch.js';
import { fill, listen, resume, settle } from './ui/whole.js';
import * as gears from './cab/gears.js';
import { Pad } from './ui/pad.js';
import { buy } from './ui/pay.js';
import { Clock } from './game/clock.js';
import { snowy } from './game/season.js';
import { HINT } from './game/coffee.js';
import { Garages, WAY } from './game/garages.js';
import { Salons } from './game/salons.js';
import { Petrol } from './game/petrol.js';
import { Licence } from './game/licence.js';
import { identify } from './game/line.js';
import { OnAir } from './game/onair.js';
import { First } from './game/first.js';
import { Flash } from './game/flash.js';
import { BOTH } from './game/flow.js';
import { Follow, lull } from './game/follow.js';
import { Last, recall, revive } from './game/last.js';
import { Livelier } from './game/livelier.js';
import { here } from './game/room.js';
import { Tips } from './game/tips.js';
import { Newer, quiet } from './game/newer.js';
import { Updates, brought, gifts } from './game/updates.js';
import { Top } from './game/top.js';
import { Mates } from './game/mates.js';
import { Shop } from './game/shop.js';
import { Streets } from './game/streets.js';
import { allowed } from './allow.js';
import { Record } from './game/record.js';
import { inFront } from './game/guests.js';
import { Moves } from './game/moves.js';
import { Save } from './game/save.js';
import { sight, WIDTHS } from './game/sight.js';
import { steering } from './game/steering.js';
import { terse } from './picture/terse.js';
import { OURS, Soon } from './picture/soon.js';
import { Ahead, ENOUGH, MOST } from './picture/ahead.js';
import { BEFORE, Costs, SLOW, told } from './picture/costs.js';
import { onlySeen } from './picture/seen.js';
import { ahead, AWAY, BEHIND, done, foremost, handEarly, make, mend, SLOWLY, sooner, steps, warmUp } from './warm.js';
import { breathe, hushed, inSteps } from './breathe.js';
import { arriving, early, load, sure } from './files.js';
import { MBPS, PHOTOS } from './world/photo.js';
import { Street } from './street/index.js';
import { STANDS } from './game/stands.js';
import { Smoke } from './cab/smoke.js'; // smoking
import { Dial } from './cab/dial.js';
import { Freddo } from './cab/freddo.js';
import { Moutza } from './cab/moutza.js';
import { Cross } from './cab/cross.js';
import { Better } from './cab/better.js';
import { Inside } from './cab/inside.js';
import { Own } from './cab/own.js';
import { observe } from './stood.js';
import { called as shaderOf, refusal, watch as timed } from './made.js';
import { turn } from './side.js';

const DEBUG = import.meta.env.DEV || !!process.env.NEXT_PUBLIC_DEBUG; // window.dbg, for the tests
const params = new URLSearchParams(location.search);
const ALONE = (DEBUG && params.has('alone')) || !!window.trying; // for tests, and for who only tries the first ride (trying.js): no city server, no other players
const DATE = (DEBUG && Date.parse(params.get('date') + '+02:00')) || undefined; // for tests, with ?alone: ?date=2026-12-31T23:59:40
const Q = LEVELS[LEVEL];
try { localStorage.removeItem('tarifas-helps'); } catch {} // how often they had asked «Πού στρίβω;», which was counted until 1 January 2027

// all at once, and not each when its turn comes: first what the most has to be made of, and last what one can drive without
early(['pieces/first.json', 'pieces/landmarks.json', ...['height.bin', 'index.json', 'cover.bin', 'rail.json'].map((f) => 'map/' + f), flesh.SHAPE, ...FIRST_CARS, ...(NEW ? PHOTOS : []), 'pieces/far.json', 'pieces/far.bin']);
flesh.soon(HANDS ? driver.woman : null);
const hand = flesh.arrives(); // also for who drives with the hands of before: other drivers may put theirs out of the window
hand.catch(() => {}); // heard further down

const stats = { ms: 16, page: 0, card: 0, dots: 0, draw: 0, calls: 0, triangles: 0 }, record = new Record(stats); // first of all, so that it hears of it when the rest does not start
const root = document.getElementById('ui');
let stage = 'cabin'; // what the start is waiting for ...
const took = { ...(MBPS < 1e6 && { mbps: +MBPS.toFixed(1) }) }; // ... and how many ms each of them has taken
let since = performance.now();
const stood = observe(), built = {};
const next = (to) => ((took[stage] = Math.round(performance.now() - since)), (since = performance.now()), (stage = to), stood.next(to), record.alive());
const silent = () => arriving.turns && { silent: arriving.turns };
record.look = () => ({ stage, ...silent(), ...stood.tell() }); // whoever leaves before there is a game: where it stood
record.loads = () => ({ files: arriving.names });
const looks = setInterval(() => record.step() || clearInterval(looks), 2e3);
const hud = new Hud(root);
let helm = () => {}; // until there is a shift nobody steers. Whoever presses a button of their controller while the page loads is heard before what this says further down
hear();
const pad = (hud.pad = new Pad({ used: () => (record.input = performance.now()), first: (what) => (record.note('pad', what), helm()) })); // it works in the menu already
const was = recall(); // the shift to go back to, if there is one
hud.onUse = (what) => (what === 'sale deal' ? record.note('less', { opened: true }) : record.use(what));
hud.onPress = (fit) => {
  if (!fit && !ALONE) identify();
  record.note('press', { early: !fit });
};
const follow = new Follow(record, (on) => hud.follow(on));
hud.follows = !follow.opened;
const updates = new Updates(record, (what) => hud.update(what), !!was);
const top = new Top(record, (text, secs) => hud.toast(text, secs));
const mates = new Mates(record, (text, secs) => hud.toast(text, secs));
record.onFriends = (news) => updates.tell(brought(news));
hud.onRead = (ids) => updates.read(ids);
hud.onUpdate = () => {
  const { late, sells } = updates.on || {};
  updates.open();
  if (late) last.keep(), restart('update'); // the shift goes on from the menu
  if (sells) browse([hud.tk, 'gift']); // the line itself is gone by now
};
hud.onFollows = () => follow.seen('load');
hud.onFollow = (at) => follow.open(at);
hud.menu((again) => enter(again), was);
if (goesOn) void hud.mn.press(true);
let onWay = () => !!hud.mn?.going; // on the road or in the queue, or on the way there
// what they have, of which our server keeps the copy that counts. If that is another one than here, the page has read the wrong one and starts over: hardly ever, and before anybody drives
const save = new Save({ still: () => !!hud.mn, onTake: (why) => restart(why, onWay()), onMoved: () => restart('moved'), onGive: gives });
/** Things for the cab, from us. */
function gives(ids) { const fresh = bought.given(ids); garage.given(fresh); if (fresh.length) hud.toast(`Καινούργιο στο ταξί σας: ${fresh.map(called).join(', ')}`, 6); }
void save.begin();
hud.moves = new Moves(save);
/** Somebody chooses the graphics, or leaves them to us again. What stands in the streets is made for one level: for another the page starts over, and they go on where they were. */
const picture = { hold: () => false, keep() {} }; // hold(on): the level stays as it is, only from now on with all that belongs to it, or again with as much as goes. keep(): the shift, as it is now. Both further down, once there is a game
hud.onGraphics = (to) => {
  if (!choose(to)) return;
  record.note('graphics', { to: to ?? 'auto', was: LEVEL });
  if ((to ? to === LEVEL : found()) && picture.hold(!!to)) return;
  picture.keep();
  record.goesOn();
  restart('graphics', onWay());
};
listen(() => record.use('full screen'));
// what the menu says depends on whether they will talk, and the city takes a while to load. Whoever brings a pass will, and hands it in after that
if (/[?&](k|pay|code)=/.test(location.search)) hud.talks({ think: true });
else void status().then((v) => v && hud.talks(v));

const clock = new Clock(undefined, DATE); // the city's: the hour, the weather, the traffic lights and the date
hud.onTime = (now) => DATE || clock.heard(now);
snow.on = snowy(clock.now);

/** How much of the start is behind us: what has come down, the streets nearby, and the graphics card. Each by about as long as it takes. */
const share = () => 0.35 * arriving.share + 0.03 * Math.min(5, Object.keys(took).length) + 0.1 * nearby + 0.4 * steps.share;
let nearby = 0;
const meter = setInterval(() => hud.progress(Math.min(0.99, share())), 200);

let canvas = document.getElementById('view');
/** The page cannot become a game: it says so, and nothing further down runs. */
const stuck = (why, where, e) => (record.fault(where, e), hud.broken(why), new Promise(() => {}));
const got = (loading) => loading.catch((e) => stuck('net', 'loading', e));
/** The streets where the shift begins: in the middle of the city, or where it stopped. */
const { start: FIRST } = ROADS, nav = new Nav(), pieces = new Pieces(nav);
pieces.onMissed = (e) => record.fault('loading', e);
/** Nothing stops a cab where the map ends, and out there no street would ever load: such a shift goes on from the last streets, on the way back into town. */
const M = 250, nearIn = ({ x0, z0, nx, nz }, x, z) => ({ x: Math.min(Math.max(x, x0 + M), x0 + (nx - 1) * CELL - M), z: Math.min(Math.max(z, z0 + M), z0 + (nz - 1) * CELL - M) });
const inTown = ({ x, z }) => {
  const [at] = [CENTRE, SOUTH, DYTIKA].filter(Boolean).map((s) => nearIn(s, x, z)).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)), there = at.x === x && at.z === z;
  return { ...at, side: !there ? 1500 : SMALL ? 500 : 700 }; // how far the side streets come before one can drive: a strong computer shows more of the city
};
const inside = (x, z) => { const at = inTown({ x, z }); return at.x === x && at.z === z; };
const start = inTown(was?.spot || FIRST), streets = pieces.begin(start, was?.spot?.ride?.dest);
const sights = load('pieces/landmarks.json', 'json', (all) => new Landmarks(all)).then((l) => (l.ask(start, Q.skyline), l));
for (const l of [streets, sights]) l.catch(() => {}); // heard further down
let renderer;
// A machine that has just taken the graphics back gives the next page none for a while: on 25 Dec 2026 an iPhone gave nothing for 15 seconds, others for up to 75. The rest loads meanwhile, and we ask again.
// A phone does the same to whoever goes from one city to the other and back: until 27 Dec 2026 they read at once that there are no graphics, and the next page had them
for (let tries = 0, since = performance.now(); !renderer; tries++) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  } catch (e) {
    const long = restarted === 'card' || restarted === 'late' || spent ? 100e3 : SMALL || canvas.getContext('webgl2')?.isContextLost() ? 30e3 : 0; // a computer that gives nothing at all has them switched off
    if (performance.now() - since > long) hud.waits(), await stuck(SMALL ? 'none' : 'flat', 'picture', e);
    if (!tries) record.fault('picture', e);
    else if (!hud.wt) hud.waits('spent'); // not a word if it was only a second
    await new Promise((ok) => setTimeout(ok, tries ? 4000 : 1000));
    const fresh = canvas.cloneNode(); // the old one keeps what it was refused
    canvas.replaceWith(fresh), (canvas = fresh);
  }
}
terse(renderer);
hud.waits();
// asked for now, while the card has nothing to do: later the page would stand still until it has finished what it has
for (const n of ['KHR_parallel_shader_compile', 'WEBGL_multi_draw', 'WEBGL_clip_cull_distance', 'EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'OES_texture_float_linear', ...(SMALL ? [] : ['EXT_disjoint_timer_query_webgl2'])]) renderer.extensions.has(n);
renderer.capabilities.getMaxAnisotropy();
// Up to eight looks at a picture for one dot of a road that runs away from the eye. A weak card has better things to do, and with so few dots nobody sees it
if (LEVEL === 'least' || LEVEL === 'bare') renderer.capabilities.getMaxAnisotropy = () => 2;
// Android and Firefox do not have it: there the picture stops for each shader, and what comes later has to wait until the cab stands. So the start does without more than elsewhere (FEW in level.js, SLOWLY in warm.js)
const says = renderer.extensions.has('KHR_parallel_shader_compile'), few = says ? FEW : !APPLE;
const made = says && !APPLE && timed(renderer);
if (made) steps.asked = made.look;
renderer.toneMapping = THREE.AgXToneMapping;
let card;
{
  const gl = renderer.getContext(), more = gl.getExtension('WEBGL_debug_renderer_info');
  card = String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).slice(0, 90);
  hud.graphics.card = card;
  record.note('picture', { level: LEVEL, ...(TRIAL && { trial: true }), ...(chosen && { chosen: true }), ...(few && { few: true }), ...(LIGHT && !APPLE && { edges: EDGES }), ...(without.length && { without: without.join() }), card });
  // Windows draws in place of the card, at less than two pictures a second: better to say what to switch on than to let them load all of it for that
  if (/Basic Render/.test(card)) await stuck('flat', 'picture', new Error('drawn without a graphics card'));
  // The browser of an Xbox says that it is Edge on Windows, and only the card gives it away. It closes a page that takes more memory than it allows, a few seconds after the start, each time again and with the fewest things as well (1 Jan 2027). Whoever asks for a level by name may still try
  if (CONSOLE.test(card) && WHY !== 'asked') await stuck('console', 'picture', new Error('a console gives a page too little memory'));
  // Firefox can hide what the card can do, against sites that recognise people by it, and then lets no shader have more than 8 of these: ours take up to 13, and the cars, the people and the walls were all missing. No real card has fewer than 15
  if (gl.getParameter(gl.MAX_VARYING_VECTORS) < 15) await stuck('shy', 'picture', new Error('the browser hides the graphics card'));
}
// A shader that the card refuses leaves a hole where its things should be, or all of the picture black. It is made anew twice at most, one after the other, and once all the rest is there
let refused = 0, through, mended = new Promise((go) => (through = go));
const tried = new Map();
renderer.debug.onShaderError = (gl, program, ...shaders) => {
  if (gl.isContextLost() || ++refused > 8) return; // whoever refuses one may refuse all
  const own = renderer.info.programs.find((p) => p.program === program);
  record.fault('picture', refusal(gl, own, program, shaders));
  const tries = (tried.get(own?.cacheKey) ?? 0) + 1, at = performance.now();
  if (!own || tries > 2) return;
  tried.set(own.cacheKey, tries);
  mended = mend(renderer, worlds, own, says ? settled : stands, mended).then((well) => well && record.note('mended', { shader: shaderOf(own), tries, ms: Math.round(performance.now() - at) })).catch((e) => record.fault('picture', e));
};
// The graphics card can take everything back, and what it held cannot be sent to it twice: the page starts over, and the shift goes on where it was.
let front = 0, began = Infinity, seen = 0, gone = 0; // since when the page is in sight, and the game ready; how many seconds of it have been drawn; and how many times that has happened: some never stop
let film = false; // whether the pictures are those of the film of a ride (src/clip), and the game holds its breath
const EARLY = 60, WAITS = 60e3; // of those seconds, and milliseconds until the page starts over without having heard that there are graphics again
document.addEventListener('visibilitychange', () => (front = performance.now()));
canvas.addEventListener('webglcontextlost', () => {
  const now = performance.now(), { textures, geometries } = renderer.info.memory;
  record.fault('picture', 'context lost');
  if (gone++) return;
  // phones take it from a page left in the background. Otherwise this was too much for the machine: just after the start it goes without the next part from now on, and later on, or with none left, there is less of everything
  const away = document.hidden || (front && now - front < 5000), less = away ? undefined : film ? noFilm() : shed(began < Infinity && seen < EARLY && !TRIAL && (!chosen || found())); // a level that is only tried, or that somebody has chosen, is the likeliest to blame
  record.note('lost', { stage, ...(began < Infinity && queues() && { queue: true }), ready: began < Infinity && Math.round((now - began) / 1000), seen: Math.round(seen), ...(less && { less }), textures, geometries });
  if (!away && !less && !lower(true) && now - began < 30_000) return hud.broken();
  const again = (why) => (document.hidden ? document.addEventListener('visibilitychange', () => restart(why, onWay()), { once: true }) : restart(why, onWay()));
  if (away) return again('card');
  // Until there are graphics again a new page would get none either. This one keeps the line to the city meanwhile, and with it the cab or the place in the queue
  canvas.addEventListener('webglcontextrestored', () => again('card'), { once: true });
  setTimeout(again, WAITS, 'late');
  setTimeout(() => (hud.waits(onWay() ? 'lost' : 'spent'), began < Infinity && sound.pause(true)), 700); // a computer has them back at once
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.info.autoReset = false;
const onCard = () => ({ ...renderer.info.memory, shaders: renderer.info.programs.length }); // how many of each the graphics card holds
record.full = onCard;

const scene = new THREE.Scene();
scene.matrixAutoUpdate = false; // or all that stands in it counts as moved, in every picture
onlySeen(scene);
const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, 0.35, 40000);
const csm = cascades(scene, camera, Q.shadow), making = got(makeMaterials(csm)); // the cab is built while the photographs of the street come down
const view = new View(renderer, scene, camera, Q, csm);
if (view.eyes) view.eyes.onOdd = (all, at) => (record.fault('picture', all ? 'not a number' : 'not a number, for a moment'), at && record.note('dot', at)); // one such dot spreads: the picture stays black, or a part of it flashes
const sky = new Sky(renderer, scene, csm);
view.sky = sky;
sky.waits = true; // after the first light, until the shaders are there: whatever is drawn in between waits for all of them, and the page with it
const headlights = new Headlights(scene);
const cabin = new Cabin(view);
const behind = few && (says ? (was?.spot ? [] : sooner(BEHIND, LOOK.seen)) : !was?.spot && sooner(SLOWLY, LOOK.seen)), later = behind && (says ? (was?.spot ? [] : [...BEHIND, ...AWAY]) : SLOWLY);
await inSteps(cabin.build(HANDS && (await got(hand)), () => {
  if (APPLE) return;
  sky.set(clock.hour, 0), cabin.refreshEnv(sky); // the first light: no shader can be made without it, and later it would wait for all of them
  const asked = performance.now(), first = ['ground', 'building', 'prop', 'paint', 'litter'].filter((n) => !(later || []).includes(n));
  void foremost(renderer, view.current, scene, camera, making.then((mats) => first.map((n) => mats[n]))).then(() => (built.shaders = Math.round(performance.now() - asked))); // whether a browser still has them on a later visit: Chrome on Android keeps 2 MB of them, and all of ours may be more
}));
/** How far the corners of the cab may move for fewer triangles, in metres: less than a pixel at arm's length, and those of the lower levels are larger. At 0.0015 the light on the pillars got stains, and at 0.0025 there were gaps in the bonnet. */
const FEWER = 0.001, oneCab = () => SMALL && joined(cabin.scene, cabin.camera, view.rearCabCam), lean = LEAN && lighter(cabin.scene, LIGHT ? FEWER : 0.0007).then(oneCab);
hud.onDriver = (woman) => cabin.dress(woman);
view.glass = cabin.glass;
view.resize();
/** What is there by now goes to the card, which has the longest work of all, while the rest arrives.
    Not on iPhones: one after another lost its graphics half way, with the shaders and the map at the same time. Android phones save six seconds and more. */
const shaders = () => APPLE || (ahead(renderer, view.cab, cabin.scene, cabin.camera, later), ahead(renderer, view.current, scene, camera, later));
shaders();
next('pictures');
const mats = await making, photos = got(handEarly(renderer, mats.large));

const city = new City(scene, mats, Q, clock.moment);
city.sky = sky;
city.onMissed = (e) => record.fault('loading', e.split('\n')[0]);
next('map');
await got(Promise.all([city.init(), streets]));
next('city');
shaders();
nav.tell(clock.moment);
if (NEW) ambient.init(renderer, city.grid, sky, city.H), (ambient.roofed = (x, z) => city.roofed(x, z));
const vehicles = new Vehicles(mats);
if (REAL_CARS) await vehicles.load();
await inSteps(vehicles.build());
city.parked = (...a) => vehicles.parked(...a);
city.lods.push(...vehicles.parkedLods(scene, Q.near));
const bikes = vehicles.standing(scene, Q.near, city.scooter, city.m.gloss);
if (bikes) city.lods.push(bikes), (city.parkedBikes = (...a) => vehicles.parkedBikes(...a));
await breathe();
shaders();
const traffic = new Traffic(scene, city, nav, vehicles, clock, Q.traffic, Q.cars, DRAWN, camera);
await inSteps(traffic.opening());
pieces.onGone = (gone) => traffic.forget(gone);
const others = new Others(clock, { len: vehicles.len[0], paint: TAXI });
await breathe();
const people = new People(scene, mats, city, nav, Q.people);
people.traffic = traffic; // they look before they cross ...
traffic.people = people; // ... and drivers stop for them
people.seat(cabin.scene);
// Who cannot keep up in the middle of a shift gets less round them from now on, a level at a time: what was built for this one stays, but there are fewer to draw and nothing new so far away
let about = LEVEL;
view.onThin = () => {
  if (!BELOW[about]) return; // there is nothing lower, and it stays what it is: until 27 Dec 2026 a phone that was slow here for ten seconds no longer knew its own level
  about = BELOW[about];
  const { radius, detail, skyline, cars, people: walkers, share, nearby, bits, rarely } = LEVELS[about];
  Object.assign(Q, { radius, detail, skyline, share, nearby, bits, rarely });
  Object.assign(traffic, { most: cars }), Object.assign(people, { count: walkers }), (city.sx = NaN); // the skyline is counted again
  if (about === 'bare') U.rich.value = 0;
  record.thin(about, view.scale);
  if (about === 'light') void lighter(cabin.scene, FEWER).then(() => (oneCab(), view.hole?.again(view))); // the levels below have the same cab
};
view.onLevel = (to, why) => record.note('level', { to, why });
view.onTired = (secs) => record.note('sixty', { secs }); // so long it was at 60 a second before it went back to 30
/** A phone that is slow on the lowest level finds out what its time goes into and tells us, each thing once: picture/costs.js. */
const costs = !SMALL ? null : (view.costs = new Costs({
  known: APPLE ? [...told(), ...BEFORE] : told(), // an iPhone is never that far behind
  begins(part) {
    const { ground, paint, leaves, bark } = mats, { material, steel, coat, blobMat } = vehicles;
    view.tries(part, { ground: [ground, paint], trees: [...leaves, bark], cars: [...material, steel, coat, blobMat], people: [people.pool.mesh.material] });
    record.last = `costs ${part}`; // if it is too much for one, the next page says so
  },
  ends: () => (view.tried(), undone?.stop()),
  tell({ part, ...all }) {
    told(part);
    record.note('costs', { part, ...all, level: about, size: [view.current.width, view.current.height] });
  },
}));
// not where something has been taken out of it since. And whoever has just chosen it begins with every pixel
picture.hold = (on) => about === LEVEL && (view.pace.hold(on && holds(), meant()), on && holds() && view.pace.scale < 1 && view.pace.rescale(1), true);
let asked = false;
view.onSlow = () => {
  if (asked) return;
  asked = true; // once
  record.note('graphics', { slow: true });
  if (!meant()) hud.toast(TOO_MUCH, 9);
};
// Nobody can drive like that, and most do not find out by themselves what it comes from. Without loading the page anew: what was built for the level stays, with less of it in the picture
view.onHeavy = () => {
  const to = yields(card);
  record.note('graphics', { to: 'auto', was: LEVEL, slow: true });
  while (about !== to && BELOW[about]) view.thin();
  view.take(LEVELS[to]);
  hud.toast(GAVE_UP(LEVEL), 9);
};
/** As far as the level says while somebody waits for the city, and further once it is there. Not on a machine that has to draw fewer pixels as it is, and no longer on one that has to from now on. */
const NEAR = Q.radius, sees = (far) => { if (about === LEVEL) Q.radius = far && Q.further && view.scale >= 0.8 ? Q.further : NEAR; };
people.setRider(null);
shaders();
next('sights');
const paving = setInterval(() => city.pave(start.x, start.z), 50);
const landmarks = (city.landmarks = await got(sights));
landmarks.onMissed = city.onMissed;
landmarks.enter(scene, mats);
await landmarks.stand(start, Q.skyline);
await breathe();
shaders();
for (const { y, solid } of landmarks.all) for (const w of solid || []) city.wall([...w, y + 8]); // those of them that the map's own outlines leave open
next('dress');
await LOOK.dress?.(scene, city, mats, landmarks.all);
await breathe();
const metro = await got(addMetro(scene, city, mats, nav));
city.lods.push(metro);
await breathe();
const trams = (people.trams = new Trams(scene, city, mats, nav));
let afloat = null; // boats and a bridge that opens, in a city that has them
const ashore = { toast: (text, secs) => playing && hud.toast(text, secs), word: (el, en) => playing && fares.state === 'ride' && fares.cut(el, en) }; // what that says to the driver, and what the passenger says to it
LOOK.afloat?.().then(({ Afloat }) => (afloat = new Afloat({ scene, city, nav, mats, people })), () => {});
const signals = new Signals(scene, city, mats);
await breathe();
const weather = new Weather(scene, city, nav, clock);
const gleam = new Gleam(scene, city), glints = new Glints(scene, city);
const car = new Car(city, nav);
car.len = 4.6;
const sound = new Sound();
sound.report = (what, more) => (what === 'fault' ? record.fault(more.where, more.why) : record.note(what, more));
const map = new PaperMap(root, nav, pieces, car);

const game = { record, updates, top, mates, city, nav, pieces, car, traffic, others, people, weather, cabin, sound, hud, clock, map, metro, touch: TOUCH, pad };
map.pals = mates.pals; // on the map they stand out
map.names = mates.names;
map.mates = () => [...others.all.values()].filter((c) => mates.pals.has(c.licence));
map.rest = () => [...others.all.values()].filter((c) => !mates.pals.has(c.licence));
const known = (game.streets = map.known = new Streets(game));
const fares = (game.fares = new Fares(game));
const petrol = (game.petrol = new Petrol(game, ROADS.fuel, CITY.id, was?.secs));
const garages = (game.garages = new Garages(game, ROADS.garages || [], () => drivesIn()));
map.garages = () => garages.all;
const salons = (game.salons = new Salons(game, ROADS.salons || [], () => drivesIn('salon')));
map.salons = () => salons.all;
map.ranks = () => (fares.done ? STANDS : []); // for whoever is new to it the map is full enough
record.full = () => ({ ...onCard(), squares: city.chunks.size, cars: traffic.cars.length, others: others.near.length, x: Math.round(car.x), z: Math.round(car.z) });
record.look = () => ({ ...fares.now, ...(began === Infinity && { stage, ...silent(), ...stood.tell() }) });
record.loads = () => ({ files: arriving.names, asked: city.workers.reduce((n, w) => n + w.asked.size, 0) }); // asked: squares that are being built
next('life');
const street = (game.street = new Street({ scene, camera, mats, vehicles, sky, ...game }, LEVEL));
shaders();
await inSteps(street.build(await got(hand)));
shaders();
const smoke = (cabin.smoker = new Smoke(game)); // smoking: now and then the driver lights one, and on F
await breathe();
const cross = (cabin.crosser = new Cross(game, smoke.fingers));
const freddo = (cabin.drinker = new Freddo(game, cross.inner)); // now and then a sip, and on J
const dial = (cabin.tuning = new Dial(game, cross.inner)); // the hand on the radio
const moutza = (game.moutza = new Moutza(game, smoke.fingers, cross.inner)); // the open palm, on 5
const better = new Better(game, view); // the finer cab, for those with the pass
const boards = new Inside(game, view, better), seated = boards.first(); // and the dashboard of the car they are in
const drives = () => better.id || garage.now(better.due);
game.looks = () => garage.looks(drives());
const dents = (game.dents = new Dents(game, drives, garage)); // what crashes leave on it
const own = Object.assign(new Own(game, view), { better }); // and what the driver has bought for it
game.own = own;
new Atlas(root, map, { // the map with every shop: for those who have bought it, and for as long as the finer pass runs
  price: PRICES.atlas,
  get has() { return bought.has.has('atlas') || better.due; },
  get ready() { return fares.done > 0; }, // first they learn what the map is
  get money() { return fares.money; },
  buy() { const ok = fares.buy('atlas', called('atlas')); if (ok) record.note('atlas', { yes: true }); return ok; },
  use: (kind) => record.use(KINDS[kind].free ? kind : 'atlas'),
});
hud.stats(fares);
fares.talk.ready.then(() => hud.talks(fares.talk.can));
let ear; // for something an admin can switch on, and only then
hud.onAir = async (since, m) => {
  if (!since || ear) return;
  ear = {};
  const { Ear } = await import('./game/wireless.js').catch((e) => (console.warn('[city]', e.message), {}));
  ear = Ear && m.isConnected && !m.classList.contains('off') ? new Ear(m, game, since, () => (ear = null)) : null;
};
hud.onKeys = async (keys) => {
  const wrong = await fares.talk.keys(keys);
  if (!wrong) hud.talks(fares.talk.can);
  return wrong;
};
hud.onCode = async (text, renew) => {
  const wrong = await fares.talk.redeem(text);
  if (!wrong) hud.talks(fares.talk.can);
  if (!wrong && renew) licence.line.renew();
  return wrong;
};
hud.onTill = (is, more) => record.note('till', { is, ...more });
hud.onPaid = async (renew) => {
  const was = fares.talk.can, can = await (fares.talk.ready = fares.talk.look(true));
  if (can === was) return null; // nobody answered: it is asked again
  hud.talks(can);
  if (renew) licence.line.renew();
  return can;
};
// a pass from /admin comes to whoever is at the wheel. The city has to hear of it as well, unless they came with it
record.onGift = gifts({ ready: () => !fares.talk.busy && !licence.extra?.mine, look: () => hud.onPaid(!fares.talk.can.paid), tell: (what) => updates.tell(what), read: () => record.gifted() });
hud.hears();
hud.onAllow = () => (sound.start(), fares.talk.allow());
fares.talk.mic.wide = fill;
hud.onQuiet = () => fares.talk.without();
const voices = () => (record.use('voices'), sound.quiet(!sound.mute), hud.voices(!sound.mute), hud.toast(sound.mute ? 'Χωρίς φωνές' : 'Με φωνές'));
hud.onVoices = voices;
hud.onArrow = () => fares.arrow();
hud.onAnswer = (i) => fares.answers.give(i, 'button');
{
  // the talk button works with a finger or the mouse as well
  const b = hud.tk.querySelector('.hold');
  let to = null, late;
  const open = () => (clearTimeout(late), to && browse(to), (to = null));
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    hold(b, e);
    if (!(to = hud.shop)) fares.talk.press(TOUCH);
  });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => {
    if (!to) return fares.talk.release(true);
    if (n === 'pointerup') late = setTimeout(open, 350); // with the other thumb on the wheel there is no click
    else to = null;
  });
  b.addEventListener('click', open); // and with one, not before it: it would press whatever has opened under the finger
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
{
  // asking the passenger the way: a quick tap asks for the next turns, holding speaks in Greek where the browser supports it
  const b = hud.way;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    hold(b, e);
    fares.wayVoice.press();
  });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => fares.wayVoice.release());
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
others.onPalm = (c) => street.palms.show(c);
const away = (c) => Math.hypot(c.x - car.x, c.z - car.z);
(traffic.onHonk = (c) => sound.toot(away(c))), (others.onHorn = (c) => sound.honks(c, away(c)));
const shouts = new Shouts(TALK.english);
people.onScare = (p) => {
  const voice = castFor(p), said = shouts.next({ voice, old: p.old, mode: p.mode }, performance.now() / 1000, (text, who) => sound.recorded(text, who));
  if (said) sound.say(...said, true);
};

function onRoad({ e, s }) {
  if (car.land(nav, { e, s })) return;
  const [x, z, dx, dz] = nav.at(e, s, 1), off = e.fwd.at(-1); // the lane by the kerb
  car.place(x - dz * off, z + dx * off, Math.atan2(dz, dx));
}
game.ended = ended;
/** Out of a place that the driver does not get out of (tips.js): onto the nearest road where nobody stands. by: what holds them. In the traffic they are on one, so a bit further on; and what holds without touching is a slope, and an avenue has none.
    Where the map has ended ('map') it is one of the last streets, on the way back into town. */
game.free = (by) => {
  const jam = by === 'car', out = by === 'map', all = [...traffic.cars, ...others.solid, ...trams.solid, ...(afloat?.solid ?? []), ...street.closed.solid, ...street.police.solid], { h } = car, { x, z } = out ? inTown(car) : car, clear = (x, z) => !all.some((m) => Math.hypot(m.x - x, m.z - z) < 8 + m.len / 2), ok = (e) => (out ? homeward(e) : by ? e.cls < 5 : e.main) && !nav.shut.off(e), any = (e) => inTheTown(e) && !nav.shut.off(e);
  for (const R of jam ? [20, 35, 55, 80] : [0, 12, 25, 45, 70, 120])
    for (let k = 0; k < (R ? 8 : 1); k++) {
      const a = h + (k * Math.PI) / 4, near = (ok) => nav.nearest(x + Math.cos(a) * R, z + Math.sin(a) * R, out ? 1500 : R ? 30 : 60, ok), q = near(ok) || (out && near(any));
      if (q && !(jam && Math.hypot(q.x - x, q.z - z) < 12) && car.land(nav, q, clear)) return true;
    }
  return false;
};
/** Where a new shift starts, until the city says where: in Athens in Syntagma. */
function atFirst() {
  onRoad(nav.nearest(FIRST.x, FIRST.z, 60, (q) => q.main && nav.names[q.name]?.[0] === FIRST.street && !nav.shut.off(q)) || nav.nearest(0, 0, 200, (q) => q.main && !nav.shut.off(q)));
}
/** Is a street in town, and does it lead back to its middle? */
function inTheTown(e) {
  const [x, z] = nav.at(e, e.len / 2, 1);
  return inside(x, z);
}
function homeward(e) {
  const [x, z, dx, dz] = nav.at(e, e.len / 2, 1);
  return e.main && inTheTown(e) && x * dx + z * dz < 0;
}
/** See `inTown`. By the edge there is not always a large street: then it is any. */
function backInTown(x, z) {
  if (inside(x, z)) return false;
  const from = inTown({ x, z }), road = nav.nearest(from.x, from.z, 1500, homeward) || nav.nearest(from.x, from.z, 1500, inTheTown);
  if (road) onRoad(road);
  return !!road;
}
/** And an old one where it stopped, or on the nearest road if that was not a place for a car. Some streets go on where the map has ended: there nothing would ever load. */
function asItWas({ x, z, h }) {
  const lost = nav.offRoad(x, z) || !city.knows(x, z);
  if (lost && backInTown(x, z)) return;
  const road = (lost || nav.shut.has(nav.nearest(x, z, 20)?.e)) && nav.nearest(x, z, 600, (e) => e.main && !nav.shut.off(e));
  if (road) onRoad(road);
  else car.place(x, z, h);
}
/** One of the city's starting points, on the main road there. */
const startAt = ([, x, z]) => onRoad(nav.nearest(x, z, 60, (q) => q.main && q.name && !nav.shut.off(q)) || nav.nearest(x, z, 300, (q) => q.main && !nav.shut.off(q)));
const south = (game.south = new South(game, Q.further ?? Q.radius)), dytika = (game.dytika = new Dytika(game, Q.further ?? Q.radius));
const BESIDE = 300; // metres: from here one sees into the next part of town, and without it the street ends at the line between the two
/** What there is to see down there, for a cab that stands there or has a passenger for it. gone: whether nobody waits for it any more. */
async function toSouth(spot, gone) {
  if (heads({ x: spot.x, z: spot.z })) await south.stand(gone);
  else if (heads(spot) || southward(spot) < BESIDE) await south.want();
  if (heads({ x: spot.x, z: spot.z }, westward)) await dytika.stand(gone);
  else if (heads(spot, westward) || westward(spot) < BESIDE) await dytika.want();
}
if (was?.spot) await toSouth({ ...start, ride: was.spot.ride }); // where it will stand: a cab that had left the map comes back into the south, and was itself not in it
if (was?.spot) asItWas(was.spot);
const nowhere = was?.spot && !city.knows(car.x, car.z); // and no street to go back to
if (nowhere) await pieces.stand(inTown(FIRST));
if (!was?.spot || nowhere) atFirst();
if (nowhere) Object.assign(was.spot, { x: car.x, z: car.z, h: car.h });

// ---- controls
const keys = new Held();
let station = null;
const face = () => cabin.drawRadio(station?.st, onair.on ? 'ad' : station?.state, sound.volume);
const onair = (game.onair = new OnAir(sound, { say: (m) => licence.line.say(m), show: (on, whose) => (face(), hud.advert(on && whose)), note: (...a) => record.note(...a) }));
const tune = (to) => sound.dial((st, state) => {
  if (state !== 'tuning') record.note('radio', st ? st.name : 'off');
  station = { st, state };
  face();
  tuner();
}, to);
/** What the radio does now, with its volume, unless only the buttons of the device change that. */
const tuner = () => {
  const { st, state } = station;
  if (!st) return hud.toast('Το ραδιόφωνο έκλεισε');
  const what = `${st.name} ${st.by || st.fm}`, text = state === 'tuning' ? `${what}…` : `♪ ${what}`;
  hud.radio(text, sound.volume, LOUDEST, sound.fixedVolume);
};
let leftAt; // the station that was on when somebody switched it off: it is the one that comes back
const nextStation = () => {
  dial.ask('tuner', 1, () => {
    if (!sound.volume) sound.setVolume(USUAL_VOLUME); // who looks for a station wants to hear it
    tune(leftAt);
    leftAt = undefined;
  });
};
/** Off at once. Before 25 Dec 2026 it was only behind the last of the twelve stations, and four in ten who had it on went through all of them for it. */
const silence = () => {
  if (!station?.st) return hud.toast(`Το ραδιόφωνο είναι κλειστό. Με το ${keyFor('N')} ανοίγει`);
  dial.ask('volume', -1, () => {
    if (!station.st) return; // pressed twice, while the hand was on its way
    record.use('radio off');
    leftAt = sound.dialAt;
    tune(-1);
  });
};
hud.onSilence = silence;
/** The switch for it in the menu. At once: no hand has to reach for the knob there. */
const radioSwitch = () => {
  if (station?.st) return record.use('radio off'), (leftAt = sound.dialAt), tune(-1);
  tips.used('radio');
  if (!sound.volume) sound.setVolume(USUAL_VOLUME);
  tune(leftAt), (leftAt = undefined);
};
/** Nothing on the dial but music that a streamer may show. It starts at once, so that they hear what it is, and when it is switched off the radio stays where it is. */
const freely = () => {
  sound.setStreams(!sound.streams);
  record.use(sound.streams ? 'free music' : 'all music');
  if (!sound.streams) return;
  if (!sound.volume) sound.setVolume(USUAL_VOLUME);
  if (sound.dialAt !== FREE) tune(FREE);
};
/** by: steps from where it is. Or to: where it should be. */
const volume = (by, to) => {
  if (shop.sheets.kind === 'options' && !sound.fixedVolume) return sound.setVolume(to ?? sound.volume + by), face(), hud.options.tell?.(); // the menu shows it itself, no hand has to reach for the knob, and it can be set before the radio is on
  if (!station?.st) return hud.toast(`Το ραδιόφωνο είναι κλειστό. Με το ${keyFor('N')} ανοίγει`);
  if (sound.fixedVolume) return hud.toast('Εδώ η ένταση αλλάζει μόνο από τα κουμπιά της συσκευής');
  tips.used('volume');
  dial.ask('volume', Math.sign(to === undefined ? by : to - sound.volume), () => {
    sound.setVolume(to ?? sound.volume + by);
    face(), tuner();
  });
};
hud.onVolume = (to) => volume(0, to);
/** With thumbs there is one button for all of it: the first press shows what is on and how loud, the next ones change the station. */
const radioButton = () => (!station?.st || hud.tuner ? nextStation() : tuner());
const light = () => (tips.used('smoke'), smoke.ask() || hud.toast(`${bought.cigars ? 'Πούρο' : 'Τσιγάρο'}, μόλις αδειάσει το χέρι σας`));
const sip = () => {
  const now = freddo.ask();
  if (freddo.empty) hud.toast(HINT, 6);
  else if (!now) hud.toast(freddo.day ? 'Φρέντο, μόλις αδειάσει το χέρι σας' : 'Καφέ τέτοια ώρα; Το πρωί πάλι');
};
/** The receipt, for a friend, while it is there. After a good talk its film (src/clip) comes first, and for half of the players after every ride. */
async function send(paper) {
  const { slip } = fares, clip = paper !== true && slip?.clip, end = performance.now() + PATIENT;
  if (!slip || !playing || door.open || hud.card || hud.awaits) return;
  record.note('send', clip ? (clip.lines ? 'clip' : 'ride') : undefined);
  if (gaze.free) setLook(false); // the mouse is needed here
  const note = (what, more) => record.note(what, more), film = clip && (await comes(filmPage, end)), kit = film || (await comes(sharePage, end));
  if (fares.slip !== slip) return; // it took so long that they are on their way: once it came two minutes later, in the middle of a ride
  if (!kit) return hud.toast('Δεν έγινε. Δοκιμάστε ξανά σε λίγο.');
  if (!hud.card) return film ? film.page(set, clip, { note, paper: () => send(true) }) : kit.receipt(hud, slip, note);
}
const PATIENT = 12e3; // milliseconds that the code of those pages may take once somebody has pressed
const filmPage = () => import('./clip/page.js'), sharePage = () => import('./ui/share.js');
/** What get() brings, or nothing if it is not here by `end`. Meanwhile the button says that it loads: on a phone with a bad line it was pressed twelve times in ten seconds, and nothing moved (25 Dec 2026). */
async function comes(get, end) {
  const from = performance.now();
  hud.loads(true);
  const kit = await Promise.race([get().catch((e) => console.warn('[send]', e.message)), new Promise((ok) => setTimeout(ok, Math.max(0, end - from)))]), ms = Math.round(performance.now() - from);
  hud.loads(false);
  if (ms > 300) record.note('slow page', { ms, came: !!kit });
  return kit;
}
hud.onSend = () => send();
/** Its page is there already then when they press. film: there may be one. Then the small page comes too, for when the large one does not. */
hud.onSoon = (film) => {
  for (const get of film ? [sharePage, filmPage] : [sharePage]) get().catch(() => {});
};
const shop = new Shop(game, root, REAL_CARS && { renderer, vehicles });
/** With thumbs the page to pay takes all of the screen, and the bank's app what memory there is. And a phone's own list of apps, over a receipt that is being sent, gets what the picture would take. */
const paying = () => TOUCH && [shop.sheets, hud.mn?.sheets, licence.sheets].some((s) => s?.e && s.kind === 'till'), covered = () => paying() || (TOUCH && hud.card?.away) || shop.garaged;
/** On 25 Dec 2026 iPhones closed the page over that form for 7 of the 73 players who opened it there: all but one before their first ride, five in the first minute and a half,
    when the rest of the city may still be on its way. So nothing more comes as long as it is open, and what the picture is made in goes, once the form has grown over it.
    Nor does it while the page is out of sight: there an iPhone makes no shaders (mend in warm.js). */
const GROWN = 900; // ms
let formed = 0; // since when it is there
/** They wait in the queue, and its page lies over the street. Until 29 Dec 2026 the light of the street was worked out for them all the same, picture after picture that nobody saw, and all that a picture is made in was kept:
    of 306 waiting phones in a part of that day's log 15 lost their graphics there, most of them with old Adrenos. Now the card has nothing to do until it is their turn. */
const queues = () => wasReady && door.open && licence.state === 'wait';
let entire = false; // the shaders that the start did without are there: they are tried out in what a picture is made in
const cramped = (now) => !!(formed = paying() ? formed || now : 0) && now - formed > GROWN;
const settled = async () => { while (paying() || document.hidden) await new Promise((go) => setTimeout(go, 300)); };
/** And until the cab stands, or for twenty seconds: what comes next stops the picture for a moment. again: it does not. */
const stands = async (again) => {
  await settled();
  for (const end = performance.now() + 20e3; !again && playing && Math.abs(car.v) > 0.3 && performance.now() < end; ) await new Promise((go) => setTimeout(go, 100));
};
/** The page about the pass, over the street. */
function browse(from) {
  if (!playing || door.open || hud.card) return;
  map.toggle(false);
  if (gaze.free) setLook(false); // the mouse is needed here
  void shop.open(from);
}
hud.onShop = browse;
/** To the other server of this city, with the shift, the money and the stars. */
const crossing = (id) => (last.keep(), licence.cross(id));
/** The menu, over the street, and away again with what has opened it. from: the button for it. */
function menu(from) {
  if (hud.card) return void (shop.sheets.kind === 'options' && hud.card.close());
  if (!playing || door.open) return;
  map.toggle(false);
  if (gaze.free) setLook(false); // the mouse is needed here
  record.use('menu');
  shop.menu(from, { can: fares.talk.price && fares.talk.can, home: () => (last.keep(), leaving(), location.reload()), over: crossing, secs: () => last.before + record.driven });
}
hud.onMenu = menu;
/** Into the garage before which they stand, or the nail salon. */
function drivesIn(what = 'garage') {
  map.toggle(false);
  if (gaze.free) setLook(false); // the mouse is needed here
  void shop[what](hud.kb.firstChild);
}
hud.options.switches = () => {
  const { extra } = licence;
  return [
    { name: 'Φωνές πελατών', key: 'K', now: () => !sound.mute, turn: voices },
    { name: 'Ραδιόφωνο', now: () => !!station?.st, turn: radioSwitch },
    { name: 'Ένταση ραδιοφώνου', key: '− +', least: 0, most: LOUDEST, there: () => !sound.fixedVolume, now: () => sound.volume, set: (v) => volume(0, v) },
    FREE >= 0 && { name: 'Μόνο ελεύθερη μουσική, για streamers', now: () => sound.streams, turn: freely },
    extra && (extra.on || fares.done) && { name: 'Ασύρματος', key: 'L', now: () => extra.on, turn: () => (extra.turn(!extra.on), door.open && hud.card?.close(true)) }, // whoever has never had it on reads first who hears them, on the black screen
    extra?.knob,
    extra && (extra.on || fares.done) && { name: 'Ο ασύρματος χαμηλώνει το ραδιόφωνο', now: () => sound.yields, turn: () => sound.setYields(!sound.yields) },
    ...(extra?.switches || []),
  ];
};
const toggleWindow = () => (record.use('window'), smoke.toggleWindow(), true);
const touch = TOUCH && new Touch(root, { horn: (on) => (tips.used('horn'), sound.horn(on)), map: () => (tips.used('map'), map.toggle()), radio: () => (tips.used('radio'), radioButton()), smoke: light, window: toggleWindow, freddo: sip, palm: () => moutza?.ask(), gear: (by) => change(by), hand: () => (tips.used('hand'), pull()), menu, wheel: (end) => record.use(end ? 'wheel end' : 'wheel'), slid: () => record.use('slid'), flash: (side) => (tips.used('flash'), side ? flash.press(side) : hazard()), tap: (e) => presses(e, FINGER) });
const first = (game.first = new First(game));
if (params.has('akouo')) first.line = () => ''; // it speaks of pedals and a wheel
const tips = (game.tips = new Tips(game, touch));
const flash = (game.flash = new Flash(sound));
/** Both indicators, with one press: a thumb has no two keys to press at once. */
const hazard = () => (flash.set(flash.side === BOTH ? 0 : BOTH), flash.side === BOTH && record.use('hazard'));
const last = new Last(game);
const blind = params.has('akouo') ? new (await import('./blind/guide.js')).Guide(game, root, () => playing && !door.open) : null; // a trial, for who does not see the road: the cab drives itself and says what there is. Nobody else loads it
hud.onVisit = () => onair.opened();
hud.onNote = () => (tips.used('address'), fares.repeat());
hud.onKick = () => fares.kick('button');
const input = { gas: 0, brake: 0, steer: 0, hand: false }, handbrake = new Handbrake(), foot = new Pedal();
let taught = false; // whether they have been told how one goes backwards with a steering wheel
/** Pulls the handbrake or lets it go. It says so when it stays on, or whoever has only touched it would wonder why the brake does not go backwards. */
const pull = () => handbrake.press(car.v, input.gas) && hud.toast('Χειρόφρενο. Λύνεται με το γκάζι', 3);
let aid = null; // brakes for somebody new, see cab/aid.js
pad.map = map;
// the one for talking opens the page about the pass when that is what stands there, as with thumbs: nobody brakes with it
pad.now = (id) => (id === 'lb' && hud.shop ? 'Enter' : id === 'b' && !map.open ? (fares.answers.now ? 'Digit2' : hud.tuner ? 'Digit0' : null) : null);
// while somebody changes gears, the two buttons that answer do other things too, but not then
pad.asked = (id, geared) => !!fares.answers.now || (id === 'b' && (map.open || (!geared && !!hud.tuner))); // the radio's own button goes away by itself, and a gear does not wait for it
/** Whether the driver changes gears by hand: what the menu says. The automatic one has two more. */
let withClutch = false; // and with the pedal for it, if there is one
const byHand = (on = gears.hand.on) => {
  withClutch = on && gears.hand.clutch;
  gears.foot(car, null);
  car.manual = pad.hand = on;
  car.gear = on && Math.abs(car.v) < 1 ? 1 : Math.min(gears.GEARS, Math.max(1, car.gear));
  car.lever = null; // where the stick of a steering wheel is
  pad.turned();
  document.body.classList.toggle('geared', on);
};
hud.onGears = (on) => (byHand(on), record.note('gears', { hand: on, ...(withClutch && { clutch: true }) }));
hud.onWheel = (is) => record.note('wheel', is);
/** One gear up or down. to: or into this one, as with a stick. */
function change(by, to) {
  if (!car.manual || !playing || hud.card) return;
  const was = car.gear, went = gears.change(car, by, to);
  if (went !== null && (car.gear !== was || !went)) sound.gear(went);
  if (went) record.use('gear');
}
/** Whoever has a steering wheel whose pedals we do not know drives nowhere with it until they have shown us which they are. */
helm = () => playing && pad.wheel && !pad.knows('gas') && hud.toast('Τα πεντάλ της τιμονιέρας ρυθμίζονται στο «Μενού»', 9);
pad.put = (to) => ((car.lever = to), change(0, to));
byHand();
const OVER = -Math.PI; // over the right shoulder: the driver sits on the left
const gaze = { yaw: 0, to: 0, pitch: -0.06, ty: 0, tp: -0.06, glance: 0 }, turning = new Turning(); // to: where the mouse, a key or somebody beside the cab has it, yaw: that and the turn
let playing = false, wasReady = false;
// Only at a computer: a phone has no such keys, and may close the page without asking anyway. Our own apps have a window without a question, which would just not close. The bank's page takes the place of ours while they pay
if (!touch && !globalThis.shell) stay({ drives: () => playing && !document.querySelector('.sheet.till'), asked: () => keys.clear(), stayed: () => record.note('stayed') });
picture.keep = () => playing && last.keep();
hud.graphics.now = () => ({ level: about, share: view.scale / view.pace.most, short: view.scale < 0.95, fps: playing && 1000 / stats.ms });
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if ((moved(e) || /^(Arrow|Space)/.test(e.code)) && playing && !hud.card) e.preventDefault();
  const louder = { '+': 1, '=': 1, '-': -1, _: -1 }[e.key]; // what is printed on it: these keys are not in the same place everywhere
  if (louder && playing) return volume(louder);
  keys.hear(e);
  if (e.repeat) return;
  if (e.code === 'Backquote' || e.key === '`') return void technical();
  if (e.key === '?' || e.code === 'Slash') return e.preventDefault(), hud.help(); // in Firefox this key opens the search in the page, and every key after it is written there
  if (!playing) return;
  if (e.code === 'KeyK' && shop.sheets.kind === 'options') return voices(); // it stands there as the key for it
  if (hud.card && !/^(Key[WASD]|Arrow.*)$/.test(e.code)) return e.code === 'Escape' ? (e.preventDefault(), hud.card.close()) : undefined;
  if (map.here && /^(Enter|Space|Key[WASD]|Arrow.*)$/.test(e.code)) return e.preventDefault(), map.toggle(false); // knows where they are, and off they go
  tips.used(e.code);
  if (e.code === 'Enter' && hud.shop) e.preventDefault(), browse(hud.shop);
  if (e.code === 'KeyH') sound.horn(true);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') pull();
  if (e.code === 'Space') fares.talk.press();
  if (e.code === 'KeyR') fares.repeat();
  if (e.code === 'KeyT') fares.arrow();
  if (e.code === 'KeyY') fares.kick('key');
  if (/^(Digit|Numpad)[12]$/.test(e.code)) fares.answers.give(e.code.at(-1) - 1, 'key');
  if (/^(Digit|Numpad)3$/.test(e.code)) fares.wayVoice.press();
  if (e.code === 'KeyK') voices(); // far from the keys one drives with: on V, next to the space bar, people switched them off without noticing
  if (e.code === 'KeyM') map.toggle();
  if (e.code === 'Escape') {
    fares.wayVoice.cancel();
    const over = map.open || gaze.free, asks = !over && e.isTrusted && !door.open; // the button of a controller that goes back presses it too, often with nothing to go back from
    if (over || asks) e.preventDefault(); // it has closed something, or opens the menu: see ui/whole.js
    map.toggle(false);
    if (gaze.free) setLook(false);
    if (asks) hud.help();
  }
  if (e.code === 'KeyN') nextStation();
  if (/^(Digit|Numpad)0$/.test(e.code)) silence(); // beside the minus
  if (e.code === 'KeyV') toggleWindow();
  if (e.code === 'KeyF') light();
  if (e.code === 'KeyJ') sip();
  if (/^(Digit|Numpad)4$/.test(e.code)) hud.toast(WAY, 6);
  if (/^(Digit|Numpad)5$/.test(e.code)) moutza?.ask(); // one for each finger
  if (e.code === 'KeyG') pressGps();
  if (e.code === 'KeyZ' || e.code === 'KeyX') flash.press(e.code === 'KeyZ' ? -turn() : turn(), keys.has('KeyZ') && keys.has('KeyX')), flash.side === BOTH && record.use('hazard');
  if (e.code === 'Period' || e.code === 'Comma') change(e.code === 'Period' ? 1 : -1);
  if (e.code === 'KeyP') void send();
  if (e.code === 'KeyO') hud.visit();
});
addEventListener('keyup', (e) => {
  if (e.code === 'KeyH') sound.horn(false);
  if (e.code === 'Space') fares.talk.release(true);
  if (/^(Digit|Numpad)3$/.test(e.code)) fares.wayVoice.release();
}, true); // also when it is let go in a text field, see ui/held.js
addEventListener('blur', () => (sound.horn(false), fares.talk.release(), fares.wayVoice.cancel()));
// Looking around: click once and the mouse turns your head, click again (or Esc) to let go. Dragging works too.
let drag = null, idle = 0;
const FINGER = 10; // pixels that a finger may miss by
const STRIP = [5, 16]; // and a mouse and a finger the strip of blue lights, which is thin
const turnHead = (dx, dy) => {
  gaze.ty = THREE.MathUtils.clamp(gaze.ty - turn() * dx * 0.0036, -2.3, 2.3);
  gaze.tp = THREE.MathUtils.clamp(gaze.tp - dy * 0.003, -0.95, 0.6);
  idle = 0;
};
const rest = () => ((gaze.ty = 0), (gaze.tp = -0.06));
const setLook = (on) => {
  gaze.free = on;
  document.body.classList.toggle('looking', on);
  if (on) tips.used('look');
  if (!on) return document.pointerLockElement && document.exitPointerLock(), rest();
  canvas.requestPointerLock?.()?.catch?.(() => {}); // without the lock the plain cursor still works
};
document.addEventListener('pointerlockchange', () => !document.pointerLockElement && gaze.free && setLook(false));
map.onOpen = () => gaze.free && setLook(false); // the mouse is for the map now
/** The GPS and the blue lights are switched off and on by a press on them. more: pixels around them, for a finger. */
const onIt = (it, { clientX, clientY }, more = 0) => {
  if (!it || !playing || map.open) return false;
  const { left, top, width, height } = canvas.getBoundingClientRect();
  return it.at((((clientX - left) / width) * 2 - 1) * turn(), 1 - ((clientY - top) / height) * 2, [(more * 2) / width, (more * 2) / height]);
};
const onGps = (e, more) => onIt(own.gps, e, more), onLights = (e, more) => onIt(own.dress, e, STRIP[more ? 1 : 0]);
/** The driver's window goes down and up with a finger on it, but not where the thumb steers. A mouse turns the head there, and has a key. */
const onPane = (e) => e.pointerType !== 'mouse' && onIt(smoke, e);
const presses = (e, more) => (onGps(e, more) ? (pressGps(), true) : onLights(e, more) && own.dim());
const pressGps = () => own.press() && (tips.used('gps'), canvas.title && over(true));
const over = (on, strip) => {
  const title = on ? `${bought.off ? 'Άνοιγμα' : 'Σβήσιμο'} (${keyFor('G')})` : '', hand = on || strip ? 'pointer' : '';
  if (title !== canvas.title) canvas.title = title;
  if (hand !== canvas.style.cursor) canvas.style.cursor = hand;
};
canvas.addEventListener('contextmenu', (e) => playing && e.preventDefault()); // nothing in it is for the street, and while it is open it has the keys
canvas.addEventListener('pointerdown', (e) => {
  if (map.open) return map.toggle(false);
  drag = { x: e.clientX, y: e.clientY, far: 0 };
  if (!gaze.free) hold(canvas, e);
});
canvas.addEventListener('pointerup', (e) => {
  if (drag && drag.far < 6 && !gaze.free && (presses(e, e.pointerType === 'mouse' ? 0 : FINGER) || (onPane(e) && toggleWindow()))) rest();
  else if (playing && drag && drag.far < 6 && e.pointerType === 'mouse') setLook(!gaze.free), over(false);
  else if (!gaze.free) rest();
  drag = null;
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !drag) over(!gaze.free && onGps(e), !gaze.free && onLights(e));
  // iPhones with iOS 16 do not say how far a finger has moved, and a head that turns by an unknown angle sees black for good
  const dx = e.movementX ?? (drag ? e.clientX - drag.x : 0), dy = e.movementY ?? (drag ? e.clientY - drag.y : 0);
  if (drag) (drag.x = e.clientX), (drag.y = e.clientY);
  if (!playing || !(drag || gaze.free)) return;
  if (drag) drag.far += Math.abs(dx) + Math.abs(dy);
  turnHead(dx, dy);
});
addEventListener('resize', () => view.resize());

const pedals = (stuck) => touch && (touch.back(car.v, stuck, car.manual ? car.gear : undefined), touch.park(car.v, handbrake.on), touch.go(first.still && !input.gas));
function readInput(dt) {
  const on = (...k) => k.some((c) => keys.has(c));
  let gas = on('KeyW', 'ArrowUp') ? 1 : 0, brake = on('KeyS', 'ArrowDown') ? 1 : 0;
  let steer = (on('KeyD', 'ArrowRight') ? 1 : 0) - (on('KeyA', 'ArrowLeft') ? 1 : 0);
  (gas = Math.max(gas, pad.gas)), (brake = Math.max(brake, pad.brake)), (steer = pad.steer || steer);
  if (touch) (gas = Math.max(gas, touch.gas)), (brake = Math.max(brake, touch.brake)), (steer = touch.steer || steer);
  if (map.open) map.free(gas > 0.5 || Math.abs(steer) > 0.5);
  if (hud.card) hud.card.free(gas > 0.5 || Math.abs(steer) > 0.5);
  if (map.open || hud.card) gas = steer = 0;
  input.gas += (gas - input.gas) * Math.min(1, dt * 7);
  input.brake += (brake - input.brake) * Math.min(1, dt * 11);
  if (input.brake < 0.02) input.brake = 0;
  if (input.gas < 0.02) input.gas = 0;
  input.steer = turn() * steer;
  input.soft = steering.soft;
  input.by = pad.holds ? 'wheel' : pad.steer || touch?.steer ? 'thumb' : 'keys';
  gears.foot(car, withClutch ? pad.clutch : null);
  if (gears.slidesIn(car)) sound.gear(true), record.use('gear');
  handbrake.update(gas);
  foot.update(dt, pad.brake, car.v);
  const wheel = pad.holds && !car.manual; // its brake only brakes, see cab/brakes.js
  if (wheel && !taught && foot.waits) (taught = true), hud.toast('Για όπισθεν πατήστε το φρένο δύο φορές γρήγορα', 6);
  input.stay = fares.state === 'boarding' || fares.state === 'paying' || handbrake.on || (wheel && !foot.back); // nobody rolls back while somebody is getting in or out
  input.hand = on('ShiftLeft', 'ShiftRight') || handbrake.on || !!hud.card?.holds;
  gaze.glance = on('KeyB') ? OVER : ((on('KeyQ') ? 1 : 0) - (on('KeyE') ? 1 : 0)) * 1.2 * turn();
  if (pad.look) {
    if (!gaze.stick) tips.used('look');
    gaze.ty = -pad.look[0] * 2.1 * turn(); // as far as the window behind the driver
    gaze.tp = -0.06 - pad.look[1] * 0.6;
  } else if (gaze.stick) rest();
  gaze.stick = !!pad.look;
}

// From the menu one goes to the city for a licence, and from there to the street.
let picked = null; // in the menu: whether the old shift goes on
const door = new Door(root);
const licence = (game.licence = new Licence(game, door, {
  move(spot) {
    const { road } = spot;
    void go(road ? { x: road[1], z: road[2] } : spot, () => (road ? startAt(road) : asItWas(spot)));
  },
  on: () => (record.car ? (playing = true) : begin(picked)),
  buy: (what, from, sheets) => buy(hud, what, from, sheets, { on: 'Στην πόλη', renew: true }),
  off: () => ((playing = false), last.keep(), map.toggle(false), sound.horn(false), flash.set(0), fares.talk.release()),
}));
onWay = () => (hud.mn ? hud.mn.going : licence.state !== 'out');
/** What the driver is doing, for a card that should disturb nobody. */
const moment = () => (hud.mn ? (hud.mn.going || hud.mn.sheets.e ? null : { at: 'menu' }) : { at: 'street', still: Math.abs(car.v) < 0.5, calm: playing && !door.open && lull(game), quiet: quiet(game), free: fares.state === 'free' && !(fares.paper > 0) && !hud.card, done: fares.done });
const newer = (game.newer = new Newer({
  show: (what) => hud.newer(what),
  where: moment,
}));
hud.onNewer = (what) => newer[what]();
newer.start();
const livelier = (game.livelier = new Livelier({ where: moment, here: () => (licence.state === 'drive' && !window.trying ? here() : null), show: (to) => hud.livelier(to), go: crossing, note: (what) => record.note('other city', { from: here(), livelier: true, ...what }) }));
hud.onLivelier = (what) => livelier[what]();
livelier.start();
function enter(again) {
  remember(CITY.id); // the page of the game opens here the next time
  sound.start();
  void (touch ? settle() : resume()); // while the tap is fresh
  picked = again;
  if (ALONE) return begin(again);
  licence.hears = !!ear?.on;
  ear?.close?.();
  licence.open(again ? was.spot : undefined);
}
const unhurried = [() => pieces.rest(), () => known.recall(), () => vehicles.improve(() => playing)]; // what comes once, as soon as somebody can drive
/** The map has changed since this page was opened, and the streets that the cab needs now are only to be had together with the new one: the page starts over, and the shift goes on
    from the menu. Not twice in a row: whatever is wrong then, this does not help. */
function renew() {
  if (restarted === 'map' && performance.now() < 600e3) return false;
  record.fault('loading', 'the map has changed');
  if (playing) last.keep();
  restart('map');
  return true;
}
pieces.onOld = renew;
/** To another place, which has to load first: its streets, so that `place` can put the cab onto one, and then the city around it. */
let going = 0, goes = 0; // which move it is, or 0 when it is over; and how many there have been
async function go(spot, place) {
  const mine = (going = ++goes), to = inTown(spot);
  wasReady = pieces.calm = landmarks.calm = false; // the page is all there is to wait for
  sees(false);
  if (began < Infinity) for (const o of [hud, licence]) o.progress(0);
  for (let e; (e = await Promise.all([pieces.stand(to, spot.ride?.dest), landmarks.stand(to, Q.skyline)]).then(() => null, (e) => e)); ) { // without the streets there is no way on
    if (going !== mine || (e.status === 404 && renew())) return;
    await new Promise((ok) => setTimeout(ok, 2000));
    if (going !== mine) return;
  }
  await toSouth({ ...to, ride: spot.ride }, () => going !== mine);
  if (going !== mine) return; // somewhere else after all
  place();
  traffic.anew(), people.anew(); // the streets that the others were on go now
  going = 0;
  city.most = 1;
}
/** again: the old shift goes on. Otherwise a new one starts from nothing. */
function begin(again) {
  if (!again && was) record.note('anew', { rides: fares.done, euros: Math.round(fares.money), secs: was.secs, had: bought.lasting }); // it is gone for good, and they may ask where to
  const { done } = fares; // before that: what this browser knows of
  if (!again) fares.reset(), last.clear(), hud.stats(fares), freddo.fill();
  if (!again && was) known.forget();
  if (fares.talk.things) gives(fares.talk.things), (fares.talk.things = null); // after that: a new game begins with an empty cab
  void record.start({ touch: !!TOUCH, fresh: !done, quality: LEVEL, hour: clock.hour, weather: weather.rain > 0.1 ? 'rain' : 'dry', loadMs: hud.readyAt || 0 }, car, again || !was, done); // with nothing to go back to there was nothing yet: they were still choosing their graphics, perhaps
  void record.ready.then(() => record.tutorial === 'on' && fares.talk.look(true)).then(() => fares.rare.tried()); // the answers of that passenger are counted apart
  void record.ready.then(async () => record.streams && !game.followers && (game.followers = new (await import('./game/followers.js')).Followers(game, record.streams))).catch((e) => console.warn('[followers]', e.message));
  if (touch && done < RIDES) {
    const on = half('brakes');
    aid = on ? new Aid(car, record) : null;
    record.note('brakes', { on });
  }
  playing = true;
  if (!touch) void sound.relay?.load(); // the indicators have keys only
  if (again && was.spot) goOn();
  fares.whereabouts();
  // not every browser takes a button of a controller for a wish to hear something
  setTimeout(() => helm(), 4000);
  if (pad.on) setTimeout(() => sound.ctx?.state !== 'running' && hud.toast(touch ? 'Για να ακούσετε ήχο, αγγίξτε μία φορά την οθόνη' : 'Για να ακούσετε ήχο, κάντε ένα κλικ ή πατήστε ένα πλήκτρο', 8), 1200);
}
function goOn() {
  last.kept = true;
  const ride = was.spot.ride && revive(was.spot.ride, nav);
  record.note('again', { ride: !!ride });
  if (ride) fares.board(...ride);
  if (was.spot.dial >= 0) tune(was.spot.dial);
}
/** The other choice in the menu. */
hud.onAgain = (again) => {
  void (again && was.spot ? go(was.spot, () => asItWas(was.spot)) : go(FIRST, atFirst));
};

// ---- frame
const eye = new THREE.Vector3(), local = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
const back = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.045, Math.PI / 2, 0, 'YXZ'));
const REAR = new THREE.Vector3(0.3, 1.31, 0);
let then = performance.now(), dialAt = 0, sunAt = 0, sunlit = 1;
const winter = [10, 11, 0, 1, 2].includes(new Date(clock.moment).getMonth()); // for what they wear
let warm = false; // nothing is drawn before the shaders are ready
const worlds = () => [[view.current, scene, camera], [view.cab, cabin.scene, cabin.camera]];
let bringRest; // brings what the first picture did without
const mirror = {
  before: (front, rear) => city.eyes.look(front, rear),
  beforeRear: () => (cabin.hideRear.forEach((o) => (o.visible = false)), city.eyes.mirror(true)),
  afterRear: () => (cabin.hideRear.forEach((o) => (o.visible = true)), city.eyes.mirror(false)),
};

/** Nothing has got on for a while, with the page in sight. It would say 43% for ever: we write down where it stands, and tell them what they can do. */
const PATIENCE = 45e3;
let held = 0, mark = '';
function watch(ms) {
  const now = [stage, steps.n, city.built, arriving.at].join();
  if (now !== mark) return (mark = now), (held = 0), hud.slow(false);
  if (held < PATIENCE && (held += Math.min(ms, 1000)) >= PATIENCE) {
    const all = [...city.chunks.values()];
    record.fault('stuck', `${stage}: ${all.filter((c) => c.detail === 'on').length} of ${all.length} pieces ready, ${city.pending} to come, workers ${city.workers.filter((w) => w.up).length} of ${city.workers.length}, step ${steps.n}`);
    hud.slow(true);
  }
}

/** What a film is made with: the same cab and the same streets, while the game holds its breath. */
const set = {
  hud, car, city, traffic, people, signals, glints, fares, weather, sky, clock, view, cabin, sound, winter, look, sunlight, mirror, U, canvas, info: renderer.info,
  /** on: from now on the pictures are the film's. */
  hold(on) {
    film = on;
    record.filming(on);
    if (on && last.on) last.keep(); // should the phone close the page over it, the ride is paid
    sees(!on);
    sound.pause(on);
    sunAt = dialAt = 0;
    if (on) Object.assign(car, { v: 0, side: 0, yaw: 0 });
    else then = performance.now();
  },
};
// Where it cannot be made nobody hears of it. Whoever opens /?clip gets one of any talk, however dull
const redraws = FILMS && !/least|bare/.test(LEVEL); // a ride in its streets, for the film of it
if (DEBUG && params.has('pair')) fares.pair.always = params.get('pair') || 'any'; // all who wait are two: ?pair=mama for those (pairs.js), ?pair for any
if (params.get('clip') !== '0') able(...(DEBUG && params.get('clip') === 'test' ? [{ 360: ['vp09.00.31.08'] }] : [])).then((sizes) => Object.assign(fares.tape, { on: !!(set.sizes = sizes) && redraws, flat: !!sizes && !redraws && LEVEL !== 'bare', short: true }, params.has('clip') && { good: 0 }));
let tech;
/** Opens and closes what ui/tech.js shows. Hardly anybody ever asks for it, so it comes only then. */
async function technical() {
  const { Tech } = await import('./ui/tech.js').catch((e) => (console.warn('[tech]', e.message), {}));
  if (Tech) (tech ??= new Tech(root, { view, stats, card, about: () => about })).toggle();
}
if (params.has('tech')) void technical();
hud.graphics.details = technical;
let mine = 0; // ms that our own code took for the last picture
const soon = view.q.slow ? new Soon((now) => frame(now, true)) : null;
let undone = null; // how many pictures the card has not finished, while that is being tried
/** Whatever goes wrong with the passengers or at the kerb, the driver still has to see the road: on 28 Dec 2026 a slip in what a passenger says stopped every picture after it. */
const spared = (what, work, dt) => {
  try {
    work(dt);
  } catch (e) {
    record.fault(what, `${e.message} ${/[\w-]+\.js\S*?:\d+:\d+/.exec(e.stack)?.[0] ?? ''}`);
  }
};
const rides = (dt) => {
  fares.update(dt);
  if (map.here) return;
  tips.update(dt), pedals(tips.blocked(dt, input.gas, input.brake)), updates.update(dt, game), follow.update(dt, game, updates.on), top.update(dt, game, updates.on || follow.on), mates.update(dt, game, updates.on || follow.on);
};
const kerb = (dt) => street.update(dt, playing);
/** asked: when the screen did. early: it has not, but it is time (picture/soon.js). */
function frame(asked, early) {
  if (gone) return; // the card may be back before the page has started over, but what we have let go of cannot be sent to it again
  if (film) return licence.update(), readInput(0); // the city still hears where we stand, and whoever steps on the gas wants to drive
  const self = wasReady && soon, busy = !!self && stats.page > OURS, now = busy ? performance.now() : asked; // that long after it was asked, the screen's own time says little
  if (costs?.late && (undone ??= new Ahead(renderer.getContext())).count(performance.now()) >= MOST && costs.part === 'third' && now - then < ENOUGH) return soon.retry();
  if (!view.due(now, early === true ? null : asked, busy)) return void (self && self.ask(view.pace.drawn, busy));
  if (!wasReady && (hushed() || now - then < 70)) return; // while it loads the menu comes first
  soon?.drop();
  const real = Math.min((now - then) / 1000, 2), dt = Math.min(real, 0.06); // real: what has gone by for the player. A page that was not looked at gets two seconds of it
  if (!wasReady) watch(now - then);
  if (!costs?.on) stats.ms += (now - then - stats.ms) * 0.05;
  stats.scale = view.scale;
  stats.every = view.pace.every;
  if (view.timer) (stats.card = view.timer.ms.all), (stats.dots = view.timer.ms.dots);
  if (shop.garaged) view.pace.forget(); // how long a cab on a floor takes says nothing about the street
  else if (wasReady) view.adapt(now - then, stats.page, !!licence.started);
  const { info } = renderer;
  costs?.next(now - then, mine, info.render.calls, info.render.triangles, wasReady && allowed() && !!licence.started && !door.open && !covered() && (costs.timing ? stats.page > OURS && (about === 'bare' || stats.ms < 60) : about === 'bare' && stats.ms > SLOW), undone?.late); // on its way down it has no time for that
  tech?.frame(now, now - then);
  if (Q.radius > NEAR && view.scale < 0.8) sees(false);
  then = now;
  const from = performance.now();
  tick(dt, now, real);
  mine = performance.now() - from;
  if (costs?.late) undone?.sent(from);
  if (!costs?.on) stats.page += (mine - stats.page) * 0.05;
}
/** How far the head has to turn (to the left) for somebody who stands beside the cab to be inside the picture, arms and all: a little on a wide screen, more on an upright phone. */
function towards(p) {
  if (!p) return 0;
  const dx = p.x - car.x, dz = p.z - car.z, c = Math.cos(car.h), s = Math.sin(car.h), a = Math.atan2(EYE.z - dz * c + dx * s, dx * c + dz * s - EYE.x);
  return Math.sign(a) * THREE.MathUtils.clamp(Math.abs(a) + 0.24 - Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect), 0, 0.8);
}
/** Where the driver's eyes are, and all that depends on it. car, gaze: ours, or those of a film (src/clip). */
function look(dt, now, car, gaze) {
  eul.set(gaze.pitch - car.accel * 0.0015, -Math.PI / 2 + gaze.yaw, car.lateral * -0.0018);
  local.setFromEuler(eul);
  eye.copy(EYE);
  eye.x += -car.accel * 0.004 - Math.abs(Math.sin(gaze.yaw)) * 0.02;
  eye.y -= car.springs.seat; // pressed into the seat in a dip, and a little out of it over a crest
  eye.z += -car.lateral * 0.0045 + gaze.yaw * -0.05;
  cabin.camera.position.copy(eye);
  cabin.camera.quaternion.copy(local);
  camera.position.copy(eye).applyQuaternion(car.quat).add(car.pos);
  camera.quaternion.copy(car.quat).multiply(local);
  camera.updateMatrixWorld();
  fares.point(camera);
  if (DEBUG && window.dbg?.eye) {
    // free camera for looking at things from outside
    camera.position.set(...dbg.eye.at);
    camera.lookAt(...dbg.eye.to);
    camera.updateMatrixWorld();
  }
  cabin.scene.visible = !(DEBUG && window.dbg?.eye);
  gleam.update(camera, [traffic.seenNow ?? traffic.cars, traffic.others], signals, car.roofed);
  city.coast?.sea.shine(camera, city.around(car.x, car.z, 300), dt);
  view.rearCam.position.copy(REAR).applyQuaternion(car.quat).add(car.pos);
  view.rearCam.quaternion.copy(car.quat).multiply(back);
  view.rearCabCam.position.copy(REAR);
  view.rearCabCam.quaternion.copy(back);

  if (now - sunAt > 90) (sunAt = now), (sunlit = car.checkSun(csm.lightDirection.clone().negate()));
  const lights = U.night.value > 0.2 || weather.rain > 0.1 || weather.snow > 0.1;
  cabin.update(dt, {
    wheelAngle: car.steer * 5.2 * (1 + Math.abs(car.v) * 0.05), accel: car.accel, lateral: car.lateral, push: car.springs.push, rain: hall ? 0 : Math.max(weather.felt, snow.felt.value * MELTS), quat: car.quat,
    sunlit: hall ? 0 : sunlit, flash: flash.lit && !film && !hall ? flash.side : 0, travel: car.travel, speed: Math.abs(car.v), film: !!film || !!hall, onWipe: () => playing && !film && sound.wipe(),
  }, hall?.sky ?? sky);
  if (now - dialAt > 50) {
    dialAt = now;
    if (playing && !film && Math.abs(car.v) > 1) {
      const on = nav.under(car, 14, (e) => e.main && e.name);
      if (on) hud.street(nav.names[on.e.name]);
    }
    const h = Math.floor(clock.hour), m = Math.floor((clock.hour % 1) * 60);
    cabin.drawDials(Math.abs(car.v) * 3.6, car.rpm, petrol, { gear: gears.reads(car, input.gas), clock: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, lights, brake: input.hand });
  }
  headlights.update(car, lights ? Math.max(U.night.value, 0.1) : 0);
}
function sunlight() {
  csm.update();
  if (NEW && warm) ambient.update(camera.position.x, camera.position.z); // not while the card is busy with the shaders: the sun never stands still, so this never ends
}
let parked = false; // they are in the garage
let dry = [0, 0, 0, 0];
let hall = null; // the workshop, while one looks at it out of the cab
/** The garage is another place: nothing of the street goes on or is heard until they come back. Its cars and people go by the city's own clock, and are where they have to be then. */
function parks(on) {
  parked = on;
  if (on) (dry = [U.rain.value, U.wet.value, snow.felt.value, snow.lie.value]), (U.rain.value = U.wet.value = snow.felt.value = snow.lie.value = 0);
  else [U.rain.value, U.wet.value, snow.felt.value, snow.lie.value] = dry; // the shaders of the cab's own glass ask for it, and it does not rain in there
  sound.pause(on);
  shop.tunes(on);
  if (on) return void Object.assign(car, { v: 0, side: 0, yaw: 0 });
  hall = null, view.over(null);
  better.tries = null, cabin.tuck(false);
}
/** One picture of it: the cab on its stage, or its seats and the workshop outside the windows. */
function garaged(dt, now) {
  readInput(dt); // whoever stays on the gas wants to drive: `hold` in game/shop.js
  licence.update(); // the city still hears where we stand
  if (shop.paying) record.input = performance.now();
  view.rest(cramped(now) || !!shop.stage);
  if (shop.stage) return shop.stage.turn(dt);
  const { indoors } = shop;
  if (!indoors || !warm) return; // the page covers it, and what was there last is as good
  indoors.turn(dt);
  better.tries = indoors.look;
  cabin.tuck(indoors.kind === 'seats');
  hall = shop.hall(car, sky), view.over(hall);
  look(dt, now, car, indoors);
  better.update(dt, false);
  boards.update();
  own.update(dt, playing);
  if (!paying()) view.render(dt, mirror);
}
/** dt: seconds that the city goes on by. A picture that took long would be a jump, so on a slow machine it goes on more slowly. real: by the clock on the wall, for what is counted of the player. */
function tick(dt, now, real = dt) {
  U.time.value = now / 1000;
  if (clock.tick(dt, now)) weather.snap();
  nav.tell(clock.moment);
  if (wasReady && shop.garaged !== parked) parks(!parked);
  if (parked) return garaged(dt, now);
  input.hand = false;
  if (playing && !door.open && !licence.extra?.sign) readInput(dt);
  else if (playing) (input.gas = input.steer = 0), (input.hand = true); // reads something on the black screen, or the sign that a strike brings
  else input.gas = input.brake = input.steer = 0;
  if (car.clutch !== null && (!playing || door.open || licence.extra?.sign)) car.clutch = 1; // it does not die while they read

  const movers = [...traffic.cars, ...others.solid, ...trams.solid, ...(afloat?.solid ?? []), ...street.closed.solid, ...street.police.solid, ...street.onward.solid];
  if (blind && playing && !door.open) Object.assign(input, blind.drives(dt, movers));
  const does = aid && playing && fares.done < RIDES ? aid.drives(dt, input, weather.wet, movers) : input;
  car.update(dt, does, weather.wet, movers);
  if (playing) for (const h of car.hits) sound.crash(h.force), pad.shake(h.force / 9), record.hit(h, car, does), h.by && licence.ran(h);
  if (playing) street.police.witness(car.hits), dents.update(dt, car.hits, others.solid);
  if (car.pulse) playing && (sound.abs(), pad.shake(0.12, 50)), (car.pulse = false);
  if (car.told) {
    if (playing) sound.stall(car.told === 'died'), car.told === 'died' && (pad.shake(0.4, 160), hud.toast('Έσβησε. Πατήστε τον συμπλέκτη και ξαναπαίρνει', 4));
    car.told = null;
  }
  if (car.kerb) sound.kerb(car.kerb), pad.shake(car.kerb * 0.3, 70), (car.kerb = 0);
  const queued = queues(), tight = wasReady && cramped(now);
  if (wasReady) sky.waits = queued;
  view.rest(tight || (queued && entire));
  if (!tight) city.update(car.x, car.z, dt, playing ? 1 : 3);
  if (wasReady && playing) south.update(dt, car, fares), dytika.update(dt, car, fares);
  if (wasReady) pieces.update(car, !playing || fares.ride || fares.bound);
  else if (!going) {
    const near = [...city.chunks.values()].filter((c) => c.detail === 'on').length;
    city.most = Math.max(city.most || 1, city.pending);
    nearby = Math.max(nearby, 1 - city.pending / city.most);
    if (began < Infinity) for (const o of [hud, licence]) o.progress(Math.min(0.99, 1 - city.pending / city.most)); // another place, for which the rest is there
    if (warm && near >= Math.max(1, Math.floor(Q.detail / 80)) && city.pending < 3) { // in the middle of a block a phone needs no other
      wasReady = true;
      began = now;
      clearInterval(meter);
      hud.slow(false);
      const still = document.getElementById('still'); // the picture of a street has done its work
      still?.classList.add('off'), setTimeout(() => still?.remove(), 1300);
      // This runs once for each place, and whoever the city has sent elsewhere waits for `licence.ready()`: no step may keep the next one from happening (25 Dec: an error in the road sign left them at 99 % for good)
      const step = (does) => {
        try {
          does();
        } catch (e) {
          record.fault('start', e);
        }
      };
      step(() => street.onward.open());
      step(() => next('drive'));
      step(() => (stood.end(), made && made.end()));
      step(() => door.open || (hud.ready(), record.note('ready', { ...took, ...silent(), ...stood.tell(), ...(made && made.tell()), built: { ...built, ...city.when } })));
      step(() => licence.ready());
      through(bringRest?.(worlds, says ? settled : stands).then((more) => (entire = true, record.note('whole', { ms: Math.round(performance.now() - now), ...more })))), (bringRest = null);
      pieces.calm = landmarks.calm = city.far.calm = true;
      city.sx = NaN; // what else one sees from here can come now
      sees(true);
      void map.fetch(map.about(car));
      for (const work of unhurried.splice(0)) void sure(work, (e) => record.fault('loading', e));
      if (!/least|bare/.test(LEVEL)) people.passenger.load().catch((e) => record.fault('loading', e.message));
    }
  }
  car.gaze = car.h - gaze.yaw;
  if ((fares.tape.on || fares.tape.flat) && fares.ride) fares.tape.trace(car);
  if (fares.ride) fares.tape.drive(dt, car, () => [...traffic.cars, ...others.near], traffic.time, fares.talk.on);
  others.update(dt, car, licence.away);
  traffic.update(dt, car, weather.wet, U.night.value, clock.hour, clock.frame / 1000, others.near);
  signals.update(traffic.time, car.x, car.z);
  glints.update(traffic.time);
  trams.update(dt, car, traffic.time, sound, traffic.shared ? traffic.lag / 1000 : 0);
  afloat?.update(dt, car, traffic.time, ashore, clock.hour);
  metro.trains.update(car.x, car.z, traffic.time);
  if (playing && !hud.card?.holds) spared('fares', rides, dt);
  if (blind) spared('blind', (dt) => blind.update(dt), dt);
  if (playing) last.update(dt), known.update(dt), record.tick(real, Math.abs(car.v) * dt);
  petrol.update(dt, Math.abs(car.v) * dt, playing);
  garages.update(dt, playing), salons.update(dt, playing);
  if (shop.paying) record.input = performance.now();
  people.update(dt, car, weather.rain);
  flash.update(dt, now, car);
  if (touch) touch.flash(flash.side === BOTH ? BOTH : flash.side * turn(), flash.lit);
  licence.update();
  map.update(others.all);
  if (fares.ride) {
    people.setRider(fares.ride.p, -car.lateral, winter);
    sound.beside(inFront(fares.ride.p));
    people.rides(dt, { voice: game.followers?.mouth || sound.mouth(), heard: sound.listening, mood: fares.ride.mood, accel: car.accel, lateral: car.lateral, seat: car.springs.seat, shows: fares.ride.shows > fares.ride.t, kept: cabin.rightBusy }, fares.ride.p.mate && fares.pair.faces(sound.mouth()));
  }
  weather.update(dt, car, sky);
  sky.set(clock.hour, weather.cover);

  // driver's eyes: they drift back to the road once the car moves and the mouse rests
  if (gaze.free && (idle += dt) > 2.2 && Math.abs(car.v) > 4) (gaze.ty -= gaze.ty * Math.min(1, dt * 1.6)), (gaze.tp += (-0.06 - gaze.tp) * Math.min(1, dt * 1.6));
  const byHand = drag || gaze.free || gaze.stick, want = gaze.glance ? gaze.glance : byHand ? gaze.ty : towards(street.shows);
  gaze.to += (want - gaze.to) * Math.min(1, dt * (gaze.free ? 22 : gaze.glance || drag || gaze.stick ? 9 : 4));
  gaze.yaw = gaze.to + turning.update(dt, car) * Math.max(0, 1 - Math.abs(gaze.to) * 3); // whoever looks to the side is not looking where the cab goes
  gaze.pitch += (gaze.tp - gaze.pitch) * Math.min(1, dt * (gaze.free ? 22 : 9));
  view.see(playing ? WIDTHS[sight.wide] : 1); // the first page shows the street as its own picture does, with the boards in their places
  look(dt, now, car, gaze);
  better.update(dt, hud.mn?.shown === 'fine');
  boards.update();
  own.update(dt, playing);
  smoke.update(dt, playing); // smoking: after the cabin, before the sounds
  cross.update(dt, playing, does, weather.wet, movers);
  freddo.update(dt, playing);
  dial.update(dt, playing);
  moutza.update(dt, playing);
  sound.update(car, input.gas, weather.felt, weather.wet, weather.lie);

  spared('street', kerb, dt);
  if (queued) return;
  sunlight();
  if (!warm || ((door.open || covered()) && wasReady)) return; // nobody sees it
  renderer.info.reset();
  const from = performance.now();
  view.render(dt, mirror);
  if (!costs?.on) { // or it draws more than it need
    stats.draw += (performance.now() - from - stats.draw) * 0.05;
    stats.calls += (renderer.info.render.calls - stats.calls) * 0.05;
    stats.triangles += (renderer.info.render.triangles / 1000 - stats.triangles) * 0.05;
  }
  if (wasReady && (seen += dt) >= PROVED && seen - dt < PROVED) {
    const back = earn();
    if (back) record.note('earns', { back });
  }
  if (playing && Math.abs(car.v) < 0.05) view.eyes?.check(renderer, now);
}
await breathe();
sky.set(clock.hour, weather.cover); // its first light takes a while, and so does the first picture
await breathe();
renderer.setAnimationLoop(frame);
next('street');
clearInterval(paving); // from now on the pictures do it

if (DEBUG) {
  // Debug handle for testing from the console.
  window.dbg = { get aid() { return aid; }, get afloat() { return afloat; }, raise: () => afloat?.open(traffic.time), blind, set, took, petrol, better, inside: boards, own, bought, garage, salons, shop, others, trams, metro, licence, door, first, follow, updates, top, last, was, smoke, freddo, dial, moutza, record, tips, THREE, renderer, scene, camera, view, city, nav, car, traffic, people, weather, gleam, sky, cabin, fares, clock, input, keys, stats, U, tick, frame, paints: [TAXI, paintOf(40), paintOf(3)], gaze, sound, map, landmarks, street, pieces, south, start: enter, go };
}

shaders();
while (![...city.chunks.values()].some((c) => c.detail === 'on')) {
  await new Promise((go) => setTimeout(go, 30));
  if (stood.blind() > 150) city.update(car.x, car.z, 0.03, 3); // the graphics have no time for pictures while they make the shaders, and the streets do not need them to go on
}
await Promise.race([seated, new Promise((go) => setTimeout(go, 3000))]); // a slow one gets it while it drives
if (lean) await Promise.race([lean, new Promise((go) => setTimeout(go, 3000))]); // best before anything is made of it. A slow one gets them while it drives
next('compile');
look(0, performance.now(), car, gaze); // what the start may leave out is what is not in sight from there, and perhaps no picture has put the eyes there yet: without this most of the cab was missing at first
bringRest = await warmUp(renderer, worlds(), (whole) => ((view.frame = 2), view.render(0.016, mirror, whole)), () => record.fault('picture', 'shaders take over a minute'), next, photos, behind);
next('light');
sky.waits = false, sky.set(clock.hour, weather.cover);
if (NEW) await ambient.catchUp(camera.position.x, camera.position.z, () => done(renderer.getContext()));
if (steps.deaf >= 3) record.fault('picture', 'the card never says that it is done');
warm = true;
/** From now on nothing new may have its shader made in the picture where it is first seen: that would stand still. */
city.prepare = (o) => make(renderer, view.current, o, camera, scene).catch(() => {});
next('pieces');
