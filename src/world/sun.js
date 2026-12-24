// The sun throws its shadows in three rings (rings.js), and three.js works out the whole light of the sun again for each of
// them. It is one sun: here the rings are first put together into one shadow, and then it shines once. The picture stays the
// same, and most programs of the street are a quarter shorter: an iPhone needs half a minute to make them all.

/** Goes after three's own shadow functions. The five places to look at are the same for all rings, so they are found once. */
export const RINGS = `
  #if defined(USE_CSM) && defined(CSM_FADE) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
    float ringShadow(sampler2DShadow ring, DirectionalLightShadow s, vec4 at, vec2 around[5]) {
      vec3 p = at.xyz / at.w;
      #ifdef USE_REVERSED_DEPTH_BUFFER
        p.z -= s.shadowBias;
      #else
        p.z += s.shadowBias;
      #endif
      float lit = 1.; // no early return and no loop: Direct3D is slow with both
      if (p.x >= 0. && p.x <= 1. && p.y >= 0. && p.y <= 1. && p.z <= 1.) {
        vec2 wide = s.shadowRadius / s.shadowMapSize;
        lit = (texture(ring, vec3(p.xy + around[0] * wide, p.z)) + texture(ring, vec3(p.xy + around[1] * wide, p.z))
          + texture(ring, vec3(p.xy + around[2] * wide, p.z)) + texture(ring, vec3(p.xy + around[3] * wide, p.z)) + texture(ring, vec3(p.xy + around[4] * wide, p.z))) * .2;
      }
      return mix(1., lit, s.shadowIntensity);
    }
  #endif`;

const ONCE = `#if defined( USE_SHADOWMAP ) && defined( CSM_FADE ) && defined( SHADOWMAP_TYPE_PCF )
    { // a block of its own: the leaves have names like these too
      float through = 0.;
      vec2 around[5];
      float turned = interleavedGradientNoise(gl_FragCoord.xy + uTurn) * PI2;
      around[0] = vogelDiskSample(0, 5, turned);
      around[1] = vogelDiskSample(1, 5, turned);
      around[2] = vogelDiskSample(2, 5, turned);
      around[3] = vogelDiskSample(3, 5, turned);
      around[4] = vogelDiskSample(4, 5, turned);
    #pragma unroll_loop_start
      for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
        {
          // two rings overlap a little, and one fades into the other there; the last one fades into no shadow
          vec2 ring = CSM_cascades[ i ];
          bool last = UNROLLED_LOOP_INDEX == CSM_CASCADES - 1;
          float middle = (ring.x + ring.y) / 2., edge = linearDepth < middle ? ring.x : ring.y, margin = .25 * edge * edge;
          float from = ring.x - margin / 2., to = ring.y + margin / 2.;
          if (linearDepth >= from && (linearDepth < to || last)) {
            float part = clamp(min(linearDepth - from, to - linearDepth) / margin, 0., 1.);
            float shade = receiveShadow ? ringShadow(directionalShadowMap[ i ], directionalLightShadows[ i ], vDirectionalShadowCoord[ i ], around) : 1.;
            through += last && linearDepth > middle ? mix(1., shade, part) : shade * part;
          }
        }
      }
    #pragma unroll_loop_end
      directionalLight = directionalLights[ 0 ];
      getDirectionalLightInfo( directionalLight, directLight );
      directLight.color *= through;
      RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
    }
  `;

/** The light text of CSM, with the part that adds the rings up replaced. */
export function oneSun(text) {
  const from = text.indexOf('#if defined( USE_SHADOWMAP ) && defined( CSM_FADE )'), to = text.indexOf('#elif defined (USE_SHADOWMAP)', from);
  if (from < 0 || to < 0) throw new Error('CSM: its light has changed');
  return text.slice(0, from) + ONCE + text.slice(to);
}
