// The headlights of the cab: the low beam of a real car. three.js makes a round cone of a spotlight, and it meets the road at such a
// flat angle that nothing was seen of it. Here the light lies on the road, ends in an edge just under the height of the lamps, and
// rises a little on the right, where the pavement is. It costs what the cone did: every material works out that one light anyway.
import * as THREE from 'three';

const HIGH = 0.72, FRONT = 1.9, AHEAD = 20; // metres: the lamps over the road and before the middle of the cab, and where the slope of the road is taken from
export const BEAM = 15; // how strong they are at night

const LOW = /* glsl */ `float fThrown = 1.; // what is made to throw light back to the driver, signs and number plates, has more
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 to = geometryPosition - spotLight.position, on = - spotLight.direction, up = viewMatrix[ 1 ].xyz, right = normalize( cross( on, up ) );
		float d = max( dot( to, on ), .01 ), x = dot( to, right ) / d, y = dot( to, cross( right, on ) ) / d;
		float below = smoothstep( .012, -.022, y - .16 * clamp( x, 0., .3 ) );
		float wide = exp( -3.6 * x * x ), near = d / 13.;
		light.color = spotLight.color * step( .02, d ) * wide * mix( .035 * smoothstep( .8, .2, y ), 1., below ) * smoothstep( 85., 45., d ) / ( 1. + near * near ) * fThrown;
		if ( spotLight.distance > 100. && d > .02 ) {
			float mainBeam = exp( -12. * x * x - 68. * y * y ) * ( 1. - smoothstep( 105., spotLight.distance, d ) );
			light.color += spotLight.color * mainBeam * min( fThrown, 2. ) / ( 1. + d * d / 640. );
		}
		light.direction = normalize( up * .3 - normalize( to ) ); // asphalt is rough and throws back more than a smooth floor would
		light.visible = true;
	}
`;

/** Goes after the text of three.js that holds its lights. */
export function lowBeam(text) {
  const from = text.indexOf('void getSpotLightInfo('), to = text.indexOf('#endif', from);
  if (from < 0 || to < 0) throw new Error('three.js: its spotlight has changed');
  return text.slice(0, from) + LOW + text.slice(to);
}

export class Headlights {
  constructor(scene) {
    this.light = new THREE.SpotLight(0xffefd8, 0);
    scene.add(this.light, this.light.target);
  }
  /** strength: 0 when they are off, 1 in the dark. They nod with the cab and follow the slope of the road. */
  update(car, strength) {
    const c = Math.cos(car.h), s = Math.sin(car.h), at = (d) => [car.x + c * d, car.z + s * d], [x, z] = at(FRONT), [tx, tz] = at(FRONT + AHEAD);
    this.light.distance = car.highBeam ? 165 : 0;
    this.light.intensity = BEAM * (car.highBeam ? Math.max(0.45, strength) : strength);
    this.light.position.set(x, car.y + HIGH, z);
    this.light.target.position.set(tx, car.y + HIGH - 0.12 + car.road(tx, tz) - car.road(car.x, car.z) + AHEAD * car.springs.nod, tz);
  }
}
