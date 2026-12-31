// A graphics card for three.js where there is no browser: what WebGLRenderer asks of WebGL is written down here, and App/Card.swift has Metal do it. So the cab wears the web's own materials, light and shadows, whatever the web makes of them.
// The shaders themselves are translated when the app is made (ios/bake/cab.mjs). Which one is meant is found by its text.
const GL = {
  ZERO: 0, ONE: 1, NONE: 0, RGB4: 32847, BOOL: 35670, FLOAT_VEC2: 35664, FLOAT_VEC3: 35665, FLOAT_VEC4: 35666, STENCIL_ATTACHMENT: 36128, ACTIVE_UNIFORM_BLOCKS: 35382,
  POINTS: 0, LINES: 1, SYNC_FLUSH_COMMANDS_BIT: 1, LINE_LOOP: 2, LINE_STRIP: 3, TRIANGLES: 4, DEPTH_BUFFER_BIT: 256, NEVER: 512, LESS: 513, EQUAL: 514, LEQUAL: 515, GREATER: 516, NOTEQUAL: 517, GEQUAL: 518, ALWAYS: 519, SRC_COLOR: 768, ONE_MINUS_SRC_COLOR: 769, SRC_ALPHA: 770, ONE_MINUS_SRC_ALPHA: 
  771, DST_ALPHA: 772, ONE_MINUS_DST_ALPHA: 773, DST_COLOR: 774, ONE_MINUS_DST_COLOR: 775, SRC_ALPHA_SATURATE: 776, STENCIL_BUFFER_BIT: 1024, FRONT: 1028, BACK: 1029, FRONT_AND_BACK: 1032, CW: 2304, CCW: 2305, CULL_FACE: 2884, DEPTH_TEST: 2929, STENCIL_TEST: 2960, VIEWPORT: 2978, BLEND: 3042, 
  SCISSOR_BOX: 3088, SCISSOR_TEST: 3089, UNPACK_ROW_LENGTH: 3314, UNPACK_SKIP_ROWS: 3315, UNPACK_SKIP_PIXELS: 3316, UNPACK_ALIGNMENT: 3317, PACK_ROW_LENGTH: 3330, PACK_SKIP_ROWS: 3331, PACK_SKIP_PIXELS: 3332, PACK_ALIGNMENT: 3333, MAX_TEXTURE_SIZE: 3379, TEXTURE_2D: 3553, BYTE: 5120, UNSIGNED_BYTE: 
  5121, SHORT: 5122, UNSIGNED_SHORT: 5123, INT: 5124, UNSIGNED_INT: 5125, FLOAT: 5126, HALF_FLOAT: 5131, COLOR: 6144, DEPTH: 6145, STENCIL: 6146, DEPTH_COMPONENT: 6402, RED: 6403, ALPHA: 6406, RGB: 6407, RGBA: 6408, KEEP: 7680, VERSION: 7938, NEAREST: 9728, LINEAR: 9729, NEAREST_MIPMAP_NEAREST: 9984, 
  LINEAR_MIPMAP_NEAREST: 9985, NEAREST_MIPMAP_LINEAR: 9986, LINEAR_MIPMAP_LINEAR: 9987, TEXTURE_MAG_FILTER: 10240, TEXTURE_MIN_FILTER: 10241, TEXTURE_WRAP_S: 10242, TEXTURE_WRAP_T: 10243, REPEAT: 10497, COLOR_BUFFER_BIT: 16384, CONSTANT_COLOR: 32769, ONE_MINUS_CONSTANT_COLOR: 32770, CONSTANT_ALPHA: 
  32771, ONE_MINUS_CONSTANT_ALPHA: 32772, FUNC_ADD: 32774, MIN: 32775, MAX: 32776, FUNC_SUBTRACT: 32778, FUNC_REVERSE_SUBTRACT: 32779, UNSIGNED_SHORT_4_4_4_4: 32819, UNSIGNED_SHORT_5_5_5_1: 32820, POLYGON_OFFSET_FILL: 32823, RGB8: 32849, RGBA4: 32854, RGB5_A1: 32855, RGBA8: 32856, UNPACK_SKIP_IMAGES: 
  32877, UNPACK_IMAGE_HEIGHT: 32878, TEXTURE_3D: 32879, TEXTURE_WRAP_R: 32882, SAMPLE_ALPHA_TO_COVERAGE: 32926, SAMPLES: 32937, CLAMP_TO_EDGE: 33071, TEXTURE_MAX_LEVEL: 33085, DEPTH_COMPONENT16: 33189, DEPTH_COMPONENT24: 33190, DEPTH_STENCIL_ATTACHMENT: 33306, RG: 33319, RG_INTEGER: 33320, R8: 33321, 
  RG8: 33323, R16F: 33325, R32F: 33326, RG16F: 33327, RG32F: 33328, R8I: 33329, R8UI: 33330, R16I: 33331, R16UI: 33332, R32I: 33333, R32UI: 33334, RG8I: 33335, RG8UI: 33336, RG16I: 33337, RG16UI: 33338, RG32I: 33339, RG32UI: 33340, UNSIGNED_SHORT_5_6_5: 33635, MIRRORED_REPEAT: 33648, TEXTURE0: 33984, 
  DEPTH_STENCIL: 34041, UNSIGNED_INT_24_8: 34042, TEXTURE_CUBE_MAP: 34067, TEXTURE_CUBE_MAP_POSITIVE_X: 34069, TEXTURE_CUBE_MAP_NEGATIVE_Z: 34074, MAX_CUBE_MAP_TEXTURE_SIZE: 34076, RGBA32F: 34836, RGB32F: 34837, RGBA16F: 34842, RGB16F: 34843, TEXTURE_COMPARE_MODE: 34892, TEXTURE_COMPARE_FUNC: 34893, 
  COMPARE_REF_TO_TEXTURE: 34894, QUERY_RESULT: 34918, QUERY_RESULT_AVAILABLE: 34919, MAX_VERTEX_ATTRIBS: 34921, MAX_TEXTURE_IMAGE_UNITS: 34930, ARRAY_BUFFER: 34962, ELEMENT_ARRAY_BUFFER: 34963, STREAM_READ: 35041, STATIC_DRAW: 35044, DYNAMIC_DRAW: 35048, PIXEL_PACK_BUFFER: 35051, PIXEL_UNPACK_BUFFER: 
  35052, DEPTH24_STENCIL8: 35056, UNIFORM_BUFFER: 35345, MAX_UNIFORM_BLOCK_SIZE: 35376, FRAGMENT_SHADER: 35632, VERTEX_SHADER: 35633, MAX_VERTEX_TEXTURE_IMAGE_UNITS: 35660, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 35661, FLOAT_MAT2: 35674, FLOAT_MAT3: 35675, FLOAT_MAT4: 35676, SAMPLER_2D_SHADOW: 35682, 
  COMPILE_STATUS: 35713, LINK_STATUS: 35714, VALIDATE_STATUS: 35715, ACTIVE_UNIFORMS: 35718, ACTIVE_ATTRIBUTES: 35721, IMPLEMENTATION_COLOR_READ_TYPE: 35738, IMPLEMENTATION_COLOR_READ_FORMAT: 35739, TEXTURE_2D_ARRAY: 35866, ANY_SAMPLES_PASSED: 35887, R11F_G11F_B10F: 35898, 
  UNSIGNED_INT_10F_11F_11F_REV: 35899, RGB9_E5: 35901, UNSIGNED_INT_5_9_9_9_REV: 35902, SRGB8: 35905, SRGB8_ALPHA8: 35907, RASTERIZER_DISCARD: 35977, SEPARATE_ATTRIBS: 35981, TRANSFORM_FEEDBACK_BUFFER: 35982, READ_FRAMEBUFFER: 36008, DRAW_FRAMEBUFFER: 36009, DEPTH_COMPONENT32F: 36012, 
  DEPTH32F_STENCIL8: 36013, COLOR_ATTACHMENT0: 36064, DEPTH_ATTACHMENT: 36096, FRAMEBUFFER: 36160, RENDERBUFFER: 36161, MAX_SAMPLES: 36183, RGB565: 36194, RGBA32UI: 36208, RGB32UI: 36209, RGBA16UI: 36214, RGB16UI: 36215, RGBA8UI: 36220, RGB8UI: 36221, RGBA32I: 36226, RGB32I: 36227, RGBA16I: 36232, 
  RGB16I: 36233, RGBA8I: 36238, RGB8I: 36239, RED_INTEGER: 36244, RGB_INTEGER: 36248, RGBA_INTEGER: 36249, SAMPLER_2D_ARRAY_SHADOW: 36292, SAMPLER_CUBE_SHADOW: 36293, MEDIUM_FLOAT: 36337, HIGH_FLOAT: 36338, MAX_VERTEX_UNIFORM_VECTORS: 36347, MAX_VARYING_VECTORS: 36348, MAX_FRAGMENT_UNIFORM_VECTORS: 
  36349, COPY_READ_BUFFER: 36662, COPY_WRITE_BUFFER: 36663, R8_SNORM: 36756, RG8_SNORM: 36757, RGB8_SNORM: 36758, RGBA8_SNORM: 36759, SYNC_GPU_COMMANDS_COMPLETE: 37143, TIMEOUT_EXPIRED: 37147, WAIT_FAILED: 37149, UNPACK_FLIP_Y_WEBGL: 37440, UNPACK_PREMULTIPLY_ALPHA_WEBGL: 37441, 
  UNPACK_COLORSPACE_CONVERSION_WEBGL: 37443, BROWSER_DEFAULT_WEBGL: 37444,
};
/** Where the app draws in place of the web: these it keeps and draws again for each picture on the screen, with the newest place of the driver's eyes. Everything else (shadows, light) is done once. */
export const CAB = 1, REAR = 2;
export const PASS = 1, DRAW = 2, VIEW = 3, CLEAR = 4;

const FLOATS = new Map([[GL.FLOAT, 4], [GL.HALF_FLOAT, 2], [GL.UNSIGNED_SHORT, 2], [GL.SHORT, 2], [GL.UNSIGNED_BYTE, 1], [GL.BYTE, 1], [GL.UNSIGNED_INT, 4], [GL.INT, 4]]);
const TYPES = { float: [GL.FLOAT, 1], int: [GL.INT, 1], uint: [GL.UNSIGNED_INT, 1], bool: [GL.BOOL, 1], vec2: [GL.FLOAT_VEC2, 2], vec3: [GL.FLOAT_VEC3, 3], vec4: [GL.FLOAT_VEC4, 4], ivec2: [35667, 2], ivec3: [35668, 3], ivec4: [35669, 4], mat3: [GL.FLOAT_MAT3, 9], mat4: [GL.FLOAT_MAT4, 16] };
const PICTURES = { sampler2D: 35678, sampler3D: 35679, samplerCube: 35680, sampler2DShadow: 35682, sampler2DArray: 36289, samplerCubeShadow: 36293, sampler2DArrayShadow: 36292 };

/** host: what does the work, see App/Card.swift; when the app is made ios/bake/cab.mjs, which only wants to see the shaders. */
export function graphics(host) {
  let ids = 100;
  /** A canvas or an opened picture is handed over as what the app has it in. Those are never turned round by a browser either, only canvases are. */
  const dots = (id, level, x, y, z, w, h, d, data, type) => host.pixels(id, [level, x, y, z, w, h, d], data.drawn ? data.drawn() : data.sheet ?? data, S.flip && !(data instanceof ImageBitmap));
  const caps = new Set(), params = new Map(), samplers = new Map(), pipes = new Map();
  let ints = new Int32Array(1 << 14), n = 0, floats = new Float32Array(1 << 15), f = 0;
  const S = { program: null, unit: 0, units: [], vao: null, array: null, frame: null, view: [0, 0, 8, 8], scissor: [0, 0, 8, 8], colour: [0, 0, 0, 0], depth: 1, flip: false, blend: [1, 0, 1, 0], eq: [GL.FUNC_ADD, GL.FUNC_ADD], depthFunc: GL.LESS, depthMask: true, mask: [true, true, true, true], cull: GL.BACK, front: GL.CCW, offset: [0, 0], plain: new Map() };
  const say = (...v) => { if (n + v.length > ints.length) { const more = new Int32Array(ints.length * 2); more.set(ints), (ints = more); } for (const x of v) ints[n++] = x; };
  const block = (b) => {
    if (!b.length) return -1;
    while (f + b.length > floats.length) { const more = new Float32Array(floats.length * 2); more.set(floats), (floats = more); }
    const at = f;
    return floats.set(b, at), (f += b.length + (-b.length & 63)), at; // a card reads a block only from every 256th byte on
  };
  const once = (all, key, make) => { let id = all.get(key); if (!id) all.set(key, (id = ++ids)), make(id, key); return id; };
  const bound = () => S.units[S.unit]?.[S.target];

  function sampler(t) {
    if (t.sampler) return t.sampler;
    const p = t.how;
    return (t.sampler = once(samplers, [p[GL.TEXTURE_MIN_FILTER] ?? GL.NEAREST_MIPMAP_LINEAR, p[GL.TEXTURE_MAG_FILTER] ?? GL.LINEAR, p[GL.TEXTURE_WRAP_S] ?? GL.REPEAT, p[GL.TEXTURE_WRAP_T] ?? GL.REPEAT, p[34046] ?? 1, p[GL.TEXTURE_COMPARE_MODE] ? p[GL.TEXTURE_COMPARE_FUNC] ?? GL.LEQUAL : 0].join(' '), (id, key) => host.sampler(id, key)));
  }
  const EMPTY = { id: 0, how: {}, sampler: 0 };

  /** Everything that Metal wants to know before it draws, in one number. */
  function pipe(p, mode) {
    const F = S.frame, attrs = p.slots.map((a) => { const w = S.vao.at[a.at]; return w?.on ? `${a.at}:${a.wide}:${w.size}:${w.type}:${w.unit ? 1 : 0}:${w.stride || w.size * FLOATS.get(w.type)}:${w.each}` : `${a.at}:${a.wide}:0`; });
    const blend = caps.has(GL.BLEND) ? [...S.blend, ...S.eq].join() : '', cull = caps.has(GL.CULL_FACE) ? S.cull : 0;
    const key = [p.id, attrs.join(), blend, S.mask.map(Number).join(''), caps.has(GL.DEPTH_TEST) ? S.depthFunc : 0, caps.has(GL.DEPTH_TEST) && S.depthMask ? 1 : 0, cull, S.front, caps.has(GL.POLYGON_OFFSET_FILL) ? S.offset.join() : '', F ? `${F.colour?.t.format ?? 0},${F.deep?.t.format ?? 0}` : '0,0', mode, F?.kept ?? 0].join('|');
    return once(pipes, key, (id) => host.pipe(id, key));
  }
  /** Begins to draw somewhere, if that is not where the last thing went. */
  function here() {
    const F = S.frame, key = F?.kept ?? 0;
    if (S.open === F) return;
    S.open = F;
    say(PASS, key, F?.colour?.t.id ?? 0, F?.colour?.level ?? 0, F?.colour?.layer ?? 0, F?.deep?.t.id ?? 0, S.view[2], S.view[3]);
    seen();
  }
  function seen() {
    const box = caps.has(GL.SCISSOR_TEST) ? S.scissor : [0, 0, -1, -1];
    say(VIEW, ...S.view.map(Math.round), ...box.map(Math.round));
  }
  function draw(mode, count, type, from, many = 1) {
    const p = S.program;
    if (!count || !many || !p?.there) return;
    here();
    const at = pipe(p, mode), head = n + 1;
    say(DRAW, 0, at, mode, count, type === GL.UNSIGNED_INT ? 4 : type ? 2 : 0, from, many, type ? S.vao.index?.id ?? 0 : 0, block(p.V), p.V.length, block(p.F), p.F.length);
    for (const a of p.slots) {
      const w = S.vao.at[a.at];
      if (w?.on) say(w.buffer.id, w.offset);
      else say(0, block(S.plain.get(a.at) ?? PLAIN)); // a shape without these corners: all of it has the same numbers there
    }
    for (const part of [p.sheetsV, p.sheetsF]) for (const s of part) for (let k = 0; k < s.many; k++) { const t = S.units[s.units[k] ?? 0]?.[s.target] ?? EMPTY; (t.used = true), say(t.id, t === EMPTY ? 0 : sampler(t)); }
    ints[head] = n;
  }
  const PLAIN = Float32Array.of(0, 0, 0, 1);

  /** Of a block of uniforms, where each has its place. */
  function layout(p) {
    p.V = new Float32Array(p.v.size / 4), p.F = new Float32Array(p.f.size / 4);
    const I = { v: new Int32Array(p.V.buffer), f: new Int32Array(p.F.buffer) }, all = new Map();
    for (const [part, F] of [['v', p.V], ['f', p.F]]) for (const u of p[part].uniforms) {
      const known = all.get(u.name) ?? all.set(u.name, { name: u.name, type: u.type, many: u.many || 0, places: [] }).get(u.name);
      known.places.push({ F, I: I[part], at: u.at / 4, step: (u.step || 0) / 4 });
    }
    (p.sheetsV = p.v.sheets), (p.sheetsF = p.f.sheets);
    for (const s of [...p.v.sheets, ...p.f.sheets]) {
      (s.units = []), (s.target = /Array/.test(s.type) ? GL.TEXTURE_2D_ARRAY : /Cube/.test(s.type) ? GL.TEXTURE_CUBE_MAP : /3D/.test(s.type) ? GL.TEXTURE_3D : GL.TEXTURE_2D);
      (all.get(s.name) ?? all.set(s.name, { name: s.name, type: s.type, many: s.array ? s.many : 0, sheets: [] }).get(s.name)).sheets.push(s);
    }
    p.slots = p.attributes.flatMap((a) => (a.wide === 16 ? [0, 1, 2, 3].map((k) => ({ at: a.at + k, wide: 4 })) : a));
    p.known = [...all.values()];
    p.places = new Map(p.known.map((u) => [u.name, u]));
  }
  function put(u, wide, v, whole) {
    if (!u) return;
    if (u.sheets) { for (const s of u.sheets) if (typeof v === 'number') s.units[0] = v; else for (let k = 0; k < v.length; k++) s.units[k] = v[k]; return; }
    for (const { F, I, at, step } of u.places) {
      const to = whole ? I : F;
      if (typeof v !== 'object') to[at] = v; // three hands over true and false as they are
      else if (wide === 9) for (let k = 0; k < v.length; k += 3) { const q = at + Math.floor(k / 9) * step + ((k % 9) / 3) * 4; (to[q] = v[k]), (to[q + 1] = v[k + 1]), (to[q + 2] = v[k + 2]); }
      else if (!step || step === wide || v.length <= wide) for (let k = 0; k < v.length; k++) to[at + k] = v[k];
      else for (let k = 0; k < v.length; k += wide) for (let c = 0; c < wide; c++) to[at + (k / wide) * step + c] = v[k + c];
    }
  }

  const gl = {
    ...GL, drawingBufferWidth: 8, drawingBufferHeight: 8, drawingBufferColorSpace: 'srgb', canvas: null,
    getContextAttributes: () => ({ alpha: false, antialias: false, depth: true, stencil: false, premultipliedAlpha: true }), isContextLost: () => false, getError: () => 0,
    getExtension: (name) => ({ EXT_texture_filter_anisotropic: { TEXTURE_MAX_ANISOTROPY_EXT: 34046, MAX_TEXTURE_MAX_ANISOTROPY_EXT: 34047 }, EXT_color_buffer_float: {}, EXT_color_buffer_half_float: {}, OES_texture_float_linear: {} })[name] ?? null,
    getSupportedExtensions: () => [], getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    getParameter(k) {
      return { [GL.VERSION]: 'WebGL 2.0 (Metal)', 35724: 'WebGL GLSL ES 3.00', [GL.MAX_TEXTURE_IMAGE_UNITS]: 16, [GL.MAX_VERTEX_TEXTURE_IMAGE_UNITS]: 16, [GL.MAX_COMBINED_TEXTURE_IMAGE_UNITS]: 32, [GL.MAX_TEXTURE_SIZE]: 16384, [GL.MAX_CUBE_MAP_TEXTURE_SIZE]: 16384, [GL.MAX_VERTEX_ATTRIBS]: 16,
        [GL.MAX_VERTEX_UNIFORM_VECTORS]: 1024, [GL.MAX_VARYING_VECTORS]: 30, [GL.MAX_FRAGMENT_UNIFORM_VECTORS]: 1024, [GL.MAX_SAMPLES]: 4, [GL.SAMPLES]: 0, 34047: 8, [GL.SCISSOR_BOX]: Int32Array.of(0, 0, 8, 8), [GL.VIEWPORT]: Int32Array.of(0, 0, 8, 8), [GL.MAX_UNIFORM_BUFFER_BINDINGS]: 24, [GL.UNPACK_ROW_LENGTH]: 0, [GL.UNPACK_SKIP_PIXELS]: 0, [GL.UNPACK_SKIP_ROWS]: 0 }[k] ?? params.get(k) ?? 0;
    },
    enable(k) { caps.add(k), k === GL.SCISSOR_TEST && S.open === S.frame && S.open && seen(); }, disable(k) { caps.delete(k), k === GL.SCISSOR_TEST && S.open === S.frame && S.open && seen(); },
    viewport(...v) { S.view = v; if (S.open && S.open === S.frame) seen(); }, scissor(...v) { S.scissor = v; if (S.open && S.open === S.frame && caps.has(GL.SCISSOR_TEST)) seen(); },
    clearColor(...v) { S.colour = v; }, clearDepth(v) { S.depth = v; }, clearStencil() {}, colorMask(...v) { S.mask = v; }, depthMask(v) { S.depthMask = v; }, stencilMask() {}, stencilFunc() {}, stencilOp() {}, depthFunc(v) { S.depthFunc = v; },
    blendEquation(v) { S.eq = [v, v]; }, blendEquationSeparate(a, b) { S.eq = [a, b]; }, blendFunc(a, b) { S.blend = [a, b, a, b]; }, blendFuncSeparate(...v) { S.blend = v; }, blendColor() {},
    cullFace(v) { S.cull = v; }, frontFace(v) { S.front = v; }, polygonOffset(a, b) { S.offset = [a, b]; }, lineWidth() {}, hint() {}, flush() {}, finish() {}, fenceSync: () => ({}), deleteSync() {}, clientWaitSync: () => 37146, drawBuffers() {}, readBuffer() {}, invalidateFramebuffer() {},
    clear(what) {
      here();
      const c = what & GL.COLOR_BUFFER_BIT && S.mask[0] ? 1 : 0, d = what & GL.DEPTH_BUFFER_BIT && S.depthMask ? 2 : 0;
      say(CLEAR, c + d, block(Float32Array.of(...S.colour, S.depth)));
    },

    createBuffer: () => ({ id: ++ids }), bindBuffer(kind, b) { if (kind === GL.ELEMENT_ARRAY_BUFFER) S.vao.index = b; else S.array = b; },
    bufferData(kind, data) { const b = kind === GL.ELEMENT_ARRAY_BUFFER ? S.vao.index : S.array; if (b) host.buffer(b.id, typeof data === 'number' ? new Uint8Array(data) : data, -1); },
    bufferSubData(kind, at, data, from = 0, many = 0) { const b = kind === GL.ELEMENT_ARRAY_BUFFER ? S.vao.index : S.array; if (b) host.buffer(b.id, from || many ? data.subarray(from, many ? from + many : undefined) : data, at); },
    deleteBuffer(b) { if (b) host.drop('buffer', b.id); }, bindBufferBase() {}, getUniformBlockIndex: () => 0, uniformBlockBinding() {},
    createVertexArray: () => ({ at: [], index: null }), deleteVertexArray() {}, bindVertexArray(v) { S.vao = v ?? S.none; },
    enableVertexAttribArray(k) { (S.vao.at[k] ??= { each: 0 }).on = true; }, disableVertexAttribArray(k) { if (S.vao.at[k]) S.vao.at[k].on = false; },
    vertexAttribPointer(k, size, type, unit, stride, offset) { Object.assign((S.vao.at[k] ??= { each: 0 }), { size, type, unit, stride, offset, buffer: S.array }); }, vertexAttribIPointer(k, size, type, stride, offset) { this.vertexAttribPointer(k, size, type, false, stride, offset); },
    vertexAttribDivisor(k, each) { (S.vao.at[k] ??= { each: 0 }).each = each; },
    drawElements(mode, count, type, from) { draw(mode, count, type, from); }, drawElementsInstanced(mode, count, type, from, many) { draw(mode, count, type, from, many); },
    drawArrays(mode, from, count) { draw(mode, count, 0, from); }, drawArraysInstanced(mode, from, count, many) { draw(mode, count, 0, from, many); },

    createTexture: () => ({ id: ++ids, how: {}, levels: 1 }), deleteTexture(t) { if (t?.id > 99) host.drop('texture', t.id); }, activeTexture(k) { S.unit = k - GL.TEXTURE0; },
    bindTexture(kind, t) { (S.target = kind), ((S.units[S.unit] ??= {})[kind] = t); },
    texParameteri(kind, k, v) { const t = bound(); if (t && t.how[k] !== v) (t.how[k] = v), (t.sampler = 0); }, texParameterf(...a) { this.texParameteri(...a); },
    pixelStorei(k, v) { if (k === GL.UNPACK_FLIP_Y_WEBGL) S.flip = !!v; params.set(k, v); },
    texStorage2D(kind, levels, format, w, h) { const t = bound(); Object.assign(t, { format, w, h, d: 1, levels }), host.texture(t.id, kind, format, w, h, 1, levels); },
    texStorage3D(kind, levels, format, w, h, d) { const t = bound(); Object.assign(t, { format, w, h, d, levels }), host.texture(t.id, kind, format, w, h, d, levels); },
    texImage2D(kind, level, format, ...a) {
      const [w, h, , , type, data] = a.length > 4 ? a : [a[2]?.width ?? 1, a[2]?.height ?? 1, 0, a[0], a[1], a[2]], t = bound(), cube = kind >= 34069 && kind <= 34074;
      if (!level && !(cube && t.w)) Object.assign(t, { format, w, h, d: 1, levels: 1 }), host.texture(t.id, cube ? GL.TEXTURE_CUBE_MAP : kind, format, w, h, 1, 0); // 0: how many levels it gets is not known yet
      if (data) dots(t.id, level, 0, 0, cube ? kind - 34069 : 0, w, h, 1, data, type);
    },
    texImage3D(kind, level, format, w, h, d, b, layout, type, data) { const t = bound(); Object.assign(t, { format, w, h, d, levels: 1 }), host.texture(t.id, kind, format, w, h, d, 0); if (data) dots(t.id, level, 0, 0, 0, w, h, d, data, type); },
    texSubImage2D(kind, level, x, y, ...a) {
      const [w, h, , type, data] = a.length > 3 ? a : [a[2]?.width, a[2]?.height, a[0], a[1], a[2]], t = bound();
      if (data) dots(t.id, level, x, y, kind >= 34069 && kind <= 34074 ? kind - 34069 : 0, w, h, 1, data, type);
    },
    texSubImage3D(kind, level, x, y, z, w, h, d, layout, type, data) { if (data) dots(bound().id, level, x, y, z, w, h, d, data, type); },
    generateMipmap() { const t = bound(); if (t) here_ends(), (host.mips(t.id), 0); },
    copyTexSubImage2D() {}, compressedTexSubImage2D() {}, readPixels() {}, isEnabled: (k) => caps.has(k),

    createFramebuffer: () => ({ id: ++ids }), deleteFramebuffer() {}, checkFramebufferStatus: () => 36053, createRenderbuffer: () => ({ id: ++ids, rb: true }), bindRenderbuffer(k, r) { S.store = r; }, deleteRenderbuffer(r) { if (r?.made) host.drop('texture', r.id); },
    bindFramebuffer(kind, F) { if (kind !== GL.READ_FRAMEBUFFER) S.frame = F ?? null; },
    renderbufferStorage(k, format, w, h) { Object.assign(S.store, { format, w, h, made: true }), host.texture(S.store.id, GL.TEXTURE_2D, format, w, h, 1, 1); }, renderbufferStorageMultisample(k, many, ...a) { this.renderbufferStorage(k, ...a); }, blitFramebuffer() {},
    framebufferTexture2D(kind, place, target, t, level) { attach(place, t && { t, level, layer: target >= 34069 && target <= 34074 ? target - 34069 : 0 }); }, framebufferTextureLayer(kind, place, t, level, layer) { attach(place, t && { t, level, layer }); }, framebufferRenderbuffer(kind, place, k, r) { attach(place, r && { t: r, level: 0, layer: 0 }); },

    createShader: (kind) => ({ kind }), shaderSource(s, text) { s.text = text; }, compileShader() {}, getShaderParameter: () => true, getShaderInfoLog: () => '', deleteShader() {}, getShaderSource: (s) => s.text,
    createProgram: () => ({ names: new Map() }), attachShader(p, s) { p[s.kind === GL.VERTEX_SHADER ? 'vs' : 'fs'] = s.text; }, detachShader() {}, deleteProgram() {}, bindAttribLocation(p, k, name) { p.names.set(name, k); }, useProgram(p) { S.program = p; }, validateProgram() {}, getProgramInfoLog: () => '',
    linkProgram(p) {
      const made = JSON.parse(host.link(p.vs, p.fs) || 'null');
      if (!made) return Object.assign(p, { there: false, known: [], places: new Map(), attributes: [] });
      Object.assign(p, { there: true }, made), layout(p);
    },
    getProgramParameter: (p, k) => (k === GL.ACTIVE_UNIFORMS ? p.known.length : k === GL.ACTIVE_ATTRIBUTES ? p.attributes.length : k === GL.ACTIVE_UNIFORM_BLOCKS ? 0 : true),
    getActiveUniform(p, k) { const u = p.known[k]; return { name: u.many ? u.name + '[0]' : u.name, size: u.many || 1, type: PICTURES[u.type] ?? TYPES[u.type][0] }; },
    getActiveAttrib(p, k) { const a = p.attributes[k]; return { name: a.name, size: 1, type: [0, GL.FLOAT, GL.FLOAT_VEC2, GL.FLOAT_VEC3, GL.FLOAT_VEC4][a.wide] ?? GL.FLOAT_MAT4 }; },
    getAttribLocation: (p, name) => p.attributes.find((a) => a.name === name)?.at ?? -1, getUniformLocation: (p, name) => p.places.get(name.replace(/\[0\]$/, '')) ?? null,
  };
  function here_ends() { S.open = undefined; hand(false); } // whoever makes the smaller pictures of one has to wait until it is drawn
  function attach(place, what) { if (!S.frame) return; if (S.open === S.frame) S.open = undefined; if (place === GL.COLOR_ATTACHMENT0) S.frame.colour = what || null; else if (place !== GL.STENCIL_ATTACHMENT) S.frame.deep = what || null; }
  function hand(over) { if (n || over) host.run(ints.subarray(0, n), floats.subarray(0, f), over); (n = 0), (f = 0); }
  S.none = S.vao = gl.createVertexArray();
  for (const [k, wide] of [['1', 1], ['2', 2], ['3', 3], ['4', 4]]) {
    gl[`uniform${k}f`] = wide === 1 ? (u, v) => put(u, 1, v) : (u, ...v) => put(u, wide, v);
    gl[`uniform${k}i`] = gl[`uniform${k}ui`] = wide === 1 ? (u, v) => put(u, 1, v, true) : (u, ...v) => put(u, wide, v, true);
    gl[`uniform${k}fv`] = (u, v) => put(u, wide, v);
    gl[`uniform${k}iv`] = gl[`uniform${k}uiv`] = (u, v) => put(u, wide, v, true);
    gl[`vertexAttrib${k}fv`] = (at, v) => S.plain.set(at, Float32Array.from({ length: 4 }, (_, i) => v[i] ?? (i === 3 ? 1 : 0)));
  }
  gl.uniformMatrix3fv = (u, t, v) => put(u, 9, v), gl.uniformMatrix4fv = (u, t, v) => put(u, 16, v), gl.uniformMatrix2fv = () => {};
  /** What the app has drawn or painted itself, under a small number that App/Card.swift knows. */
  gl.guest = (id) => ({ id, how: { [GL.TEXTURE_MIN_FILTER]: GL.LINEAR_MIPMAP_LINEAR, [GL.TEXTURE_MAG_FILTER]: GL.LINEAR, [GL.TEXTURE_WRAP_S]: id < 50 ? GL.CLAMP_TO_EDGE : GL.REPEAT, [GL.TEXTURE_WRAP_T]: id < 50 ? GL.CLAMP_TO_EDGE : GL.REPEAT } });
  /** That is all for one picture. */
  gl.done = () => { S.open = undefined; hand(true); };
  gl.keeps = (F, kept) => (F.kept = kept);
  return gl;
}
