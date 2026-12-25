import assert from 'node:assert/strict';
import { test } from 'node:test';
import { free, once } from './free.js';

test('arrays and canvases are gone at once', () => {
  const a = new Uint8Array(64), b = new Uint32Array(a.buffer, 0, 4), canvas = { width: 512, height: 512 };
  free(a, { canvas }, undefined, null);
  assert.deepEqual([a.length, b.length, canvas.width, canvas.height], [0, 0, 0, 0]);
  const wasm = new Uint8Array(new WebAssembly.Memory({ initial: 1 }).buffer);
  free(wasm); // cannot be given back like this, and that is no reason to stop
  assert.equal(wasm.length, 65536);
});
test('a texture keeps its dots until the graphics card has them', () => {
  const data = new Uint8Array(16), t = once({ image: { data } });
  assert.equal(t.image.data.length, 16);
  t.onUpdate();
  assert.deepEqual([data.length, t.image.data, t.onUpdate], [0, null, null]);
});
