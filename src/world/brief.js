// The street in fewer words, for the three lowest levels of phones. A card works out every dot with the few numbers it can hold at once: 64 on a Mali. The text of our walls was five thousand steps long and held far more. Whatever
// does not fit goes into plain memory and back, 800 times for one dot of a wall and 350 for one of a road, and the card waits for that. Counted on 27 Dec 2026 with the open compiler of these cards; the slowest phones had told us
// before that walls, road and cars cost them eleven milliseconds each. Here is what is left when only that is said which can be seen on a picture so small. How to count: the memory of the project, phone-costs.md.
import { COLD } from './rooms.js';

/** The light of three.js with the same sums, but each done once. text: ShaderChunk.lights_physical_pars_fragment. */
export function lessLight(text) {
  const swap = (was, now) => {
    if (!text.includes(was)) throw new Error(`three.js: its light has changed, ${was.trim().slice(0, 60)}`);
    text = text.replace(was, now);
  };
  // how rough things shade themselves, without two roots
  const from = text.indexOf('float a2 = pow2( alpha );', text.indexOf('float V_GGX_SmithCorrelated(')), to = text.indexOf('return', from);
  if (from < 0 || to < 0) throw new Error('three.js: its light has changed, V_GGX_SmithCorrelated');
  text = text.slice(0, from) + text.slice(to);
  swap('return 0.5 / max( gv + gl, EPSILON );', 'return 0.5 / max( mix( 2.0 * dotNL * dotNV, dotNL + dotNV, alpha ), EPSILON );');
  // how much a dull thing throws back at the eye and not all round is told by its colour alone
  swap('vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );', 'vec3 F = material.specularColor;');
  return text;
}

/** Our own headlights: walls, road and cars are lit by them and do not shine in them. What shines throws that light on, away from us. text: ShaderChunk.lights_fragment_begin. */
export function dullBeam(text) {
  const from = text.indexOf('getSpotLightInfo('), at = text.indexOf('RE_Direct(', from), to = text.indexOf(';', at) + 1;
  if (from < 0 || at < 0) throw new Error('three.js: its spotlight has changed');
  return `${text.slice(0, at)}
    #ifdef BRIEF
      reflectedLight.directDiffuse += directLight.color * ( saturate( dot( geometryNormal, directLight.direction ) ) * RECIPROCAL_PI ) * material.diffuseContribution;
    #else
      ${text.slice(at, to)}
    #endif
  ${text.slice(to)}`;
}

/** What replaces map_fragment on the walls: all that `building` in materials.js does there, without the depth of windows, the rooms behind them, bare bricks and joints between slabs. shops: where their pictures begin. own: the colours of a kind of houses that only this city has.
    First comes what is behind the panes, and is forgotten again; then the wall; and the light from round here last.
    Two things that photographs say of a house (seen.js) are left to chance here, the colour of its shutters and what is sprayed on it, and whether a wall is a measured one (199.5: portrait.js) is asked anew each time:
    otherwise a Mali-G52 has 214 numbers to put away and to fetch for each dot, and not 158. */
export const wall = (shops, own = '', folk = null) => /* glsl */ `
        fGlow = vec3(0.);
        int style = styleOf(vInfo), flag = flagOf(vInfo); ivec4 known = seenOf(vInfo); // seen.js
        float seed = vInfo.x;
        vec4 big = texture2D(tNoise, vec2(vWP.x + vWP.z, vWP.y * .6) * .031 + seed * .17), wm;
        if (flag >= 3) {
          float n = texture2D(tNoise, vWP.xz * .013 + seed).r;
          if (flag == 4) {
            diffuseColor.rgb = shot(13, vB, dFdx(vB), dFdy(vB), wm) * (.8 + .4 * big.g);
            vec3 along = normalize(vec3(vWN.z, 0., -vWN.x) + 1e-5); fRough = wm.z;
            fNormal = normalize(vWN + along * wm.x * 1.2 + cross(vWN, along) * wm.y * 1.2);
          } else {
            float kind = h21(vec2(seed, 9.));
            diffuseColor.rgb = (kind < .3 ? vec3(.62, .6, .56) : kind < .75 ? vec3(.36, .35, .33) : vec3(.42, .3, .24)) * ((.62 + .5 * n + .25 * big.b) * (1. - .4 * uWet))
              * mix(vec3(1.), shot(14, vWP.xz, dFdx(vWP.xz), dFdy(vWP.xz), wm) * 2., .8);
            fRough = mix(.95, .2, uWet * smoothstep(.35, .65, n)); fNormal = vWN;
          }
        } else {
          vec2 cell = floor(vB), f = fract(vB), gx = dFdx(vB), gy = dFdy(vB);
          int layer = fitting(pickLayer(cell, seed, style, flag, vInfo.w, int(vTint.w * .25)), known);
          vec4 t = textureGrad(tFacade, vec3(f, float(layer)), gx, gy), m = textureGrad(tFacadeMat, vec3(f, float(layer)), gx, gy);
          fCave = 1. - clamp((textureLod(tFacadeMat, vec3(f, float(layer)), 5.6).a - m.a) * 2.4, 0., .6);
          float plaster = smoothstep(.6, .9, t.a);
          fPane = 1. - smoothstep(.3, .42, t.a);
          if (layer != 0 && plaster < 1.) {
            float clear = 1. - smoothstep(.06, .2, t.a), w = h21(vec2(seed, 5.));
            // every building has its own colour of shutters and blinds
            if (plaster < .5 && fPane < .5) {
              if (layer == 10 || layer == 19 || layer == 20) t.rgb = (w < .35 ? vec3(.30, .42, .35) : w < .6 ? vec3(.44, .29, .19) : w < .8 ? vec3(.42, .48, .53) : vec3(.74, .70, .62)) * dot(t.rgb, vec3(.8));
              else if (layer == 14) { w = h21(vec2(seed, 33.)); t.rgb = (w < .5 ? vec3(.46, .45, .43) : w < .75 ? vec3(.32, .35, .32) : vec3(.42, .36, .29)) * (.35 + 1.3 * dot(t.rgb, vec3(.333))); } // roller shutters keep their paint
              else if (layer < 6) t.rgb *= w < .4 ? vec3(1.) : w < .6 ? vec3(.74, .6, .46) : w < .75 ? vec3(.66, .78, .70) : vec3(1.14, 1.15, 1.16);${own}
            }
            int ware = vB.y < 1. && flag == 1 ? wareAt(cell.x) : 0;
            bool shop = layer == 7 || layer == 15 || layer == 21 && ware > 0, wide = layer == 17 || layer == 21 && !shop, hall = layer == 9 || layer == 22, office = layer == 6 || layer == 18 || layer == 12 || wide;
            vec2 whose = shop ? vec2(seed, float(ware) + .5) : cell; // all the windows of one shop have the same light
            float lit = shop ? h21(whose + 3.) : h21(cell * 3.17 + seed * 2.3), kind = h21(cell * 2.3 + seed + 40.);
            float on = shop ? ware > 0 ? mix(.3, 1., step(lit, .85)) : 0. : step(lit, hall ? .85 : wide ? .7 : office ? .3 : uAwake);
            vec3 lamp = shop ? mix(vec3(1., .82, .58), vec3(.90, .96, 1.), float((${COLD} >> ware) & 1)) * .8 : office ? mix(vec3(1., .84, .62), vec3(.86, .95, 1.), step(.45, h21(cell.yy + 5.))) * .6
              : hall ? vec3(1., .72, .42) : kind < .2 ? vec3(.92, 1., .94) : kind > .93 ? vec3(.29, .42, .8) : mix(vec3(1., .6, .26), vec3(1., .86, .64), h21(cell + 4.));
            lamp *= on * (hall ? .7 : mix(shop ? .5 : office ? .18 : .4, 1., pow(h21(whose * 1.7 + 21.), 1.5)));
            vec3 room = vec3(.30, .26, .21), day = vec3(.08, .07, .06); // by lamplight, and by what comes in at the window
            if (shop && ware > 0 && fPane > .01) {
              // the wall at the back of the shop, where the eye meets it, and before it what stands in the window; every second bay the other way round, so that one shelf goes on into the next
              vec3 look = vWP - cameraPosition; vec2 go = vec2(dot(look, vec3(vWN.z, 0., -vWN.x)), look.y * .76) / max(-dot(look, vWN), .4), at = f + go * 1.45;
              float n = floor(at.x), u = at.x - n, odd = mod(n + cell.x, 2.);
              room = wares(ware, ${shops}, vec2(odd > .5 ? 1. - u : u, (at.y - .035) * 1.3), gx * 1.6, gy * 1.6).rgb;
              at = f + go * .17; n = floor(at.x); u = at.x - n; odd = mod(n + cell.x, 2.);
              vec4 front = wares(ware, ${shops + 4}, vec2(odd > .5 ? 1. - u : u, (at.y - .035) * 1.3), gx * 1.1, gy * 1.1);
              day = mix(room * .3, front.rgb * .7, front.a); room = mix(room * .6, front.rgb * .94, front.a);
            }
            // drawn curtains catch lamplight inside; and from behind closed blinds some of it comes out between the slats, from afar an even glimmer and never dots
            fGlow = fPane * mix(t.rgb * lamp * uNight * .62, room * lamp * max(uNight, shop ? .16 : 0.), clear);
            if (layer < 6 && layer != 3 || layer == 10 || layer == 20) fGlow += lamp * ((1. - fPane) * clamp(((layer < 6 ? .44 : .5) - m.a) / .07, 0., 1.) * smoothstep(.47, .54, m.b) * uNight * .5);
            fGlow += day * (fPane * clear * .3 * uDay); // what comes in at the window and out again
            t.rgb = mix(t.rgb, vec3(.004), clear * fPane);
          }
          // the wall in its own colour. Street level is often darker, and one owner has painted his floor as he likes
          vec3 tint = vTint.rgb, T = vec3(vWN.z, 0., -vWN.x); float rough = fract(vTint.w * .25) * 4. - 1.; // how little money there is${folk?.tint || ''}
          if (vB.y < 1. && flag == 1 && style != 1 && vInfo.w > 1.) tint *= mix(vec3(.74, .70, .66), vec3(1.), h21(vec2(seed, 21.)));
          float alone = h21(vec2(seed, 37.)) / clamp(.07 + .07 * rough, .001, .13);
          if (style == 0 && flag > 0 && alone < 1. && vInfo.w > 2. && cell.y == 1. + floor(alone * (vInfo.w - 1.))) {
            float h = h21(vec2(seed, 38.));
            tint = h < .3 ? vec3(.72, .34, .19) : h < .5 ? vec3(.93, .91, .86) : h < .75 ? vec3(.36, .52, .47) : vec3(.83, .60, .26);
          }
          float age = layer == 23 || style == 1 && vBal.w > .5 && vBal.w < 1.5 ? 1. : clamp(pow(h21(vec2(seed, 31.)), 4.2 - 2.3 * rough) * mix(.66, 1.18, rough), 0., 1.) * (style == 4 || vBal.w > 199.5 ? .3 : 1.);
          float worn = vWare.w > vWare.x && (flag == 0 || vB.y > 1.001) ? vWare.w / 255. : 0.; age = max(age, worn);
          vec2 q = vec2(dot(vWP, T), vWP.y), nn = m.xy * 2. - 1.;
          float streak = texture2D(tNoise, vec2(q.x, q.y * .06) * .11 + seed).g, damp = uWet * clamp(.35 + .9 * streak - .5 * f.y + .5 * smoothstep(.3, 0., vB.y), 0., 1.) * plaster;
          vec3 col = t.rgb * mix(vec3(1.), tint, plaster);
          fRough = m.b;
          if (plaster > .02) {
            // photographed render, concrete or stone; entrance floors often in sawn stone
            float pick = h21(vec2(seed, 71.)), c = h21(vec2(seed, 24.));
            int face = style == 1 || style == 4 ? (pick < .6 ? 3 : 2) : style == 3 || style == 5 ? 6 : pick < .44 ? 0 : pick < .66 ? 1 : pick < .86 ? 2 : 3, part = int(vTint.w * .25);
            if (flag == 0 && style != 1 && style != 4 && h21(vec2(seed, 23.)) < .45) face = 6;
            if (vBal.w > 199.5) face = 0;
            bool clad = style == 7 || vB.y < 1. && flag == 1 && style != 1 && style != 4 && vInfo.w > 1. && h21(vec2(seed, 22.)) < (part == 2 || part == 9 ? .95 : .42);
            if (clad) face = style == 7 ? 7 : c < .08 ? 9 : c < .52 ? 8 : c < .6 ? 10 : 7;
            vec3 ph = shot(face, q, dFdx(q), dFdy(q), wm);
            col = clad ? mix(col, ph * (style == 7 ? vTint.rgb / .62 : vec3(.92)), plaster) : col * mix(vec3(1.), ph * (2. * (.93 + .14 * big.b)), .92 * plaster);
            fRough = mix(m.b, wm.z, plaster); nn += wm.xy * (plaster * .85);
            // old render where nobody looks after it
            if (!clad) col = mix(col, tint * vec3(.80, .78, .75), .7 * plaster * smoothstep(.62 - .22 * age, .72 - .16 * age, big.g * .6 + streak * .4) * smoothstep(.4, .85, age));
          }
${folk?.lay || ''}
          // streaks of rain, soot near the street, shade under balconies
          float grime = (1. + .12 * big.r - .2 * age - (.02 + .3 * age) * smoothstep(.5, .8, streak) * plaster) * (1. - .17 * plaster * (.1 + .8 * age)) * mix(.72, 1., smoothstep(-.02, .35, vB.y));
          if (flag == 0) grime *= .94 + .1 * big.g;
          if (cell.x >= vBal.x && cell.x < vBal.y) grime *= (cell.y + 1. < vInfo.w ? 1. - .4 * smoothstep(.35, 1., f.y) : 1.) * (cell.y >= 1. ? .92 : 1.);
          grime *= 1. - .5 * worn * plaster * smoothstep(.36, .62, big.r * .6 + streak * .4);
          if (layer == 8) { float hue = h21(cell + seed * 5.1); col = hue < .3 ? col : hue < .55 ? col.brg : hue < .8 ? col.gbr : col.bgr; }
          // tags, pieces and posters: the same ones, at the same places, as on every other level
          if (vB.y > 0. && vB.y < 1. && vInfo.w > 1. && style != 7 && style != 3 && style != 4 && fPane < .5 && (layer == 14 || layer == 8 || layer == 0 || flag == 0 || int(vTint.w * .25) == 1)) {
            vec2 wx = dFdx(q), wy = dFdy(q);
            float wide = clamp((length(vec2(wx.x, wy.x)) + 1e-6) / (length(vec2(gx.x, gy.x)) + 1e-6), 1.5, 6.), hood = sprayed(int(vTint.w * .25));
            for (int i = 0; i < 5; i++) {
              vec4 k = spray(i, vec2((f.x - .5) * wide, vB.y * 4.1), wide, hood, h21(vec2(cell.x * 3.1 + float(i) * 17.3, seed + float(i) * 5.7)), layer == 8, wx, wy);
              col = mix(col, k.rgb * .92, k.a);
            }
          }
          diffuseColor.rgb = col * (grime * (1. - .42 * damp));
          fRough *= 1. - .45 * damp;
          fNormal = normalize(vWN + T * (nn.x * 1.2) + vec3(0., nn.y * 1.2, 0.));
          fLampK = fCave;
        }
        ambientAt(vWP, vWN);`;

/** What replaces aomap_fragment there: panes mirror the sky, and below it the light that comes from the houses opposite, without their windows. */
export const PANES = /* glsl */ `
        reflectedLight.indirectDiffuse *= fCave;
        reflectedLight.indirectSpecular *= fCave;
        if (fPane > .01) {
          vec3 V = normalize(vWP - cameraPosition), R = reflect(V, vWN), house = ambK > .5 ? ambientL(vec3(R.x, max(R.y, 0.), R.z)) * .7 : vec3(.26 * uDay);
          reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, mix(house, max(radiance, vec3(0.)) * 1.02, ambientOpen(R)) * (.11 + .89 * pow(clamp(1. - dot(-V, vWN), 0., 1.), 5.)), fPane);
        }`;
