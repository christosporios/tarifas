// WebGL 2 for three.js out of the plain functions of src/gl.rs. Things of the card are numbers here, which cost nothing to hand over; only frames are objects, as three keeps notes about them.
import { graphics } from './gl.js';

// Large pictures on the card, for a machine that is short of memory: without their largest size each takes a quarter, and one sees it only close by.
const LARGE = 1024, SETTLED = 5000, STREET = 35866;
const all = new Map(), stands = new Map(), bound = {}; // by number: what each is; which one stands in for which; what is bound where
let unit = 33984, halves = false;
const at = (k) => bound[k === STREET ? unit + 1e6 : unit], sized = (k, i, l, w, h, d = 1) => { if (l >= 2 && Math.max(w, h) >= LARGE) all.set(at(k), { k, i, l: Math.floor(l), w, h, d }); };
/** One of them that has been left alone for a while. */
globalThis.halve = () => {
  if (halves) return false;
  halves = true;
  let many = 0;
  const go = () => {
    const [t, o] = [...all].find(([, o]) => o.t && !o.half && performance.now() - o.t > SETTLED) ?? [];
    if (!o) return many && (host.log(`[less] ${many} pictures at half their size`), (many = 0)), void setTimeout(go, 3000);
    const to = host.gl.create('Texture');
    if (host.gl.halve(t, to, o.k, o.i, o.l, o.w, o.h, o.d)) (o.half = true), many++, stands.set(t, to);
    else all.delete(t);
    setTimeout(go, 60);
  };
  go();
  return true;
};
/** What comes later for one of those: every second dot of it. */
const less = (w, h, d) => {
  const to = [Math.max(1, w >> 1), Math.max(1, h >> 1)];
  if (d?.drawn) { const c = new OffscreenCanvas(...to); c.getContext('2d').drawImage(d, 0, 0, ...to); return [...to, c]; }
  const n = d.length / (w * h), out = new d.constructor(to[0] * to[1] * n);
  for (let y = 0; y < to[1]; y++) for (let x = 0; x < to[0]; x++) for (let c = 0; c < n; c++) out[(y * to[0] + x) * n + c] = d[(y * 2 * w + x * 2) * n + c];
  return [...to, out];
};
export function webgl(canvas) {
  // an object with hundreds of things of its own is a slow table to the engine, but not if it is what another one inherits from: thousands of calls a picture go through both
  const n = Object.create(host.gl), none = () => {}, names = Object.entries(graphics({})).filter(([k, v]) => /^[A-Z][A-Z0-9_]+$/.test(k) && typeof v === 'number');
  const PAIRS = { 3088: 4, 2978: 4, 3386: 2 }, EXT = { KHR_parallel_shader_compile: [{ COMPLETION_STATUS_KHR: 37297 }, 'GL_KHR_parallel_shader_compile'], EXT_color_buffer_float: [{}, 'GL_EXT_color_buffer_float'], EXT_color_buffer_half_float: [{}, 'GL_EXT_color_buffer_half_float'], OES_texture_float_linear: [{}, 'GL_OES_texture_float_linear'], EXT_texture_filter_anisotropic: [{ TEXTURE_MAX_ANISOTROPY_EXT: 34046, MAX_TEXTURE_MAX_ANISOTROPY_EXT: 34047 }, 'GL_EXT_texture_filter_anisotropic'], EXT_disjoint_timer_query_webgl2: [{ TIME_ELAPSED_EXT: 35007, GPU_DISJOINT_EXT: 36795 }, 'GL_EXT_disjoint_timer_query'], WEBGL_multi_draw: [{ multiDrawArraysWEBGL: (k, from, a, many, b, l) => l && n.multi(k, 0, many.subarray(b, b + l), from.subarray(a, a + l)), multiDrawElementsWEBGL: (k, many, b, type, from, a, l) => l && n.multi(k, type, many.subarray(b, b + l), from.subarray(a, a + l)) }, 'GL_ANGLE_multi_draw'], WEBGL_debug_renderer_info: [{ UNMASKED_VENDOR_WEBGL: 7936, UNMASKED_RENDERER_WEBGL: 7937 }] };
  const can = new Set(n.words('', 7939).split(' ')), more = new Set(n.words('', 0x93a8).split(' ')), got = {};
  const gl = { ...host.gl, ...Object.fromEntries(names), canvas, drawingBufferColorSpace: 'srgb', MAX_VERTEX_UNIFORM_VECTORS: 36347, MAX_VARYING_VECTORS: 36348, MAX_FRAGMENT_UNIFORM_VECTORS: 36349 };
  const id = (o) => (o ? o.id ?? o : 0), asked = (d) => (d?.drawn ? { id: d.drawn().id, still: d instanceof ImageBitmap } : d);
  const floats = (v) => (ArrayBuffer.isView(v) ? v : Float32Array.from(v)), whole = (v) => (ArrayBuffer.isView(v) ? v : Int32Array.from(v));
  for (const k of ['Buffer', 'Texture', 'Renderbuffer', 'Sampler', 'Query', 'VertexArray']) (gl['create' + k] = () => n.create(k)), (gl['delete' + k] = (o) => o && n.delete(k, id(o)));
  for (const k of [1, 2, 3, 4]) {
    const f = n[`uniform${k}fv`], i = n[`uniform${k}iv`], u = n[`uniform${k}uiv`], a = n[`vertexAttrib${k}f`];
    (gl[`uniform${k}fv`] = (l, v) => f(l, floats(v))), (gl[`uniform${k}iv`] = (l, v) => i(l, whole(v))), (gl[`uniform${k}uiv`] = (l, v) => u(l, whole(v))), (gl[`vertexAttrib${k}fv`] = (l, v) => a(l, ...v));
  }
  for (const k of [2, 3, 4]) { const f = n[`uniformMatrix${k}fv`]; gl[`uniformMatrix${k}fv`] = (l, t, v) => f(l, floats(v)); }
  // a browser refuses a picture that was closed and goes on; how often, and whether the card had it before, is said once a while
  const lost = { late: 0, never: 0 };
  const gone = (d) => {
    if (!(d instanceof ImageBitmap)) return false;
    if (d.sheet) return (d.sent = true), false;
    if (!(lost.late + lost.never)) setTimeout(() => { host.log(`[gl] closed pictures asked for: ${lost.late} that the card had had, ${lost.never} that it never had`), (lost.late = lost.never = 0); }, 2000);
    return (d.sent ? lost.late++ : lost.never++), true;
  };
  const part = (d, from, many) => (from || many ? d.subarray(from, many ? from + many : undefined) : d);
  Object.assign(gl, {
    get drawingBufferWidth() { return canvas.width; }, get drawingBufferHeight() { return canvas.height; },
    getContextAttributes: () => ({ alpha: false, antialias: false, depth: true, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }), isContextLost: () => false, getError: () => n.parameter('Error', 0, 0),
    getSupportedExtensions: () => Object.keys(EXT),
    getExtension(k) { if (k in got) return got[k]; const e = EXT[k]; if (!e || (e[1] && !can.has(e[1]) && !more.has(e[1]))) return (got[k] = null); if (e[1] && !can.has(e[1])) n.parameter('Ask', e[1]); return (got[k] = Object.create(e[0])); }, // as in a browser, where what lies over one of its calls can be taken off with delete (src/picture/costs.js)
    getParameter(k) {
      if (k === 7938) return 'WebGL 2.0 (ANGLE)'; if (k === 35724) return 'WebGL GLSL ES 3.00';
      if (k === 7936 || k === 7937) return n.words('', k);
      if (k === 36347 || k === 36349) return n.parameter('', k === 36347 ? 0x8dfb : 0x8dfd, 1); if (k === 36348) return n.parameter('', 0x8dfc, 1);
      return PAIRS[k] ? Int32Array.from(n.parameter('', k, PAIRS[k])) : n.parameter('', k, 1);
    },
    getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), getContext: () => quick,
    createProgram: () => n.create('Program'), createShader: (k) => n.create('Shader', k), shaderSource: n.source, getShaderParameter: (s, k) => { const v = n.parameter('Shader', s, k); return k === 35713 || k === 37297 ? !!v : v; }, getProgramParameter: (p, k) => { const v = n.parameter('Program', p, k); return k === 35714 || k === 35715 || k === 37297 ? !!v : v; }, getShaderInfoLog: (s) => n.words('Shader', s), getProgramInfoLog: (p) => n.words('Program', p), getShaderSource: () => '',
    getActiveUniform(p, k) { const [name, size, type] = n.active(p, k, false); return { name, size, type }; }, getActiveAttrib(p, k) { const [name, size, type] = n.active(p, k, true); return { name, size, type }; }, getAttribLocation: (p, k) => n.parameter('Attribute', p, k), getUniformLocation: (p, k) => n.parameter('Uniform', p, k), getUniformBlockIndex: (p, k) => n.parameter('Block', p, k), bindAttribLocation: (p, at, k) => void n.parameter('Bind', p, at, k), transformFeedbackVaryings: none,
    createFramebuffer: () => ({ id: n.create('Framebuffer') }), deleteFramebuffer: (f) => f && n.delete('Framebuffer', f.id), bindFramebuffer: (k, f) => n.bindFramebuffer(k, f ? f.id : 0), checkFramebufferStatus: (k) => n.parameter('Framebuffer', k, 0),
    activeTexture: (u) => ((unit = u), n.activeTexture(u)), bindTexture: (k, t) => ((bound[k === STREET ? unit + 1e6 : unit] = t || 0), n.bindTexture(k, (stands.size && stands.get(t)) || t || 0)),
    deleteTexture: (t) => { if (!t) return; n.delete('Texture', t), stands.has(t) && n.delete('Texture', stands.get(t)), all.delete(t), stands.delete(t); }, generateMipmap(k) { n.generateMipmap(k); const o = all.get(at(k)); if (o) o.t = performance.now(); },
    texStorage2D: (k, l, i, w, h) => (n.texStorage2D(k, l, i, w, h), k === 3553 && sized(k, i, l, w, h)), texStorage3D: (k, l, i, w, h, d) => (n.texStorage3D(k, l, i, w, h, d), k === STREET && sized(k, i, l, w, h, d)), bindBuffer: (k, b) => n.bindBuffer(k, b || 0), bindVertexArray: (v) => n.bindVertexArray(v || 0), bindRenderbuffer: (k, r) => n.bindRenderbuffer(k, r || 0), bindBufferBase: (k, i, b) => n.bindBufferBase(k, i, b || 0), useProgram: (p) => n.useProgram(p || 0),
    framebufferTexture2D: (a, b, c, t, l) => (all.delete(t), n.framebufferTexture2D(a, b, c, stands.get(t) ?? (t || 0), l)), framebufferTextureLayer: (a, b, t, l, z) => (all.delete(t), n.framebufferTextureLayer(a, b, stands.get(t) ?? (t || 0), l, z)), framebufferRenderbuffer: (a, b, c, r) => n.framebufferRenderbuffer(a, b, c, r || 0),
    drawBuffers: (l) => n.drawBuffers([...l]), invalidateFramebuffer: (k, l) => n.invalidateFramebuffer(k, [...l]), pixelStorei: (k, v) => n.pixels(k, +v), depthMask: (v) => n.depthMask(v ? 1 : 0), colorMask: (r, g, b, a) => n.colorMask(+r, +g, +b, +a), uniform1i: (l, v) => n.uniform1i(l, +v),
    vertexAttribPointer: (a, b, c, d, e, f) => n.vertexAttribPointer(a, b, c, d ? 1 : 0, e, f),
    bufferData: (k, d, how, from, many) => n.data(k, typeof d === 'number' || d instanceof ArrayBuffer ? d : part(d, from, many), how), bufferSubData: (k, at, d, from, many) => n.sub(k, at, d instanceof ArrayBuffer ? d : part(d, from, many)),
    texImage2D(k, l, i, ...a) { if (gone(a.at(-1))) return; a.length > 4 ? n.tex2(k, l, i, a[0], a[1], a[2], a[3], a[4], asked(a[5])) : n.tex2(k, l, i, a[2].width, a[2].height, 0, a[0], a[1], asked(a[2])); },
    texSubImage2D(k, l, x, y, ...a) {
      if (gone(a.at(-1))) return;
      if (stands.has(at(k))) { if (l) return; const [w, h, d] = a.length > 3 ? less(a[0], a[1], a[4]) : less(a[2].width, a[2].height, a[2]), [f, t] = a.length > 3 ? a.slice(2) : a; return n.sub2(k, 0, x >> 1, y >> 1, w, h, f, t, asked(d)); }
      a.length > 3 ? n.sub2(k, l, x, y, a[0], a[1], a[2], a[3], asked(a[4])) : n.sub2(k, l, x, y, a[2].width, a[2].height, a[0], a[1], asked(a[2])); },
    texImage3D(k, l, i, w, h, d, b, f, t, data) { n.tex3(k, l, i, w, h, d, b, f, t, asked(data)); }, texSubImage3D(k, l, x, y, z, w, h, d, f, t, data) { if (stands.has(at(k))) { if (l) return; if (d > 1) return host.log('[gl] layers for a picture at half its size: left out'); [w, h, data] = less(w, h, data), (x >>= 1), (y >>= 1); } n.sub3(k, l, x, y, z, w, h, d, f, t, asked(data)); },
    compressedTexImage2D: none, compressedTexSubImage2D: none, compressedTexSubImage3D: none,
    fenceSync: () => n.fence(), deleteSync: (s) => n.sync(s, 0), clientWaitSync: (s, flags) => n.sync(s, flags ? 2 : 1), getSyncParameter: (s) => (n.sync(s, 1) === 0x911b ? 0x9118 : 0x9119), getQueryParameter: (q, k) => { const v = n.parameter('Query', q, k); return k === 0x8867 ? !!v : v; }, getQuery: () => null, isEnabled: () => false,
  });
  // The film of a ride (src/clip) is drawn into a canvas of another size than the window. A frame of our own stands in for the window's until the canvas has its size back.
  let aside = null, nulls = new Set([36160]);
  const frame = (k, f) => n.bindFramebuffer(k, f ? f.id : aside?.f ?? 0), { drawBuffers } = gl;
  Object.assign(gl, {
    bindFramebuffer(k, f) { for (const one of k === 36160 ? [36160, 36008, 36009] : [k]) f ? nulls.delete(one) : nulls.add(one); frame(k, f); },
    drawBuffers: (l) => drawBuffers(aside && l[0] === 1029 ? [36064] : l),
    beside(w, h) {
      if (aside?.w === w && aside?.h === h) return;
      if (aside) n.delete('Framebuffer', aside.f), n.delete('Renderbuffer', aside.c), n.delete('Renderbuffer', aside.d), (aside = null);
      if (w) {
        const [f, c, d] = [n.create('Framebuffer'), n.create('Renderbuffer'), n.create('Renderbuffer')];
        n.bindFramebuffer(36160, f);
        n.bindRenderbuffer(36161, c), n.renderbufferStorage(36161, 32856, w, h), n.framebufferRenderbuffer(36160, 36064, 36161, c);
        n.bindRenderbuffer(36161, d), n.renderbufferStorage(36161, 33190, w, h), n.framebufferRenderbuffer(36160, 36096, 36161, d);
        n.bindRenderbuffer(36161, 0), (aside = { w, h, f, c, d });
      }
      for (const k of nulls) if (k !== 36160) frame(k, null);
    },
  });
  nulls.add(36008).add(36009);
  const quick = Object.create(gl);
  return quick;
}
