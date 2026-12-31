// Web Audio and Audio for the game. What it builds is built once more in the system's web view (page.js), which has all of it and plays it. moves: what goes there with the next picture.
{
  let ids = 0, base = 0, since = 0, last = 0, runs = false;
  const RATE = 48000, LEAD = 0.05; // seconds: what is said now arrives there with one of the next pictures, and must not be late for its own time
  const waits = new Map(), heard = new Map(), all = new Map(), say = (...m) => moves.push(['A', ...m]);
  const plain = (v) => (ArrayBuffer.isView(v) ? Array.from(v) : v);
  const lost = new FinalizationRegistry((n) => say('drop', n));
  class Param {
    constructor(of, name, v) { Object.assign(this, { of, name, v, defaultValue: v }); }
    get value() { return this.v; } set value(v) { (this.v = v), say('set', this.of.n, this.name, v); }
  }
  for (const [k, holds] of Object.entries({ setValueAtTime: 1, linearRampToValueAtTime: 1, exponentialRampToValueAtTime: 1, setTargetAtTime: 1, setValueCurveAtTime: 0, cancelScheduledValues: 0, cancelAndHoldAtTime: 0 }))
    Param.prototype[k] = function (...a) { if (holds) this.v = a[0]; say('at', this.of.n, this.name, k, a.map(plain)); return this; };
  class Node extends EventTarget {
    constructor(ctx, kind, params, how = {}, more = []) {
      super();
      (this.context = ctx), (this.n = ++ids), all.set(this.n, new WeakRef(this)), lost.register(this, this.n);
      const sets = {}, told = {};
      for (const [k, v] of Object.entries(how)) (k in params ? (params = { ...params, [k]: v }) : 0), k === 'buffer' ? (told.buffer = v) : (sets[k] = plain(v));
      for (const k in params) this[k] = new Param(this, k, params[k]);
      say('new', this.n, kind, sets, more, ctx.aside);
      for (const k in sets) if (!(k in params)) this['_' + k] = how[k];
      if (told.buffer) this.buffer = told.buffer;
    }
    connect(to, out = 0, into = 0) { to instanceof Param ? say('join', this.n, to.of.n, out, to.name) : say('join', this.n, to.n, out, into); return to instanceof Param ? undefined : to; }
    disconnect(to) { say('part', this.n, to instanceof Param ? to.of.n : to?.n); }
  }
  for (const k of ['type', 'loop', 'loopStart', 'loopEnd', 'curve', 'fftSize', 'channelCount', 'channelCountMode', 'normalize', 'oversample'])
    Object.defineProperty(Node.prototype, k, { get() { return this['_' + k]; }, set(v) { (this['_' + k] = v), say('put', this.n, k, plain(v)); } });
  /** Its sound goes across only once somebody plays it, and as it is at that moment: the game fills it after it has made it. */
  class AudioBuffer {
    constructor({ numberOfChannels = 1, length, sampleRate = RATE }, there) { Object.assign(this, { numberOfChannels, length, sampleRate, duration: length / sampleRate, n: there ?? ++ids, there: !!there, d: [] }), lost.register(this, this.n); }
    getChannelData(k) { return (this.d[k] ??= new Float32Array(this.length)); }
    copyToChannel(from, k, at = 0) { this.getChannelData(k).set(from.subarray(0, this.length - at), at); }
    copyFromChannel(to, k, at = 0) { to.set(this.getChannelData(k).subarray(at, at + to.length)); }
    toJSON() {
      if (this.there) return this.n;
      this.there = true;
      return { n: this.n, length: this.length, rate: this.sampleRate, d: Array.from({ length: this.numberOfChannels }, (_, k) => new Uint8Array(Int16Array.from(this.getChannelData(k), (v) => Math.max(-1, Math.min(1, v)) * 32767).buffer).toBase64()) };
    }
  }
  Object.defineProperty(Node.prototype, 'buffer', { get() { return this.played ?? null; }, set(b) { (this.played = b), b && say('buffer', this.n, b); } });
  class Source extends Node {
    start(...a) { heard.set(this.n, this), say('call', this.n, 'start', a); }
    stop(...a) { say('call', this.n, 'stop', a); }
  }
  // ---- the microphone (src/game/talk.js, Mic) is opened over there too; its pieces come here
  const asked = (what, ...a) => new Promise((ok, no) => { const n = ++ids; waits.set(n, [ok, no]), say(what, n, ...a); });
  class Track extends EventTarget {
    constructor(n, { label, deviceId }) { super(), Object.assign(this, { n, label, kind: 'audio', readyState: 'live', on: true, getSettings: () => ({ deviceId }) }); }
    get enabled() { return this.on; } set enabled(on) { (this.on = on), say('track', this.n, on); }
    stop() { if (this.readyState === 'live') (this.readyState = 'ended'), all.delete(this.n), say('track', this.n, null); }
  }
  navigator.mediaDevices = Object.assign(new EventTarget(), {
    async getUserMedia(how) {
      const { n, ...more } = await asked('mic', how), t = new Track(n, more);
      all.set(n, { deref: () => t }); // it is told of its end also when nobody else holds it any more
      return { n, getTracks: () => [t], getAudioTracks: () => [t], getVideoTracks: () => [] };
    },
    enumerateDevices: () => asked('mics'),
  });
  globalThis.AudioWorkletNode = class extends Node {
    constructor(ctx, name, how = {}) { super(ctx, 'AudioWorkletNode', {}, { ...how, name }), (this.port = Object.assign(new EventTarget(), { postMessage: (d) => say('port', this.n, d) })); }
  };
  const KINDS = {
    GainNode: { gain: 1 }, BiquadFilterNode: { frequency: 350, Q: 1, gain: 0, detune: 0 }, DynamicsCompressorNode: { threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 }, StereoPannerNode: { pan: 0 }, DelayNode: { delayTime: 0 },
    ConvolverNode: {}, WaveShaperNode: {}, AnalyserNode: {}, ChannelSplitterNode: {}, ChannelMergerNode: {}, OscillatorNode: { frequency: 440, detune: 0 }, AudioBufferSourceNode: { playbackRate: 1, detune: 0 }, ConstantSourceNode: { offset: 1 },
  };
  for (const [name, params] of Object.entries(KINDS)) globalThis[name] = class extends (/Source|Oscill/.test(name) ? Source : Node) { constructor(ctx, how) { super(ctx, name, params, how); } };
  AnalyserNode.prototype.getFloatTimeDomainData = function (to) { this.wave ? to.set(this.wave.subarray(0, to.length)) : to.fill(0); };
  OscillatorNode.prototype.setPeriodicWave = function ({ real, imag }) { say('wave', this.n, plain(real), plain(imag)); };
  class AudioContext extends EventTarget {
    constructor() { super(), (this.state = 'suspended'), (this.sampleRate = RATE), (this.baseLatency = this.outputLatency = 0.02), (this.destination = { n: 0, context: this, channelCount: 2, maxChannelCount: 2 }), (this.audioWorklet = { addModule: async (u) => { const text = await URL.blobs.get(String(u)).text(); await asked('module', text); } }), say('open', RATE), (open = this); }
    get currentTime() { return (last = Math.max(last, runs ? base + (performance.now() - since) / 1000 + LEAD : base)); }
    async resume() { say('resume'); } async suspend() { say('suspend'); } async close() { say('suspend'); }
    createBuffer(numberOfChannels, length, sampleRate) { return new AudioBuffer({ numberOfChannels, length: Math.floor(length), sampleRate }); }
    createPeriodicWave(real, imag) { return { real, imag }; }
    decodeAudioData(d, yes, no) {
      const n = ++ids, p = new Promise((ok, bad) => { waits.set(n, [ok, bad]), say('read', n, new Uint8Array(d).toBase64()); });
      if (yes) p.then(yes, no);
      return p;
    }
  }
  for (const [make, name] of Object.entries({ Gain: 'GainNode', BiquadFilter: 'BiquadFilterNode', DynamicsCompressor: 'DynamicsCompressorNode', StereoPanner: 'StereoPannerNode', Convolver: 'ConvolverNode', WaveShaper: 'WaveShaperNode', Analyser: 'AnalyserNode', Oscillator: 'OscillatorNode', BufferSource: 'AudioBufferSourceNode', ConstantSource: 'ConstantSourceNode' }))
    AudioContext.prototype['create' + make] = function () { return new globalThis[name](this); };
  AudioContext.prototype.createMediaStreamSource = function ({ n }) { return new Node(this, 'MediaStreamAudioSourceNode', {}, { mediaStream: n }); };
  AudioContext.prototype.createMediaElementSource = function ({ n }) { return new Node(this, 'MediaElementAudioSourceNode', {}, { mediaElement: n }); };
  Object.assign(AudioContext.prototype, { createDelay(most) { return new DelayNode(this, { maxDelayTime: most ?? 1 }); }, createChannelSplitter(k) { return new ChannelSplitterNode(this, { numberOfOutputs: k ?? 6 }); }, createChannelMerger(k) { return new ChannelMergerNode(this, { numberOfInputs: k ?? 6 }); } });
  let open;
  /** Rendered over there as well, and what comes of it is wanted here, louder than one may hear it: so not in the short numbers of the other sounds. */
  globalThis.OfflineAudioContext = class OfflineAudioContext extends EventTarget {
    constructor(many, length, sampleRate) { super(), Object.assign(this, { aside: ++ids, length, sampleRate, state: 'suspended', currentTime: 0, destination: { n: ++ids, context: this, channelCount: many, maxChannelCount: many } }), say('aside', this.aside, this.destination.n, many, length, sampleRate); }
    startRendering() { return asked('render', this.aside, this.destination.n); }
  };
  for (const k of Object.getOwnPropertyNames(AudioContext.prototype)) if (/^(create|decode)/.test(k)) OfflineAudioContext.prototype[k] = AudioContext.prototype[k];
  /** A station or the cassette. */
  class Audio extends EventTarget {
    constructor(src) { super(), (this.n = ++ids), all.set(this.n, new WeakRef(this)), lost.register(this, this.n), Object.assign(this, { paused: true, ended: false, at: 0, seen: 0, _volume: 1, _muted: false, _loop: false, _src: '' }), say('radio', this.n); if (src) this.src = src; }
    get currentTime() { return this.paused ? this.at : this.at + (performance.now() - this.seen) / 1000; } set currentTime(v) { (this.at = v), (this.seen = performance.now()), say('put', this.n, 'currentTime', v); }
    play() { this.paused = false; return new Promise((ok, no) => { waits.set(this.n, [ok, no]), say('play', this.n); }); }
    pause() { (this.at = this.currentTime), (this.paused = true), say('call', this.n, 'pause', []); }
    load() { say('call', this.n, 'load', []); } removeAttribute(k) { say('call', this.n, 'removeAttribute', [k]); } setAttribute(k, v) { this[k] = v; } canPlayType() { return 'maybe'; }
  }
  // what the game carries with it is asked of its server by the web's code, by the full address, and lies beside the program
  const near = (v) => { const own = v.startsWith(location.origin + '/_a/') ? v.slice(location.origin.length) : v; return /^\w+:/.test(own) ? own : '/' + own.replace(/^\//, ''); };
  for (const k of ['src', 'volume', 'muted', 'loop', 'preload', 'playbackRate']) Object.defineProperty(Audio.prototype, k, { get() { return this['_' + k]; }, set(v) { (this['_' + k] = v), say('put', this.n, k, k === 'src' ? near(String(v)) : v); } });
  Object.assign(globalThis, { AudioContext, AudioNode: Node, AudioParam: Param, AudioBuffer, Audio, HTMLAudioElement: Audio });
  const tell = (e, type) => void e.dispatchEvent(new Event(type));
  /** What the web view answers. */
  globalThis.fromSound = (what, n, ...a) => {
    if (what === 'time') {
      const was = runs;
      (base = n), (since = performance.now()), (runs = a[0] === 'running');
      if (open) { open.state = a[0]; if (was !== runs) tell(open, 'statechange'); }
    } else if (what === 'read') {
      const [ok, no] = waits.get(n), [r] = a;
      waits.delete(n);
      if (!r) return no(Object.assign(new Error('not a sound'), { name: 'EncodingError' }));
      const b = new AudioBuffer({ numberOfChannels: r.d.length, length: r.length, sampleRate: r.rate }, n);
      b.d = r.d.map((s) => Float32Array.from(new Int16Array(Uint8Array.fromBase64(s).buffer), (v) => v / 32768)), ok(b);
    } else if (what === 'mixed') {
      const [ok, no] = waits.get(n), [r, why] = a;
      waits.delete(n);
      if (!r) return no(new Error(why));
      const b = new AudioBuffer({ numberOfChannels: r.d.length, length: r.length, sampleRate: r.rate });
      (b.d = r.d.map((s) => new Float32Array(Uint8Array.fromBase64(s).buffer))), ok(b);
    } else if (what === 'ended') { const s = heard.get(n); heard.delete(n), s && tell(s, 'ended'); }
    else if (what === 'done') { const [ok, no] = waits.get(n), [fault, r] = a; waits.delete(n), fault ? no(Object.assign(new Error(fault), { name: fault })) : ok(r); }
    else if (what === 'port') { const { pcm, ...more } = a[0]; all.get(n)?.deref()?.port.dispatchEvent(new Event('message', { data: { ...more, pcm: new Int16Array(Uint8Array.fromBase64(pcm).buffer) } })); }
    else if (what === 'gone') { const t = all.get(n)?.deref(); if (t) (t.readyState = 'ended'), all.delete(n), tell(t, 'ended'); }
    else if (what === 'wave') { const e = all.get(n)?.deref(); if (e) e.wave = Float32Array.from(a[0], (v) => v / 127); }
    else if (what === 'played') { const w = waits.get(n); waits.delete(n), w?.[a[0] ? 1 : 0](a[0] && Object.assign(new Error(a[0]), { name: a[0] })); }
    else if (what === 'radio') { const e = all.get(n)?.deref(), [type, at] = a; if (e) (e.at = at), (e.seen = performance.now()), type === 'ended' && (e.ended = e.paused = true), tell(e, type); }
  };
}
