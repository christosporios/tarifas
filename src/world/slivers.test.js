import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ShaderChunk } from 'three';
import { turned } from './slivers.js';

test('a normal that is nothing gets a direction before anybody makes it one long', () => {
  const text = turned(ShaderChunk.defaultnormal_vertex);
  assert.ok(text.includes('transformedNormal = normalMatrix * transformedNormal + vec3( 0., 0., 1e-6 );'));
  assert.ok(ShaderChunk.normal_vertex.includes('normalize( transformedNormal )'), 'where it would be 0 / 0');
});

test('another text of three.js is refused, so that an update does not pass unseen', () => {
  assert.throws(() => turned('void main() {}'));
});
