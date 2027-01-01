// Seats and dashboard as the driver has chosen them in the garage. Only for our own cab: nobody sees into those of others that well, and what they see there is the same in all of them (SEATS_GLSL in actors/models.js).
// Fetched by own.js for those who have any of it. But for the wooden beads (beads.js), which lie on the seats of the factory, it changes what the materials of the cabin say about themselves and no part of it, so it goes for whichever dashboard is in there, wears the shaders the cab has already, and costs nothing to draw.
import * as THREE from 'three';
import { GRAIN } from './kit.js';
import { again } from './pack.js';
import { beads } from './beads.js';

const HIDE = { grain: 'hide', size: 0.034, amount: 0.42, smudge: 0.4 }; // as the one on the wheel
const leather = (seat, seatSide) => ({ seat: { color: seat, roughness: 0.5, ...HIDE }, seatSide: { color: seatSide, roughness: 0.52, ...HIDE } });
/** By what is chosen: what the materials in cabin.mat are then. What is not here is as the factory had it. */
export const SEATS = { cream: leather(0xcdbd9c, 0xb5a27c), red: leather(0x7a1015, 0x560b0f), brown: leather(0x8a4f26, 0x69391a), blue: leather(0x1d3560, 0x142645), beads: { seat: { color: 0x3a3836 } } };
/** wood is the band across the dashboard, and the only one of them with lacquer on it, which goes with the shader: so a veneer, or a weave under resin, can only be there. */
export const DASHES = {
  wood: { dash: { color: 0x2f2018, roughness: 0.62 }, wood: { color: 0x7d4a20, figure: 1, roughness: 0.3 }, lower: { color: 0x54402f } },
  carbon: { dash: { color: 0x161718, roughness: 0.6 }, wood: { color: 0x1b1d20, roughness: 0.34, grain: 'weave', size: 0.011, amount: 0.62, figure: 0 }, lower: { color: 0x202123 } },
  white: { dash: { color: 0xb9b5aa, roughness: 0.6 }, wood: { color: 0xe6e3da, roughness: 0.2, figure: 0 }, lower: { color: 0xcfcbc0 } },
};
export const DYED = ['seat', 'seatSide', 'dash', 'wood', 'lower'];
const LEATHER = ['dash']; // this one belongs to the finer cab for as long as its pass runs: Extras in fine.js

export class Trim {
  constructor(cabin) {
    this.cabin = cabin;
    this.all = DYED.map((name) => {
      const m = cabin.mat[name], stock = { color: m.color.clone(), roughness: m.roughness, grain: { ...GRAIN.get(m) } };
      // the finer cab goes back to that, and not to what it finds when its pass begins
      return (m.userData.stock = stock), { name, m, stock };
    });
  }
  /** finer: the finer cab is on, and its leather stays. */
  show({ seats, dash }, finer = false) {
    const on = seats === 'beads';
    if (on && !this.beads) this.cabin.scene.add((this.beads = beads()));
    if (this.beads) this.beads.visible = on;
    const to = { ...SEATS[seats], ...DASHES[dash] };
    for (const { name, m, stock } of this.all) {
      if (finer && LEATHER.includes(name)) continue;
      const { color, roughness = stock.roughness, ...grain } = to[name] ?? {};
      color === undefined ? m.color.copy(stock.color) : m.color.set(color);
      m.roughness = roughness;
      if (GRAIN.has(m)) Object.assign(GRAIN.get(m), stock.grain, grain);
      again(m);
    }
  }
}
