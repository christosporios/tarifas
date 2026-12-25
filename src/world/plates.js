// The two names on a street corner. On a phone their letters are a millimetre high from twelve metres away, and whoever can read them then has passed the corner.
// So there a plate that is further away is drawn larger: on the screen it stays as it is from NEAR metres, until it would be more than MOST times its size.
const NEAR = 7.5, MOST = 2.2;

/** Where a corner of a plate is, in one number: `along` metres from the post to the right of whoever reads it, `up` metres over the middle between the two plates. Both less than 2. */
export const held = (along, up) => -(1000 + Math.round((along + 2) * 100) * 1000 + Math.round((up + 2) * 100));

/** For the vertex shader of whatever has writing on it: `glow` is such a number, or what it is for all others. Sets vGlow.x. lit: the glow of these plates. */
export const PLATE = (lit, grows) => /* glsl */ `
if (glow < -999.) {
  vGlow.x = ${lit.toFixed(1)};
  ${grows ? `float h_ = -glow - 1000., a_ = floor(h_ / 1000.); vec3 from_ = vec3(normal.z, 0., -normal.x) * (a_ / 100. - 2.) + vec3(0., (h_ - a_ * 1000.) / 100. - 2., 0.);
  transformed += from_ * (clamp(distance((modelMatrix * vec4(position - from_, 1.)).xyz, cameraPosition) / ${NEAR.toFixed(1)}, 1., ${MOST.toFixed(1)}) - 1.);` : ''}
}`;
