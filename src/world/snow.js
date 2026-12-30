// Snow that lies: on New Year's Day only (snowAt in game/season.js). It is no shape of its own. Every material of the street paints white what faces the sky, by the uniform `lie`.
// Whether it can is settled before the first shader is made: on all other days the shaders are, to the letter, what they are without this file.

/** on: the page was opened on the day or the evening before. lie: how much has settled, felt: how hard it snows on the cab itself, none under a roof. */
export const snow = { on: false, lie: { value: 0 }, felt: { value: 0 } };

const WORLD = 'cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz';
/** What moves takes its pattern along, or the patches would run over the bonnet. The paint tells one car from the next: some stood under a roof until just now. */
const CAR = { at: 'vLoc + vec3(vPaint.xy * 7., vPaint.z * 9.).xzy', first: 'sLess = .16 * fract(dot(vPaint, vec3(17.3, 31.7, 53.1))) - .06;', after: 'fCoat *= 1. - sCover;' };
/** Which materials it lies on, by their names in lit(). at: where a dot is, for the pattern. top: how well a slope holds it. first: before it is known how much; sLess, how much less, and sTop, 0 where none can lie. after: what else changes under it. */
const ON = {
  building: {}, prop: {}, bark: {}, gloss: {}, landmark: {}, skyline: {}, built: {}, terrain: {}, 'terrain-near': {},
  // Wide streets stay black, with slush along the kerb; in narrow ones only the wheels have cleared it. On pavements people have walked, on squares less
  ground: {
    first: `if (vLayer == 6) sTop = 0.;
      else if (vLayer == 0) {
        sTop = 0.;
        #ifdef PHOTO
          if (vTurn < .7) {
            float sRut = (abs(rL) - .78) / .34 + (b.g - .5) * 1.4;
            sSlush = rOn * smoothstep(.95, .1, rK + (b.g - .5) * 1.6 + (a.r - .5));
            sQuiet = rOn * smoothstep(5.4, 4., rK + abs(rD)) * (1. - .92 * exp(-sRut * sRut));
            sTop = max(sSlush, sQuiet);
          }
        #endif
      } else sLess = vLayer == 1 ? -.015 : vLayer == 2 || vLayer == 8 ? -.075 : 0.;`,
    after: 'fWater *= 1. - smoothstep(.1, .45, sCover);', // the smallest rest of it would mirror the lamps in full
  },
  street: { top: 'smoothstep(.15, .7, sN.y)' }, // the Christmas trees too, whose branches slope
  solid: { first: 'if (uKind > 2) sTop = 0.;' }, // flags and water
  leaf: { top: '.85 * smoothstep(.1, .75, sN.y) * (1. - fruit)' },
  car: CAR, carmodel: CAR, carfinery: CAR, heavy: CAR,
};

/** Goes into a shader that has all else already. */
export function settle(name, shader) {
  const how = ON[name];
  if (!how) return;
  shader.uniforms.uLie = snow.lie;
  const own = /uniform[^;]*\btNoise\b/.test(shader.fragmentShader) ? '' : 'uniform sampler2D tNoise; ';
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${own}uniform float uLie;`)
    // The light all round is asked for a little earlier than usual, because it knows what lies under a roof or below the ground
    .replace('#include <lights_physical_fragment>', `
      float sCover = 0.;
      {
        vec3 sN = normalize((vec4(normal, 0.) * viewMatrix).xyz), sW = ${WORLD}, sP = ${how.at ?? 'sW'};
        #if defined(PHOTO) && !defined(AMBIENT_READ)
          ambientAt(sW, sN);
          #define AMBIENT_READ
        #endif
        vec2 sX = dFdx(sP.xz), sY = dFdy(sP.xz); // out here: within a branch the card cannot work them out
        float sTop = ${how.top ?? 'smoothstep(.62, .88, sN.y)'}, sLess = 0., sSlush = 0., sQuiet = 0.;
        if (uLie > .003 && sTop > .01) {
          ${how.first ?? ''}
          vec3 s1 = textureGrad(tNoise, sP.xz * .037, sX * .037, sY * .037).rgb, s2 = textureGrad(tNoise, sP.xz * .29 + .4, sX * .29, sY * .29).rgb, s3 = textureGrad(tNoise, sP.xz * 1.9, sX * 1.9, sY * 1.9).rgb;
          float deep = s1.g * .4 + s2.r * .38 + s3.b * .22, edge = mix(.68, .465, uLie) + sLess;
          sCover = smoothstep(edge - .05, edge + .08, deep) * sTop * smoothstep(0., .08, uLie);
          #ifdef PHOTO
            sCover *= 1. - aBore * ambK;
          #endif
          vec3 white = mix(vec3(.82, .85, .89) * (.9 + .2 * s3.g), vec3(.36, .37, .385) * (.6 + .8 * s2.g), step(.001, sSlush) * (1. - .7 * sQuiet));
          diffuseColor.rgb = mix(diffuseColor.rgb, white, sCover * .94);
          roughnessFactor = mix(roughnessFactor, sSlush > 0. ? .55 : .93, sCover);
          metalnessFactor *= 1. - sCover;
          normal = normalize(mix(normal, normalize((viewMatrix * vec4(s3.r - .5, 4., s3.g - .5, 0.)).xyz), .75 * sCover)); // it fills the joints
          ${how.after ?? ''}
        }
      }
      #include <lights_physical_fragment>`);
}
