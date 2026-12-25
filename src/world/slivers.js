// Triangles whose three corners lie in one line. They face no side, so their normal is nothing at all, and to make it one long is 0 / 0. One would think that such a triangle
// is never seen, but the graphics card moves its corners to the nearest part of a dot, and then it has an area: along the edge of the Acropolis are fourteen, and on Windows each made a broken dot.
const SAID = 'transformedNormal = normalMatrix * transformedNormal;';

/** For three.js' defaultnormal_vertex: they face whoever looks. It asks no question, because Direct3D and Metal leave out what only holds for something that is not a number. */
export function turned(chunk) {
  if (!chunk.includes(SAID)) throw new Error('three.js turns its normals in another way now');
  return chunk.replace(SAID, 'transformedNormal = normalMatrix * transformedNormal + vec3( 0., 0., 1e-6 );');
}
