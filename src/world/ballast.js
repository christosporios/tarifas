const FULL = 2.1, ENDS = 3, SQUARE = 32; // metres from the middle of a track to that of the cab: up to the first it is all on the ballast, from the second on not at all

/** Where the ballast lies, for the cab (src/cab/drive.js): players drove along the railway of Athens as if it were a street (the owner, 30 Dec 2026). */
export class Ballast {
  constructor() {
    this.cells = new Map();
  }
  add(tracks) {
    for (const flat of tracks) for (let k = 2, a = flat[0] / 10, b = flat[1] / 10; k < flat.length; k += 2) {
      const x = a + flat[k] / 10, z = b + flat[k + 1] / 10, s = [a, b, x, z], [i0, i1] = [Math.min(a, x) - ENDS, Math.max(a, x) + ENDS].map((v) => Math.floor(v / SQUARE)), [j0, j1] = [Math.min(b, z) - ENDS, Math.max(b, z) + ENDS].map((v) => Math.floor(v / SQUARE));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) this.cells.has(i + ',' + j) ? this.cells.get(i + ',' + j).push(s) : this.cells.set(i + ',' + j, [s]);
      (a = x), (b = z);
    }
  }
  /** 1 for a cab on the tracks or between two of them, 0 for one beside them. */
  at(x, z) {
    let near = ENDS;
    for (const [ax, az, bx, bz] of this.cells.get(Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE)) || []) {
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      near = Math.min(near, Math.hypot(ax + dx * t - x, az + dz * t - z));
    }
    return Math.min(1, (ENDS - near) / (ENDS - FULL));
  }
}
