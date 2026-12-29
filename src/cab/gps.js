// The GPS on the windscreen, for whoever has bought one: a thing from 2009 on a sucker, made by nobody one has heard of. What it knows is in game/gps.js, what it draws in gps-screen.js.
// Fetched by own.js. All of it wears the shaders that the cab has already.
import * as THREE from 'three';
import { SMALL } from '../level.js';
import { TOUCH } from '../ui/touch.js';
import { bought } from '../game/bought.js';
import { Gps } from '../game/gps.js';
import { called } from '../game/way.js';
import { compiled, frame, mesh, panel, rbox, stuff, tube } from './kit.js';
import { paint } from './gps-screen.js';
import { Voice } from './gps-voice.js';

const W = 0.186, H = 0.117, DEEP = 0.017; // metres
const VIEW = [0.164, 0.0923]; // its screen, 16 by 9
const SIZE = SMALL ? [352, 198] : [640, 360], PACE = SMALL ? 0.24 : 0.12; // pixels, and seconds from one picture to the next
/** x: ahead, y: up, z: to the right of the middle of the cab; turn: towards the driver, lean: back; cup: where the sucker holds, seen from the device. up: on a phone held upright. */
const PLACE = { at: [0.5, 1.045, -0.6], turn: -0.3, lean: 0.1, up: { at: [0.45, 1.05, -0.53], turn: -0.2, lean: 0.1 }, touch: { at: [0.4, 1.06, -0.575], turn: -0.3, lean: 0.12 } };
const FACE = -Math.PI / 2; // towards the back of the cab
/** What it says when nobody listens to it, one after the other. Its voice has the same lines. */
const AGAIN = ['Επανυπολογισμός…', 'Επανυπολογισμός. Πάλι.', 'Όπως θέλετε.', 'Εσείς ξέρετε.'];
const SAYS = { sky: 'Αναζήτηση δορυφόρων…', calc: 'Υπολογισμός…', idle: 'Πού πάμε;', there: 'Φτάσατε. Πάρκινγκ δεν υπάρχει.', bye: 'Εσείς ξέρετε.' };
const BYE = 1.6; // seconds from the press until its screen is dark
const cap = (t) => t[0].toUpperCase() + t.slice(1);

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w, c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { g: c.getContext('2d'), t };
}

export class Device {
  constructor(game, view, bans) {
    Object.assign(this, { g: game, view, way: new Gps(game, bans), later: 0, near: 0, bye: 0, group: null, drawn: '' });
    this.voice = new Voice(game, this.way);
  }
  /** Makes it and hands it to the card. */
  async make() {
    const { cabin } = this.g, M = cabin.mat, all = new THREE.Group(), box = new THREE.Group();
    this.screen = canvas(...SIZE);
    this.draw();
    mesh(rbox(W, H, DEEP, 0.0075, 4), M.plastic, box);
    mesh(panel(W - 0.004, H - 0.004, 0.006).translate(0, 0, DEEP / 2 + 0.0002), stuff({ color: 0x07080a, roughness: 0.18, clearcoat: 1 }), box, false);
    mesh(frame(W - 0.003, H - 0.003, 0.0065, 0.0009).translate(0, 0, DEEP / 2), M.satin, box, false);
    mesh(panel(...VIEW, 0.0015).translate(0, 0.0052, DEEP / 2 + 0.0006), stuff({ color: 0x050505, roughness: 0.2, clearcoat: 0.6, emissive: 0xffffff, emissiveMap: this.screen.t, emissiveIntensity: 0.85 }), box, false);
    const name = canvas(256, 32);
    name.g.fillStyle = '#07080a', name.g.fillRect(0, 0, 256, 32);
    name.g.fillStyle = '#9aa0a6', name.g.font = '700 23px Arial', name.g.textAlign = 'center', name.g.textBaseline = 'middle';
    name.g.fillText('Α Ρ Ι Α Δ Ν Η', 128, 17);
    mesh(panel(0.048, 0.006, 0.0005).translate(0, -H / 2 + 0.0072, DEEP / 2 + 0.0005), stuff({ map: name.t, roughness: 0.3 }), box, false);
    // off, it has a red light, as everything that is not really off. On the left: on a phone held upright the steering wheel is before the other corner
    this.light = mesh(new THREE.CircleGeometry(0.0013, 12).translate(0.012 - W / 2, -H / 2 + 0.0072, DEEP / 2 + 0.0006), stuff({ color: 0x200000, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 1.6 }), box, false);
    this.light.visible = false;
    // the arm goes ahead to the windscreen, and the wire down to the lighter
    mesh(tube([[0, -0.01, -DEEP / 2], [0, 0.0, -0.04], [0, -0.03, -0.085], [0, -0.02, -0.14]], 0.0055, 24), M.rubber, box);
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 24).rotateX(Math.PI / 2).translate(0, -0.008, -DEEP / 2 - 0.004), M.plastic, box);
    mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.01, 28).rotateX(0.9).translate(0, -0.018, -0.147), M.rubber, box);
    mesh(tube([[0.06, -H / 2 + 0.004, -0.002], [0.066, -H / 2 - 0.03, -0.006], [0.075, -H / 2 - 0.075, -0.03], [0.11, -H / 2 - 0.1, -0.06]], 0.0016, 28, false, 6), M.rubber, box, false);
    all.add(box);
    this.group = all;
    this.put();
    box.visible = false;
    cabin.scene.add(all);
    cabin.hideRear.push(all); // the mirror does without, and shows it again after that
    await compiled(this.view, cabin, [all]);
    this.ready = true;
  }
  /** Where it is seen: that depends on how the picture is held. */
  put() {
    this.up = this.g.cabin.camera.aspect < 1;
    const { at, turn, lean } = this.up ? PLACE.up : TOUCH ? PLACE.touch : PLACE;
    this.group.position.set(...at);
    this.group.children[0].rotation.set(-lean, FACE - turn, 0, 'YXZ');
  }
  /** has: whether it is still there. A new game starts without. */
  update(dt, has, playing) {
    if (!this.ready) return;
    const { way, g: { cabin } } = this, on = has && !bought.off;
    this.group.children[0].visible = has;
    if (on !== way.on) on ? way.wake() : way.sleep();
    if (!has) return;
    if (cabin.camera.aspect < 1 !== this.up) this.put();
    this.light.visible = !on;
    if (on) way.update(dt);
    else this.bye -= dt;
    if (playing) this.voice.update(dt, on);
    const t = way.turn, near = way.shows === 'way' ? Math.min(1, Math.max(0, 1 - (t?.at ?? way.left) / 160)) : 0;
    this.near += (near - this.near) * Math.min(1, dt * 1.5); // it comes closer slowly
    if ((this.later -= dt) < 0) (this.later = PACE), this.draw();
  }
  /** The driver has pressed it. */
  pressed() {
    this.later = 0;
    this.bye = bought.off ? BYE : 0;
    if (bought.off) this.voice.bye();
  }
  /** Whether it is there in the picture, at x and y from -1 to 1. room: as much more to each side, for a finger. */
  at(x, y, [u, v]) {
    if (!this.ready || !this.group.children[0].visible) return false;
    const { camera } = this.g.cabin, [box] = this.group.children, { matrixWorld } = box, spots = [-1, 1].flatMap((i) => [-1, 1].map((j) => new THREE.Vector3((i * W) / 2, (j * H) / 2, DEEP / 2).applyMatrix4(matrixWorld).applyMatrix4(camera.matrixWorldInverse)));
    if (spots.some((p) => p.z > -0.05)) return false; // behind the driver
    const all = spots.map((p) => p.applyMatrix4(camera.projectionMatrix)), xs = all.map((p) => p.x), ys = all.map((p) => p.y);
    return x > Math.min(...xs) - u && x < Math.max(...xs) + u && y > Math.min(...ys) - v && y < Math.max(...ys) + v;
  }
  draw() {
    const { way, screen, g: { nav, car, clock, petrol, garages } } = this, { turn, dest } = way, shows = way.on ? way.shows : this.bye > 0 ? 'bye' : 'off', [w, h] = SIZE, night = clock.hour < 6.3 || clock.hour > 18.2 ? 1 : 0;
    // it stands at the light: the same picture once more would be for nothing
    const key = shows === 'off' ? shows : [shows, Math.round(car.x * 4), Math.round(car.z * 4), Math.round(car.h * 80), Math.round(this.near * 40), night, way.strays, dest?.x, turn?.x, nav.grown].join();
    if (key === this.drawn) return;
    this.drawn = key;
    const u = way.plan?.turns[1], on = way.here();
    paint(screen.g, w, h, {
      fuel: petrol.all, garages: garages?.all, next: petrol.next,
      nav, x: car.x, z: car.z, h: car.h, night, shows, turn, near: this.near,
      line: shows === 'way' ? way.line(700) : [], end: shows === 'way' ? [dest.px, dest.pz] : null, then: turn && u?.gap < 90 ? u : null, left: way.left, time: way.time, on,
      says: shows === 'calc' && way.again ? AGAIN[(way.strays - 1) % AGAIN.length] : shows === 'way' ? this.name(turn) : SAYS[shows], hint: shows === 'idle' && !TOUCH ? 'Χάρτης: M' : '',
    }, SMALL);
    screen.t.needsUpdate = true;
  }
  /** The street to turn into, or what to do where it has no name. */
  name(turn) {
    const { way } = this, { on } = way.plan, name = turn ? turn.street || turn.stay : on && called(on);
    return name?.[0] || cap(turn ? way.ways.act({ ...turn, street: null, stay: null })[0] : 'ευθεία');
  }
}
