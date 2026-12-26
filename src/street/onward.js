// The road signs to the other cities, over the lane before the cab where a shift begins: a tall post behind the kerb, two arms and a blue board for each city. Whoever presses one
// on the first page drives there: the menu lays its link over the board (ui/menu.js), so the post stands among the trees and the scooters, and the words are as sharp as any other.
// For whoever drives it is a sign like the others, until it is far behind.
import * as THREE from 'three';

export const BOARD = { w: 3.9, h: 1.3, gap: 0.12 }; // metres, before it is made larger
const AHEAD = 12.4, POST = 0.13, BEHIND = 0.6, KERB = 2.4, LEAVE = 0.1; // metres: from the eye, half as thick, how far behind the kerb it stands at least, where the kerb is if nobody knows, from the post to the board
/** Where the middle of it is seen, between the name of the game and the mirror: to the right and up, for each metre ahead, and how many times its size it is.
    Upright screens show less of the street, so it is one of the large ones there. */
const WIDE = { right: 0.161, up: 0.4, s: 0.97 }, TALL = { right: 0.08, up: 0.366, s: 1.46 }, CLEAR = 8; // pixels, from the name of the game
const FAR = 70; // metres until it is taken away, once somebody drives

const _v = new THREE.Vector3();
export class Onward {
  constructor(st, to) {
    Object.assign(this, { st, g: st.g, to, all: [], boards: [], solid: [], on: '', seen: false });
  }
  /** The street has come out: from now on the menu may show its links. It comes out once more where the city sends somebody, and then there is no menu: so this does nothing else. */
  open() { this.seen = true; }
  update(playing) {
    if (!this.to.length) return;
    const { car } = this.g;
    if (playing) {
      if (this.post && Math.hypot(this.post.x - car.x, this.post.z - car.z) > FAR) this.clear();
      return;
    }
    const { mn } = this.g.hud;
    if (!mn) return; // they are getting in
    const room = mn.room, at = `${car.x.toFixed(2)} ${car.z.toFixed(2)} ${car.h.toFixed(3)} ${innerWidth} ${innerHeight} ${room}`;
    if (at !== this.on) (this.on = at), this.clear(), room !== null && this.stand(room);
    if (this.seen) this.tell(mn);
  }
  clear() {
    for (const it of this.all) this.st.things.drop(it);
    (this.all = []), (this.boards = []), (this.solid = []), (this.post = null);
  }
  /** room: how many pixels the poster takes on the left. */
  stand(room) {
    const { car, nav, city, camera } = this.g, { things } = this.st, { right, up, s } = innerWidth < innerHeight ? TALL : WIDE, w = BOARD.w * s, sharp = innerHeight / 2 / Math.tan((camera.fov * Math.PI) / 360), c = Math.cos(car.h), n = Math.sin(car.h), at = (a, r) => [car.x + c * a - n * r, car.z + n * a + c * r];
    camera.updateMatrixWorld();
    const eye = camera.position, free = (room + CLEAR - innerWidth / 2) / sharp + w / 2 / AHEAD, ray = _v.set(Math.max(right, free), up, -1).applyQuaternion(camera.quaternion), far = AHEAD / (ray.x * c + ray.z * n), [mx, my, mz] = [eye.x + ray.x * far, eye.y + ray.y * far, eye.z + ray.z * far];
    const ahead = (mx - car.x) * c + (mz - car.z) * n, middle = (mz - car.z) * c - (mx - car.x) * n, h = car.h + Math.PI, o = { far: FAR + 20 };
    const step = (BOARD.h + BOARD.gap) * s, high = this.to.length * step - BOARD.gap * s, low = my + (BOARD.h * s) / 2 - high; // more than one: the first is where a single one would be
    const side = Math.max(this.kerb(nav, ...at(ahead, 0)) + BEHIND, middle + w / 2 + LEAVE + POST), [x, z] = at(ahead, side), foot = city.H(x, z);
    this.post = things.put('onwardPost', x, foot, z, h, { ...o, s: [1, low + high + 0.12 - foot, 1], blob: [0.6, 0.6] });
    this.all.push(this.post);
    const [bx, bz] = at(ahead, middle), [ax, az] = at(ahead + 0.1, middle - w * 0.36), long = side - middle + w * 0.36;
    this.to.forEach((_, k) => {
      const y = low + (this.to.length - 1 - k) * step;
      for (const part of [0.24, 0.76]) this.all.push(things.put('onwardArm', ax, y + part * BOARD.h * s, az, car.h, { ...o, s: [1, 1, long] }));
      this.boards.push(things.put(`onward${k}`, bx, y, bz, h, { ...o, s, half: [(w / 2) * -n, (w / 2) * c], tall: BOARD.h * s }));
    });
    this.all = [...this.all, ...this.boards].filter(Boolean);
    this.boards = this.boards.filter(Boolean);
    this.solid = [{ x, z, h, len: POST * 2, hw: POST, is: 'post' }];
  }
  /** Metres from here to the kerb on the right, or to where people walk if there is a bicycle path before that. */
  kerb(nav, x, z) {
    const { car } = this.g, on = nav.under({ x, z, deck: car.deck }, 25);
    if (!on) return KERB;
    const right = (x - on.x) * -Math.sin(car.h) + (z - on.z) * Math.cos(car.h);
    const [, , dx, dz] = nav.at(on.e, on.s, 1), side = dx * Math.cos(car.h) + dz * Math.sin(car.h) > 0 ? 1 : -1;
    return on.e.hw - right + (nav.beyond(on.e, side)?.[0] || 0);
  }
  /** Tells the menu where on the screen the boards are. */
  tell(mn) {
    const { camera } = this.g;
    camera.updateMatrixWorld();
    const see = (x, y, z) => { _v.set(x, y, z).project(camera); return [((_v.x + 1) / 2) * innerWidth, ((1 - _v.y) / 2) * innerHeight]; };
    mn.signs(this.boards.map((b) => {
      const [l, r] = [-1, 1].map((k) => [0, b.tall].map((y) => see(b.x + b.half[0] * k, b.y + y, b.z + b.half[1] * k)));
      return { left: (l[0][0] + l[1][0]) / 2, right: (r[0][0] + r[1][0]) / 2, top: (l[1][1] + r[1][1]) / 2, bottom: (l[0][1] + r[0][1]) / 2, turn: Math.atan2(r[0][1] - l[0][1], r[0][0] - l[0][0]) };
    }));
  }
  /** Somebody is off to another city: the board that comes towards them is the one in the page. */
  off(k) {
    const board = this.boards[k]; // none where the poster covers the street
    if (board) this.st.things.show(board, false), (board.far = 0);
  }
}
