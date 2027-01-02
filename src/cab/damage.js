// The four panels face +X, -X, -Z, +Z in the cab's own frame. Keep the
// condition of this car independent of its upgrades and of the fare penalties.
export class Damage extends EventTarget {
  constructor(enabled = true) {
    super();
    this.enabled = enabled;
    this.repair();
  }

  repair() {
    this.zones = [0, 0, 0, 0];
    this.peak = [0, 0, 0, 0];
    this.until = [0, 0, 0, 0];
    this.time = 0;
    this.refresh();
  }

  refresh() {
    const [front, back, left, right] = this.zones;
    this.power = 1 - .42 * front;
    this.grip = 1 - .14 * back - .08 * (left + right);
    this.brake = 1 - .12 * front - .06 * back;
    this.pull = .027 * (right - left);
    this.worst = Math.max(...this.zones);
    this.dispatchEvent(new Event('change'));
  }

  // Several contact points and physics substeps may report the same blow.
  // In a short window per panel, charge only the increase over the peak.
  dent(i, amount) {
    if (!(amount >= .005) || this.zones[i] >= 1) return false;
    if (this.time >= this.until[i]) {
      this.peak[i] = 0;
      this.until[i] = this.time + .35;
    }
    if (amount <= this.peak[i]) return false;
    this.zones[i] = Math.min(1, this.zones[i] + (amount - this.peak[i]));
    this.peak[i] = amount;
    return true;
  }

  update(dt, hits, heading) {
    if (!this.enabled) return;
    this.time += dt;
    if (!hits.length) return;
    const c = Math.cos(heading), s = Math.sin(heading);
    let changed = false;
    for (const { force, way, by, shoved } of hits) {
      // Normal closing speed in m/s, not road speed. Ignore parking taps.
      if (by || shoved || !(force > 3) || !way) continue;
      const [x, z] = way;
      const along = x * c + z * s, side = z * c - x * s;
      const severity = Math.min(1.35, (force ** 2 - 9) / 310);
      if (this.dent(along > 0 ? 0 : 1, severity * along ** 2)) changed = true;
      if (this.dent(side < 0 ? 2 : 3, severity * side ** 2)) changed = true;
    }
    if (changed) this.refresh();
  }
}

// Only the driver's bonnet is visible from the seat. Work from the original
// coordinates each time, so one click on repair restores even the smallest fold.
export function dentBonnet(geometry, damage) {
  const pos = geometry.getAttribute('position'), base = pos.array.slice();
  damage.addEventListener('change', () => {
    const [front, , left, right] = damage.zones;
    for (let i = 0; i < base.length; i += 3) {
      const x = base[i], z = base[i + 2], side = z < 0 ? left : right;
      const weight = Math.max(0, 1 - ((x - 1.75) / .55) ** 2) * Math.max(0, 1 - (z / .67) ** 2);
      const crease = .055 + .035 * Math.cos(20 * x + 3 * z) + .018 * Math.sin(24 * z);
      pos.array[i + 1] = base[i + 1] + weight * crease * (front + side * Math.abs(z));
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });
}
