// What every vehicle in the street is made of: parts that know their colour and what is drawn on them, all in one mesh.
import * as THREE from 'three';
import { curve } from '../cab/kit.js';

/** The light of the indicators. Weak and nearly without green: what we show pictures with turns every strong orange into cream. */
export const AMBER = 'vec3(.8, .07, 0.)';
/** Gives a part its colour and surface: paint 0/1, roughness, kind, wheel centre (the last number: how far to the side, more than half a metre), roof and shoulder heights. */
export function dress(g, { color = [1, 1, 1], paint = 0, rough = 0.4, kind = 0, wheel = null, lines = null }) {
  const n = g.attributes.position.count, P = g.attributes.position;
  const col = new Float32Array(n * 3), m = new Float32Array(n * 3), w = new Float32Array(n * 3), l = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    col.set(color, i * 3);
    m.set([paint, rough, kind], i * 3);
    if (wheel) w.set(wheel, i * 3);
    if (lines) l.set(lines(P.getX(i)), i * 2);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('surf', new THREE.BufferAttribute(m, 3));
  g.setAttribute('hub', new THREE.BufferAttribute(w, 3));
  g.setAttribute('lines', new THREE.BufferAttribute(l, 2));
  g.deleteAttribute('uv');
  if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
  return g;
}

/** Smooth height or width along the car, from a few control points running front to back. */
export function rail(points) {
  const c = curve(points, 160).map(([x, y]) => [x, y]);
  return (x) => {
    if (x >= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++)
      if (x >= c[i][0]) return c[i][1] + ((c[i - 1][1] - c[i][1]) * (x - c[i][0])) / (c[i - 1][0] - c[i][0] || 1);
    return c[c.length - 1][1];
  };
}
