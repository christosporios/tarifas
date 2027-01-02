// What answers three.js when it asks a canvas for WebGL. WAY is set by the program.
import { webgl } from './angle.js';
import { drawn } from './wgpu.js';
globalThis.webgl = (canvas) => {
  if (WAY === 'angle') return webgl(canvas);
  const gl = drawn(canvas), { picture } = globalThis;
  globalThis.picture = (now) => { picture(now), gl.done(); };
  return gl;
};
