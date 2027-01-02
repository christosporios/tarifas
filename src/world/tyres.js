// What the tyres leave on the road: black marks and a little smoke when the cab slides, a spray of water behind every car when the
// road is wet, and the potholes of cab/potholes.js drawn where the wheels will find them. All of it lies flat on the asphalt and
// follows its slope, also on a bridge. Three draw calls, and the cloud is hidden when nothing is flying.
import * as THREE from 'three';
import { potholes } from '../cab/potholes.js';

const HOLES = 40, STREAKS = 560, SPRAY = 1600; // potholes drawn, pieces of skid mark kept, drops and puffs in the air
const v = new THREE.Vector3(), up = new THREE.Vector3(), across = new THREE.Vector3(), orientation = new THREE.Matrix4();

/** A flat piece width by length at x, z, turned by h and lying on the slope of the road under it. */
function stamp(car, x, z, h, width, length, y) {
  const c = Math.cos(h), s = Math.sin(h);
  v.set(c, car.road(x + c * 0.5, z + s * 0.5) - car.road(x - c * 0.5, z - s * 0.5), s);
  across.set(-s, car.road(x - s * 0.5, z + c * 0.5) - car.road(x + s * 0.5, z - c * 0.5), c);
  up.crossVectors(across, v).normalize();
  return orientation.makeBasis(across.multiplyScalar(width), v.multiplyScalar(length), up).setPosition(x, y, z);
}
/** Many such pieces in one draw call. ink: two numbers of each, for the shader. */
function stamps(count, shader, uniforms) {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.setAttribute('ink', new THREE.InstancedBufferAttribute(new Float32Array(count * 2), 2));
  const mesh = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: `attribute vec2 ink; varying vec2 p, data;
      void main(){p = uv * 2. - 1.; data = ink; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);}`,
    fragmentShader: `uniform float now, wet, night; varying vec2 p, data; void main(){${shader}}`,
  }), count);
  mesh.count = 0;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.renderOrder = 2;
  return mesh;
}

export class Tyres {
  constructor(scene) {
    this.time = 0;
    const uni = this.uniforms = { now: { value: 0 }, wet: { value: 0 }, night: { value: 0 } };
    // a ragged dark hole with a lighter broken edge, and water standing in it when it rains
    this.pits = stamps(HOLES, `
      float a = atan(p.y,p.x) + data.y;
      float r = length(p) + sin(a*7.)*.044 + sin(a*17.)*.028 + cos(a*29.)*.016;
      float grain = fract(sin(dot(floor(p*41.),vec2(54.,27.)))*425.43);
      vec3 surface = vec3(.024,.022,.021) * (.6 + grain);
      surface += vec3(.14) * smoothstep(.60,.78,r) * (.55 + p.y*.4) * grain;
      surface = mix(surface,vec3(.077,.095,.114), wet * (1. - smoothstep(.35,.68,r)));
      gl_FragColor = vec4(surface * (1. - night*.78), (1. - smoothstep(.69,.93,r))*.91);`, uni);
    // rubber on the asphalt, fading in half a minute, sooner in the rain
    this.tracks = stamps(STREAKS, `
      float age = (now - data.x) / mix(29., 8., wet);
      float marks = (1. - smoothstep(.65,1.,abs(p.x))) * smoothstep(1.,.56,abs(p.y)) * (.79 + .18*sin(18.*p.x));
      gl_FragColor = vec4(.008,.007,.006, marks * data.y * (1. - smoothstep(.55,1.,age)));`, uni);
    this.next = this.dot = 0;
    // drops fall, mist spreads, smoke rises: life is (born, how long, how strong), and a long life is smoke
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'velocity', 'life']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(3 * SPRAY), 3).setUsage(THREE.DynamicDrawUsage));
    this.cloud = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false,
      vertexShader: `
        attribute vec3 velocity, life;
        uniform float now, night;
        varying vec4 tint;
        void main(){
          float t = now - life.x, age = t / max(life.y,.01), smoke = step(.8,life.y);
          vec3 pos = position + velocity * t;
          pos.y += mix(-4.9,.18,smoke)*t*t;
          vec4 eye = modelViewMatrix * vec4(pos,1.);
          gl_Position = projectionMatrix * eye;
          float mist = (1. - smoke) * step(.60,life.y);
          float diameter = mix(17. + age * 23., 58. + age * 200., mist);
          gl_PointSize = clamp(mix(diameter, 122. + age * 610.,smoke) / max(-eye.z,1.), 1.4, 128.);
          tint = vec4(mix(vec3(.71,.81,.91),vec3(.52,.49,.46),smoke) * (1. - night * .69),
            life.z * (1. - mist * .82) * (1. - smoothstep(.06,1.,age)) * smoothstep(.04,.11,pos.y-position.y+.09) * smoothstep(.6,2.,-eye.z));
          if(age >= 1. || life.z <= 0.) gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: `varying vec4 tint; void main(){gl_FragColor = vec4(tint.rgb,tint.a*(1.-smoothstep(.06,.5,length(gl_PointCoord-.5))));}`,
    }));
    this.cloud.frustumCulled = false;
    this.cloud.renderOrder = 4;
    scene.add(this.cloud, this.pits, this.tracks);
  }

  /** Before the cab moves: the potholes around it, looked for again every 15 metres. car.holes is what drive.js feels. */
  roads(car) {
    if (this.last && Math.hypot(car.x - this.last.x, car.z - this.last.z) < 15 && Math.abs(car.deck - this.last.deck) < 1.5) return;
    this.last = { x: car.x, z: car.z, deck: car.deck };
    const mesh = this.pits, ink = mesh.geometry.attributes.ink;
    const old = car.holes || [];
    car.holes = potholes(car.nav, car.x, car.z);
    mesh.count = car.holes.length;
    car.holes.forEach((p, i) => {
      p.contact = old.find((o) => o.seed === p.seed && o.x === p.x)?.contact || 0; // a wheel that is in one stays in it
      const y = car.road(p.x, p.z);
      p.deck = y - car.city.H(p.x, p.z);
      mesh.setMatrixAt(i, stamp(car, p.x, p.z, 0, p.r * 2.35, p.r * 2.35, y + 0.024));
      ink.setXY(i, p.depth, p.seed % 60);
    });
    ink.needsUpdate = mesh.instanceMatrix.needsUpdate = true;
  }

  /** Two black marks behind the rear wheels, a piece for every 18 cm the cab slides. */
  trail(car, strength) {
    const last = this.previous;
    if (last && Math.hypot(last.x - car.x, last.z - car.z) < 0.18 && strength > 0) return;
    const c = Math.cos(car.h), s = Math.sin(car.h), mesh = this.tracks;
    this.previous = strength > 0 ? { x: car.x, z: car.z, h: car.h } : null;
    if (!last || !this.previous) return;
    for (const o of [-0.78, 0.78]) {
      const x = car.x - 1.35 * c - o * s, z = car.z - 1.35 * s + o * c;
      const X = last.x - 1.35 * Math.cos(last.h) - o * Math.sin(last.h), Z = last.z - 1.35 * Math.sin(last.h) + o * Math.cos(last.h);
      const length = Math.hypot(x - X, z - Z), cx = (x + X) / 2, cz = (z + Z) / 2;
      if (length > 9 || length < 0.02) continue; // the cab was placed somewhere else
      const i = this.next++ % STREAKS;
      mesh.setMatrixAt(i, stamp(car, cx, cz, Math.atan2(z - Z, x - X), 0.25, length * 1.28, car.road(cx, cz) + 0.026));
      mesh.geometry.attributes.ink.setXY(i, this.time, strength);
      mesh.count = Math.min(STREAKS, this.next);
      mesh.instanceMatrix.needsUpdate = mesh.geometry.attributes.ink.needsUpdate = true;
    }
  }

  /** n drops of water (or puffs of smoke) thrown up by the wheels of mover, the cab or any other car. */
  emit(car, mover, n, smoke) {
    const a = this.cloud.geometry.attributes, c = Math.cos(mover.h), s = Math.sin(mover.h);
    const back = (mover.len || 4.65) * 0.284, width = (mover.hw || 0.9) * 0.86;
    const y = car.road(mover.x, mover.z) + 0.1;
    for (let j = Math.floor(n + Math.random()); j > 0; j--) {
      const i = this.dot++ % SPRAY, side = i % 2 ? 1 : -1;
      const x = (smoke || i % 4 < 2 ? -back : back) - Math.random() * 0.16, z = side * width;
      const push = smoke ? mover.v * 0.33 : mover.v * (0.13 + Math.random() * 0.43), fan = side * (0.25 + Math.random() * (smoke ? 1.2 : 3.2));
      a.position.setXYZ(i, mover.x + x * c - z * s, y, mover.z + x * s + z * c);
      a.velocity.setXYZ(i, push * c - fan * s, smoke ? 0.35 + Math.random() * 0.38 : 0.55 + Math.random() * 2.9, push * s + fan * c);
      a.life.setXYZ(i, this.time, smoke ? 0.9 + Math.random() * 0.64 : 0.41 + Math.random() * 0.31, smoke ? 0.24 : 0.61);
    }
  }

  /** Every picture. cars: the traffic, which throws up water too, the nearest dozen within 38 m. */
  update(dt, car, cars, wet, night) {
    this.uniforms.now.value = this.time += dt;
    this.uniforms.wet.value = wet;
    this.uniforms.night.value = night;
    const speed = Math.abs(car.v), slip = Math.min(1, Math.max(0, (car.slip - 0.57) * 0.74, car.drift - 0.18)) * Math.min(1, speed / 6);
    this.trail(car, slip * (0.85 - 0.55 * wet));
    const before = this.dot;
    if (wet < 0.5 && slip > 0.08) this.emit(car, car, dt * 128 * slip, true);
    if (wet > 0.14 && !car.roofed) {
      if (speed > 3) this.emit(car, car, dt * Math.min(560, speed * 24) * wet, false);
      let left = 12;
      for (const o of cars) if (o.v > 4 && Math.abs((o.deck || 0) - car.deck) < 1.6 && (o.x - car.x) ** 2 + (o.z - car.z) ** 2 < 38 ** 2) {
        this.emit(car, o, dt * Math.min(100, o.v * 7) * wet, false);
        if (!--left) break;
      }
    }
    if (before !== this.dot) {
      for (const a of Object.values(this.cloud.geometry.attributes)) a.needsUpdate = true;
      this.until = this.time + 1.6;
    }
    this.cloud.visible = this.until > this.time;
  }
}
