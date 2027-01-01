// The road signs to the other cities, over the lane before the cab where a shift begins: a tall post behind the kerb, two arms and a blue board for each city. Whoever presses one
// on the first page drives there: the menu lays its link where the board is (ui/menu.js), so the post stands among the trees and the scooters, and the words are as sharp as any other.
// As long as the menu is there its link is all one sees of the board, so that it can sway. It belongs to the first page alone: when somebody begins to drive all of it is gone, behind the black
// screen that comes between the two (ui/door.js), and nobody meets it in the street (the owner, 26 Dec 2026).
import * as THREE from 'three';
import { angle } from '../angle.js';
import { turn } from '../side.js';

export const AWAY = 5; // so many boards have room on the printed sheet (kit.js)
export const BOARD = { w: 3.9, h: 1.3, gap: 0.12 }; // metres, before it is made larger
const AHEAD = 12.4, POST = 0.13, BEHIND = 0.6, KERB = 2.4, LEAVE = 0.1, ARM = 0.12, LONG = 15; // metres: from the eye, half as thick, how far behind the kerb it stands at least, where the kerb is if nobody knows, from the post to the board, how thick an arm is, how long the post is where nobody knows the ground
/** Where the middle of it is seen, between the name of the game and the mirror: to the right and up, for each metre ahead, and how many times its size it is.
    Upright screens show less of the street, so it is one of the large ones there. */
const WIDE = { right: 0.161, up: 0.4, s: 0.97 }, TALL = { right: 0.08, up: 0.366, s: 1.46 }, CLEAR = 8; // pixels, from the name of the game
/** More than three are a little smaller, so that all of them together are hardly higher than three. */
const FULL = 3, SMALLER = 0.85;

const _v = new THREE.Vector3();
/** Where all of it hangs for so many cities, in metres, as `camera` sees it from a cab at `car`. room: how many pixels the poster takes on the left. kerb(x, z): how far to the right of there the pavement begins. */
function hang(cities, room, car, camera, kerb) {
  const { right, up, s: one } = innerWidth < innerHeight ? TALL : WIDE, s = one * (cities > FULL ? SMALLER : 1), w = BOARD.w * s, sharp = innerHeight / 2 / Math.tan((camera.fov * Math.PI) / 360), c = Math.cos(car.h), n = Math.sin(car.h), T = turn(), at = (a, r) => [car.x + c * a - n * r * T, car.z + n * a + c * r * T]; // r: to the right as one sees it, which where they drive on the left is over the other half of the street: the name of the game is on the left everywhere
  camera.updateMatrixWorld();
  const eye = camera.position, free = (room + CLEAR - innerWidth / 2) / sharp + w / 2 / AHEAD, ray = _v.set(T * Math.max(right, free), up, -1).applyQuaternion(camera.quaternion), far = AHEAD / (ray.x * c + ray.z * n), [mx, my, mz] = [eye.x + ray.x * far, eye.y + ray.y * far, eye.z + ray.z * far];
  const ahead = (mx - car.x) * c + (mz - car.z) * n, middle = T * ((mz - car.z) * c - (mx - car.x) * n);
  const step = (BOARD.h + BOARD.gap) * s, high = cities * step - BOARD.gap * s, low = my + (BOARD.h * s) / 2 - high; // more than one: the first is where a single one would be
  const side = Math.max(kerb(...at(ahead, 0)) + BEHIND, middle + w / 2 + LEAVE + POST), from = middle - w * 0.36, rows = Array.from({ length: cities }, (_, k) => low + (cities - 1 - k) * step);
  return {
    s, at, ahead, side, from, top: low + high + 0.12,
    boards: rows.map((y) => ({ at: at(ahead, middle), y, half: [(w / 2) * -n, (w / 2) * c], tall: BOARD.h * s })),
    arms: rows.flatMap((y) => [0.24, 0.76].map((part) => y + part * BOARD.h * s)), // how high the upper edge of each is
  };
}
/** Where the camera sees a place, in pixels. */
const seen = (camera) => (x, y, z) => { _v.set(x, y, z).project(camera); return [((turn() * _v.x + 1) / 2) * innerWidth, ((1 - _v.y) / 2) * innerHeight]; };
/** The boards as the menu wants them: { left, right, top, bottom, turn } in pixels. */
const onScreen = (camera, boards) => boards.map(({ at: [x, z], y, half, tall }) => {
  const see = seen(camera), [l, r] = [-turn(), turn()].map((k) => [0, tall].map((up) => see(x + half[0] * k, y + up, z + half[1] * k)));
  return { left: (l[0][0] + l[1][0]) / 2, right: (r[0][0] + r[1][0]) / 2, top: (l[1][1] + r[1][1]) / 2, bottom: (l[0][1] + r[0][1]) / 2, turn: Math.atan2(r[0][1] - l[0][1], r[0][0] - l[0][0]) };
});
/** The same before there is a street, for the picture that is there until then (app/(game)/still.tsx). lean: how the driver's view is turned where a shift begins, up and to the side (LOOK.lean). kerb: as for hang(), where something is between the street and the pavement (LOOK.kerb).
    post: what is to be drawn of the rest of it, [on its shady side?, its four corners], down to far below the ground: the picture says what stands before it. */
export function sketch(cities, room, [pitch, roll], kerb = KERB) {
  const camera = new THREE.PerspectiveCamera(angle(innerWidth / innerHeight), innerWidth / innerHeight, 0.1, 50);
  camera.rotation.set(pitch, -Math.PI / 2, roll, 'YXZ');
  const { at, ahead, side, from, top, boards, arms } = hang(cities, room, { x: 0, z: 0, h: 0 }, camera, () => kerb), see = seen(camera);
  const face = (dark, [a, r], [b, q], up, low) => [dark, [[a, r, up], [b, q, up], [b, q, low], [a, r, low]].map(([a, r, y]) => { const [x, z] = at(a, r); return see(x, y, z); })];
  return {
    boards: onScreen(camera, boards),
    post: [...arms.map((y) => face(true, [ahead, from], [ahead, side], y, y - ARM)), face(true, [ahead + POST, side - POST], [ahead - POST, side - POST], top, top - LONG), face(false, [ahead - POST, side - POST], [ahead - POST, side + POST], top, top - LONG)],
  };
}

export class Onward {
  constructor(st, to) {
    Object.assign(this, { st, g: st.g, to, all: [], boards: [], hung: [], solid: [], on: '', seen: false });
  }
  /** The street has come out: from now on it is the one that tells the menu where its links are. It comes out once more where the city sends somebody, and then there is no menu: so this does nothing else. */
  open() { this.seen = true; }
  update(playing) {
    if (!this.to.length) return;
    const { car } = this.g, { mn } = this.g.hud;
    if (playing) return void (this.all.length && this.clear());
    if (!mn) { // they are getting in: the link has gone, and it takes the black screen a moment to cover the street
      for (const b of this.boards) if (!b.on) this.st.things.show(b, true);
      return;
    }
    const room = mn.room, at = `${car.x.toFixed(2)} ${car.z.toFixed(2)} ${car.h.toFixed(3)} ${innerWidth} ${innerHeight} ${room}`;
    if (at !== this.on) (this.on = at), this.clear(), room !== null && this.stand(room);
    if (this.seen) this.g.camera.updateMatrixWorld(), mn.signs(onScreen(this.g.camera, this.hung));
  }
  clear() {
    for (const it of this.all) this.st.things.drop(it);
    (this.all = []), (this.boards = []), (this.hung = []), (this.solid = []), (this.post = null);
  }
  stand(room) {
    const { car, nav, city, camera } = this.g, { things } = this.st, { s, at, ahead, side, from, top, boards, arms } = hang(this.to.length, room, car, camera, (x, z) => this.kerb(nav, x, z));
    const [x, z] = at(ahead, side), foot = city.H(x, z), h = car.h + Math.PI, [ax, az] = at(ahead + 0.1, turn() < 0 ? side : from);
    this.post = things.put('onwardPost', x, foot, z, h, { s: [1, top - foot, 1], blob: [0.6, 0.6] });
    this.hung = boards;
    this.boards = boards.map(({ at: [bx, bz], y }, k) => things.put(`onward${k}`, bx, y, bz, h, { s })).filter(Boolean);
    for (const b of this.boards) things.show(b, false);
    this.all = [this.post, ...this.boards, ...arms.map((y) => things.put('onwardArm', ax, y, az, car.h, { s: [1, 1, side - from] }))].filter(Boolean);
    this.solid = [{ x, z, h, len: POST * 2, hw: POST, is: 'post' }];
  }
  /** Metres from here to the kerb on the right as one sees it, or to where people walk if there is a bicycle path before that. */
  kerb(nav, x, z) {
    const { car } = this.g, on = nav.under({ x, z, deck: car.deck }, 25);
    if (!on) return KERB;
    const right = turn() * ((x - on.x) * -Math.sin(car.h) + (z - on.z) * Math.cos(car.h));
    const [, , dx, dz] = nav.at(on.e, on.s, 1), side = dx * Math.cos(car.h) + dz * Math.sin(car.h) > 0 ? turn() : -turn();
    return on.e.hw - right + (nav.beyond(on.e, side)?.[0] || 0);
  }
}
