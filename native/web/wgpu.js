// Way C: three.js on the card that only listens (web/gl.js), and Rust draws what it has written down (src/card.rs). What the phone's cab has no need of and the whole street has is added here: several pictures at once, edges in several samples, and numbers read back.
import { graphics } from './gl.js';
import { translate } from './shaders.js';
const NAMES = { COLOR_ATTACHMENT1: 36065, COLOR_ATTACHMENT2: 36066, COLOR_ATTACHMENT3: 36067, READ_FRAMEBUFFER: 36008, DRAW_FRAMEBUFFER: 36009, PIXEL_PACK_BUFFER: 35051 };
export function drawn(canvas) {
  const c = host.card, programs = new Map();
  let ms = 0;
  const card = {
    texture: c.texture, mips: c.mips, sampler: c.sampler, buffer: c.buffer, drop: c.drop, run: c.run, pipe: c.pipe,
    pixels: (id, at, data, flip) => c.pixels(id, at, ArrayBuffer.isView(data) ? data : data.id ?? data, flip),
    link(vs, fs) {
      const key = vs + '\0' + fs;
      let made = programs.get(key);
      if (!made) {
        const from = performance.now();
        try { const { modules, first, says } = translate(vs, fs), places = (p, from) => p.sheets.flatMap((s) => Array.from({ length: s.many }, (_, k) => [from + s.slot + k, s.type])); made = JSON.stringify({ id: c.program(...modules, [...places(says.v, 0), ...places(says.f, first)].map((p) => p.join(":")).join(), says.v.size, says.f.size), ...says }); } catch (e) { host.log('[shader] ' + String(e.message).slice(0, 1500)), (made = ''); }
        ms += performance.now() - from, programs.set(key, made);
        globalThis.SHADERS = { many: programs.size, ms: Math.round(ms) };
      }
      return made;
    },
  };
  const gl = graphics(card), { S, ends } = gl.trial, base = { ...gl };
  let read = null, pack = null;
  Object.defineProperties(gl, { drawingBufferWidth: { get: () => canvas.width }, drawingBufferHeight: { get: () => canvas.height } });
  return Object.assign(gl, NAMES, {
    canvas, getContextAttributes: () => ({ alpha: false, antialias: false, depth: true, stencil: false, premultipliedAlpha: true }),
    bindFramebuffer(kind, F) { if (kind !== NAMES.DRAW_FRAMEBUFFER) read = F ?? null; base.bindFramebuffer(kind, F); },
    framebufferTexture2D(kind, place, target, t, level) { place > 36064 && place < 36080 ? S.frame && c.beside(S.frame.colour?.t.id ?? 0, place - 36064, t?.id ?? 0) : base.framebufferTexture2D(kind, place, target, t, level); },
    framebufferRenderbuffer(kind, place, k, r) { place > 36064 && place < 36080 ? S.frame && c.beside(S.frame.colour?.t.id ?? 0, place - 36064, r?.id ?? 0) : base.framebufferRenderbuffer(kind, place, k, r); },
    renderbufferStorageMultisample(k, many, ...a) { c.samples(Math.max(1, many)), base.renderbufferStorage(k, ...a), c.samples(1); },
    blitFramebuffer(x, y, X, Y, a, b, A, B, what) { const from = read, to = S.frame; ends(), c.blit(what & 16384 ? from?.colour?.t.id ?? 0 : 0, what & 16384 ? to?.colour?.t.id ?? 0 : 0, what & 256 ? from?.deep?.t.id ?? 0 : 0, what & 256 ? to?.deep?.t.id ?? 0 : 0); },
    bindBuffer(kind, b) { if (kind === NAMES.PIXEL_PACK_BUFFER) pack = b; else if (kind !== 35052 && kind !== 35345) base.bindBuffer(kind, b); },
    bufferData(kind, ...a) { if (kind !== NAMES.PIXEL_PACK_BUFFER) base.bufferData(kind, ...a); },
    readPixels(x, y, w, h, format, type, to) { if (pack && typeof to === 'number') ends(), c.read(pack.id, read?.colour?.t.id ?? 0, x, y, w, h); },
    getBufferSubData(kind, at, to) { if (pack) c.taken(pack.id, to); }, fenceSync: () => ({ wait: pack?.id ?? 0 }), clientWaitSync: (s) => (!s.wait || c.ready(s.wait) ? 37146 : 37147),
    getSyncParameter: () => 37145, isBuffer: () => true, isTexture: () => true, detachShader() {}, texParameterfv() {},
  });
}
