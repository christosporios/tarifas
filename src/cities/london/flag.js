// The little Greek flag in the London cab, on a stick before the passenger's seat. Passengers from home see it as they get in (`finds` in talk.js). It is of cloth, and no wind blows in a cab: a thin rod holds its upper edge, the rest hangs down from that in soft folds, and swings only as the cab does.
const AT = { x: 0.7, z: 0.235 }, W = 0.108, H = 0.072, POLE = 0.16, WIDE = 768, HIGH = 512; // metres, and dots of its picture
const M = 18, N = 32; // points down the cloth and along it
const { abs, cos, max, min, PI, sin } = Math;

/** Nine stripes and the cross, the cross where whoever drives reads it first. */
function paint(g, w, h) {
  const s = h / 9, blue = '#0d5eaf';
  for (let i = 0; i < 9; i++) (g.fillStyle = i % 2 ? '#f4f4f0' : blue), g.fillRect(0, i * s, w, s + 1);
  (g.fillStyle = blue), g.fillRect(0, 0, s * 5, s * 5);
  (g.fillStyle = '#f4f4f0'), g.fillRect(s * 2, 0, s, s * 5), g.fillRect(0, s * 2, s * 5, s);
  // threads, a little darker where they go under, and the hem with its stitches
  g.fillStyle = 'rgba(10, 20, 45, .1)';
  for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, h);
  for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
  const hem = 15;
  (g.fillStyle = 'rgba(10, 20, 45, .13)'), g.fillRect(0, 0, w, hem * 1.8), // the wide one is for the rod
  g.fillRect(0, h - hem, w, hem), g.fillRect(w - hem, hem, hem, h - hem * 2), g.fillRect(0, hem, hem, h - hem * 2);
  (g.strokeStyle = 'rgba(255, 255, 255, .5)'), (g.lineWidth = 2), g.setLineDash([9, 7]), g.strokeRect(hem, hem, w - hem * 2, h - hem * 2), g.setLineDash([]);
}
/** How high the threads stand, for the light: a plain weave, over and under. */
function weave(g, w, h) {
  (g.fillStyle = '#808080'), g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) (g.fillStyle = ((x + y) / 6) % 2 ? '#c4c4c4' : '#3e3e3e'), g.fillRect(x, y, 5, 5);
}
/**
 * A point of the cloth: a along it from the stick, b down it, both from 0 to 1. Its upper edge lies on the rod, so it is straight; the folds begin below that and are deepest at the lower edge.
 * swing: how far the lower edge is from hanging straight down, in metres, along the cab; ripple: how far the folds have moved on.
 */
export function cloth(a, b, swing = 0, ripple = 0) {
  const loose = b * (1.6 - 0.6 * b), deep = 0.0105 * loose * (0.55 + 0.45 * sin(a * 3.3 + 0.4)), t = a * 13.5 + 0.9 * b + ripple, fold = sin(t) + 0.35 * sin(t * 1.7 + 1.9);
  const along = a * W - W * 0.11 * loose * (a - 0.35) + 0.0016 * cos(t * 2) * loose, free = a * a; // the corner away from the stick hangs a little lower
  return [fold * deep + swing * b * b, POLE - 0.007 - b * H * (1 + 0.05 * free) + (swing * swing * b) / H / 2 - 0.0016 * sin(t) * loose, -along - 0.0015];
}

export default function flag({ THREE, canvas, rise, skin, stuff, topAt }) {
  const mesh = (geo, mat, to) => { const m = new THREE.Mesh(geo, mat); (m.castShadow = m.receiveShadow = true), to.add(m); return m; };
  const face = canvas(WIDE, HIGH), threads = canvas(WIDE, HIGH), all = new THREE.Group(), stick = new THREE.Group();
  paint(face.g, WIDE, HIGH), weave(threads.g, WIDE, HIGH), all.add(stick);
  const geo = skin(Array.from({ length: M }, (_, r) => Array.from({ length: N }, (_, k) => cloth(1 - k / (N - 1), r / (M - 1))))), { position, uv } = geo.attributes;
  // its first point is at the free end, for a driver reads from the stick on (src/side.js)
  for (let r = 0, i = 0; r < M; r++) for (let k = 0; k < N; k++, i++) uv.setXY(i, k / (N - 1), 1 - r / (M - 1));
  mesh(new THREE.CylinderGeometry(0.0012, 0.0014, POLE, 8).translate(0, POLE / 2, 0), stuff({ color: 0xb98b52, roughness: 0.5 }), stick);
  mesh(new THREE.SphereGeometry(0.0032, 12, 8).translate(0, POLE, 0), stuff({ color: 0xc9983c, metalness: 1, roughness: 0.3 }), stick);
  mesh(new THREE.CylinderGeometry(0.013, 0.0155, 0.009, 24).translate(0, 0.0045, 0), stuff({ color: 0x17181b, roughness: 0.4 }), stick);
  // the rod, with a small knob at its end
  mesh(new THREE.CylinderGeometry(0.001, 0.001, W + 0.007, 8).rotateX(PI / 2).translate(0, POLE - 0.0065, -(W + 0.007) / 2), stuff({ color: 0xb98b52, roughness: 0.5 }), stick);
  mesh(new THREE.SphereGeometry(0.0021, 10, 8).translate(0, POLE - 0.0065, -W - 0.007), stuff({ color: 0xc9983c, metalness: 1, roughness: 0.3 }), stick);
  const sheet = mesh(geo, stuff({ map: face.t, bumpMap: threads.t, bumpScale: 0.5, roughness: 0.94, sheen: 0.5, sheenRoughness: 0.6, sheenColor: 0xc9d6ea, side: THREE.DoubleSide }), stick);
  sheet.frustumCulled = false; // it moves within a box that was measured once
  let pad = null, at = 0, pace = 0, ripple = 0, drawn = [9, 9];
  return {
    all,
    /** pad: what it stands on now. swing: how the beads at the mirror swing. */
    update(on, swing, dt = 0) {
      if (on !== pad) (pad = on), stick.position.set(AT.x, topAt(AT.x, AT.z) + rise(AT.x, AT.z, on), AT.z);
      stick.rotation.set(swing.b * 0.06, 0, swing.a * 0.06);
      // light cloth on a rod: it lags behind when the cab brakes or turns, swings a few times and hangs still again
      const step = min(dt, 0.05), to = max(-0.022, min(0.022, swing.a * 0.05 + swing.b * 0.02));
      pace += ((to - at) * 190 - pace * 5.5) * step, at += pace * step, ripple += step * min(3, abs(pace) * 26);
      if (abs(at - drawn[0]) < 0.0002 && abs(ripple - drawn[1]) < 0.01) return;
      drawn = [at, ripple];
      for (let r = 0, i = 0; r < M; r++) for (let k = 0; k < N; k++, i++) position.setXYZ(i, ...cloth(1 - k / (N - 1), r / (M - 1), at, ripple));
      (position.needsUpdate = true), geo.computeVertexNormals();
    },
  };
}
