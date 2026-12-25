// The paint of the city's cabs under lacquer: lit by the same street lamps as every other car, with the street ahead mirrored in it.
import * as THREE from 'three';
import { CITY } from '#here';
import { lamplight, U } from '../world/materials.js';
import { LAMP_GLSL } from '../world/lamplight.js';
import { roundU, ROUND_GLSL } from '../world/round.js';

export function paintMaterial(view, camera) {
  const m = new THREE.MeshPhysicalMaterial({ color: CITY.cab.bonnet, roughness: 0.42, specularIntensity: 0.6, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide });
  m.userData.car = { value: new THREE.Matrix4() }; // car space to world
  m.onBeforeCompile = (s) => {
    const round = !!view.round;
    Object.assign(s.uniforms, round ? roundU : {}, {
      tLamp: lamplight.map, uLampAt: lamplight.at, uLampFar: lamplight.far, uLampEye: lamplight.eye, uLampOn: U.night, uCar: m.userData.car, uWet: U.wet, tNoise: U.noise,
      tStreet: { get value() { return view.current.texture; } }, // this frame's street, already drawn
      uLens: { get value() { return camera.projectionMatrix.elements; } },
    });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        ${LAMP_GLSL}
        ${round ? ROUND_GLSL : ''}
        uniform sampler2D tStreet, tNoise; uniform mat4 uCar, uLens; uniform float uWet; varying vec3 vCar;
        /** What a mirror here would show of the picture in front of the car. Past its edge only the general colour is left, mixed with the sky. */
        vec3 street(vec3 r, float blur, vec3 sky, float rough){
          // a touch higher than it should be: right behind the rim nothing is drawn
          vec2 q = vec2(uLens[0][0], uLens[1][1]) * r.xy / max(-r.z, .05) * .5 + vec2(.5, .508), o = max(abs(q - .5) - .42, 0.);
          float far = smoothstep(0., .45, max(o.x * .6, o.y)), ahead = smoothstep(.0, .25, -r.z);
          vec3 c = min(textureLod(tStreet, clamp(q, .03, .97), blur + 6. * far).rgb, vec3(6.));
          // low rays to the side end on houses and road, not in the sky
          vec3 most = sky * mix(.2, .7, smoothstep(.05, .6, dot(r, (viewMatrix * vec4(0., 1., 0., 0.)).xyz)));
          #ifdef ROUND
            vec3 at = (uCar * vec4(vCar, 1.)).xyz; vec4 k = roundAt(at, normalize(mat3(uCar) * (vec4(r, 0.) * viewMatrix).xyz), rough);
            most = mix(most, k.rgb + max(1. - k.a, 0.) * sky * .9, roundTrust(at));
          #endif
          sky = most;
          return mix(sky, c, ahead * (1. - .5 * far) * .92);
        }`)
      // on the very rim the surface already turns away, and would sparkle
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        float rim = smoothstep(.0, .1, dot(normal, normalize(vViewPosition))); material.clearcoat *= rim; material.specularF90 *= rim;`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        {
          vec3 rN = normalize(geometryClearcoatNormal), rV = reflect(-geometryViewDir, rN);
          clearcoatRadiance = street(rV, 1.5, clearcoatRadiance, material.clearcoatRoughness);
          radiance = street(rV, 5.5, radiance, material.roughness);
        }`)
      .replace('#include <opaque_fragment>', `
        if (uLampOn > .01) {
          vec3 l = lampLight((uCar * vec4(vCar, 1.)).xyz, normalize(mat3(uCar) * (vec4(normal, 0.) * viewMatrix).xyz));
          // the eye takes sodium light for whiter than it is, or yellow would turn brown
          outgoingLight += diffuseColor.rgb * mix(l, vec3(dot(l, vec3(.4, .45, .15))), .3) * .36;
        }
        #include <opaque_fragment>`);
  };
  return m;
}
