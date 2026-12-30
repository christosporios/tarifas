// The text of a shader as three.js hands it to a browser, made into one that Vulkan's rules allow, for wgpu. As ios/bake/msl.mjs, with one thing more: wgpu takes a picture and how it is read apart.
// host.plain(kind, text): without its macros. host.compile(kind, text): the number of the shader and which places it uses, or what is wrong.
const HEAD = '#version 320 es\nprecision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp samplerCube; precision highp sampler2DShadow; precision highp samplerCubeShadow; precision highp sampler2DArray; precision highp sampler2DArrayShadow; precision highp isampler2D; precision highp usampler2D; precision highp texture2D; precision highp texture3D; precision highp textureCube; precision highp texture2DArray; precision highp utexture2D; precision highp itexture2D;\n';
const WIDE = { mat3: 3, mat4: 4 }, COMPONENTS = { float: 1, vec2: 2, vec3: 3, vec4: 4, mat4: 16 };
const SIZE = { float: [4, 4], int: [4, 4], uint: [4, 4], bool: [4, 4], vec2: [8, 8], ivec2: [8, 8], uvec2: [8, 8], vec3: [12, 16], ivec3: [12, 16], uvec3: [12, 16], vec4: [16, 16], ivec4: [16, 16], uvec4: [16, 16], mat3: [48, 16], mat4: [64, 16] };
const up = (n, to) => Math.ceil(n / to) * to, count = (s) => (s === undefined ? 0 : Number(new Function(`return (${s})`)()));

/** Where each of them lies in a block (std140). */
function laid(members, structs, at = 0, name = '', out = []) {
  let most = 16;
  for (const { type, name: n, many } of members) {
    const own = structs.get(type);
    if (own) {
      const one = up(laid(own.members, structs, 0, '', []).end, 16);
      at = up(at, 16);
      for (let k = 0; k < (many || 1); k++) laid(own.members, structs, at, `${name}${n}${many ? `[${k}]` : ''}.`, out), (at += one);
      continue;
    }
    const [size, align] = SIZE[type] ?? (() => { throw new Error('no place for ' + type); })(), step = many ? up(size, 16) : 0;
    at = up(at, many ? 16 : align), out.push({ name: name + n, type, at, many, step }), (at += many ? step * many : size), (most = Math.max(most, align));
  }
  return { out, end: at };
}
const parted = (type) => [type.replace('sampler', 'texture').replace('Shadow', ''), /Shadow/.test(type) ? 'samplerShadow' : 'sampler'];

/** Every picture in two: what is declared, what a function is given, and each place where one is read. */
function apart(t, sheets) {
  const known = new Map(sheets.map((s) => [s.name, s])), takes = new Set();
  t = t.replace(/\b(?:in\s+)?(?:(?:highp|mediump|lowp)\s+)?([iu]?sampler(?:2D|3D|Cube|2DArray)(?:Shadow)?)\s+(\w+)\s*(?=[,)])/g, (all, type, n) => { const [a, b] = parted(type); return `${a} ${n}_T, ${b} ${n}_S/*${type} ${n}*/`; });
  // the functions that take some: `name(` whose list has one of these marks
  for (const [, n, list] of t.matchAll(/\b\w+\s+(\w+)\s*\(((?:[^(){};]|\/\*[^*]*\*\/)*)\)\s*[{;]/g)) if (/\/\*[iu]?sampler/.test(list)) takes.add(n);
  let out = '', stack = [], last = '', deep = 0, own = new Map(), coming = null;
  for (let i = 0; i < t.length; ) {
    const c = t[i];
    if (t.startsWith('/*', i)) { const e = t.indexOf('*/', i), [type, n] = t.slice(i + 2, e).split(' '); (coming ??= new Map()).set(n, type), (i = e + 2); continue; }
    if (/[A-Za-z_]/.test(c)) {
      const w = /^\w+/.exec(t.slice(i, i + 200))[0], type = own.get(w) ?? known.get(w)?.type;
      i += w.length;
      if (type) {
        let which = '';
        const m = /^\s*\[([^\]]*)\]/.exec(t.slice(i, i + 80));
        if (m) (which = '_' + count(m[1])), (i += m[0].length);
        const by = stack.at(-1), a = `${w}${which}_T`, b = `${w}${which}_S`;
        out += by && !takes.has(by) && /^(texture|texel)/.test(by) ? `${type}(${a}, ${b})` : `${a}, ${b}`;
      } else out += w;
      last = w;
      continue;
    }
    if (c === '(') stack.push(last); else if (c === ')') stack.pop();
    if (c === '{') { if (!deep++) (own = coming ?? new Map()), (coming = null); } else if (c === '}') { if (!--deep) own = new Map(); } else if (c === ';' && !deep) coming = null;
    if (!/\s/.test(c)) last = '';
    (out += c), i++;
  }
  return out;
}

function stage(kind, text, places, first) {
  let t = host.plain(kind, text).replace(/^#version.*$/m, '').replace(/^#(line|extension|pragma).*$/gm, '').replace(/\/\*[^]*?\*\/|\/\/.*$/gm, '').replace(/^\s*precision\s+\w+\s+\w+\s*;/gm, '');
  const attributes = [], sheets = [], loose = [], structs = new Map();
  let next = 0, slot = 0;
  t = t.replace(/(?:layout\s*\(([^)]*)\)\s*)?\b((?:flat |smooth |centroid )?)(in|out)\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+(\w+(?:\s*\[\s*\d+\s*\])?(?:\s*,\s*\w+(?:\s*\[\s*\d+\s*\])?)*)\s*;/g, (all, how, flat, way, type, names) => names.split(',').map((n) => {
    n = n.trim();
    const bare = n.replace(/\s*\[.*/, ''), many = +(n.match(/\[\s*(\d+)/)?.[1] ?? 1);
    if (kind === 'frag' && way === 'out') return `layout(location = ${/location\s*=\s*(\d+)/.exec(how ?? '')?.[1] ?? 0}) out highp ${type} ${n};`;
    if (kind === 'vert' && way === 'in') { const at = next; next += WIDE[type] ?? 1; attributes.push({ name: bare, at, wide: COMPONENTS[type] }); return `layout(location = ${at}) in highp ${type} ${n};`; }
    if (!places.has(bare)) places.set(bare, places.next ?? 0), (places.next = (places.next ?? 0) + (WIDE[type] ?? 1) * many);
    return `layout(location = ${places.get(bare)}) ${flat}${way} highp ${type} ${n};`;
  }).join(' '));
  const members = (body) => body.split(';').flatMap((l) => { const m = /^\s*(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([^]+)$/.exec(l); return m ? m[2].split(',').map((n) => { const [, name, many] = /(\w+)\s*(?:\[([^\]]+)\])?/.exec(n); return { type: m[1], name, many: count(many) }; }) : []; });
  for (const [all, n, body] of t.matchAll(/\bstruct\s+(\w+)\s*\{([^}]*)\}\s*;/g)) structs.set(n, { all, members: members(body) });
  t = t.replace(/\buniform\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+([^;{]+);/g, (_, type, names) => {
    for (const { name, many } of members(`${type} ${names}`)) if (/sampler/.test(type)) sheets.push({ name, type, slot, many: many || 1, array: !!many }), (slot += many || 1); else loose.push({ type, name, many });
    return '';
  });
  const needed = new Set(), need = (type) => { const s = structs.get(type); if (s && !needed.has(type)) s.members.forEach((m) => need(m.type)), needed.add(type); };
  loose.forEach((u) => need(u.type));
  for (const n of needed) t = t.replace(structs.get(n).all, '');
  const { out: uniforms, end } = laid(loose, structs);
  t = apart(t, sheets).replace(/void\s+main\s*\(\s*(?:void)?\s*\)/, 'void main_()').replace(/\bgl_VertexID\b/g, 'gl_VertexIndex').replace(/\bgl_InstanceID\b/g, 'gl_InstanceIndex').replace(/\baverage\b/g, 'average_');
  const block = loose.length ? `${[...needed].map((n) => structs.get(n).all).join('\n')}\nlayout(std140, set = 0, binding = ${kind === 'vert' ? 0 : 1}) uniform Own { ${loose.map((u) => `highp ${u.type} ${u.name}${u.many ? `[${u.many}]` : ''};`).join(' ').replace(/highp (bool|[A-Z]\w*)/g, '$1')} };\n` : '';
  const cards = sheets.flatMap((s) => Array.from({ length: s.many }, (_, k) => { const [a, b] = parted(s.type), n = s.name + (s.array ? '_' + k : ''), at = 2 + 2 * (first + s.slot + k); return `layout(set = 0, binding = ${at}) uniform highp ${a} ${n}_T; layout(set = 0, binding = ${at + 1}) uniform highp ${b} ${n}_S;`; })).join('\n');
  // rows are counted from the bottom, as in WebGL: pictures come out upside down, and the last step onto the screen turns them round
  const last = kind === 'vert' ? 'gl_Position.y = -gl_Position.y; gl_Position.z = (gl_Position.z + gl_Position.w) * .5;' : '';
  const whole = `${HEAD}${block}${cards}\n${t}\nvoid main(){ main_(); ${last} }\n`, made = host.compile(kind, whole);
  if (made.wrong) throw new Error(`${kind} ${/SHADER_NAME (.*)/.exec(text)?.[1] ?? ''}: ${made.wrong}\n${whole.split('\n').map((l, k) => `${k + 1} ${l}`).filter((_, k) => made.wrong.includes(`:${k + 1}:`)).join('\n').slice(0, 900)}`);
  const used = new Set(made.used);
  return { id: made.id, all: slot, says: { size: loose.length ? up(end, 16) : 0, uniforms, sheets: sheets.filter((s) => Array.from({ length: s.many }, (_, k) => used.has(2 + 2 * (first + s.slot + k))).some(Boolean)) }, attributes: attributes.filter((a) => made.takes.includes(a.at)) };
}
/** Both parts of a program. first: from which place on the pictures of the second lie. */
export function translate(vs, fs) {
  const places = new Map(), v = stage('vert', vs, places, 0), f = stage('frag', fs, places, v.all);
  return { modules: [v.id, f.id], first: v.all, says: { v: v.says, f: f.says, attributes: v.attributes } };
}
