// What a browser has for writing a film (WebCodecs) and src/clip asks for, out of the few words of src/film.rs. Where the system has no writer there is none of it, and the game keeps nothing of a ride and offers no film.
if (globalThis.host?.film('able')) {
  let live = null;
  /** The film is drawn beside the window: that keeps its size and what it shows. */
  globalThis.asideOf = (w, h) => !!live && h * 9 === w * 16;
  globalThis.VideoFrame = class VideoFrame { constructor(canvas, { timestamp, duration }) { Object.assign(this, { canvas, timestamp, duration }), (canvas.fresh = true); } close() { this.canvas = null; } };
  globalThis.EncodedAudioChunk = class EncodedAudioChunk {};
  globalThis.EncodedVideoChunk = class EncodedVideoChunk {
    constructor({ data, ...is }) { Object.assign(this, is, { data: new Uint8Array(data) }), (this.byteLength = this.data.length); }
    copyTo(to) { (ArrayBuffer.isView(to) ? new Uint8Array(to.buffer, to.byteOffset, to.byteLength) : new Uint8Array(to)).set(this.data); }
  };
  globalThis.VideoEncoder = class VideoEncoder {
    state = 'unconfigured';
    static isConfigSupported = async (config) => ({ supported: config.codec.startsWith('avc1.64'), config });
    constructor({ output, error }) { Object.assign(this, { output, error }), (live = this); }
    get encodeQueueSize() { return this.state === 'configured' ? host.film('waits') : 0; }
    configure(how) {
      if (!host.film('begin', how.width, how.height, how.framerate, how.bitrate)) return this.fail();
      (this.how = how), (this.state = 'configured'), (this.lasts = new Map()), (this.first = true), (this.takes = setInterval(() => this.take(), 10));
    }
    fail() { this.close(), this.error(Object.assign(new Error('the system does not write it'), { name: 'EncodingError' })); }
    encode({ canvas, timestamp, duration }, { keyFrame = false } = {}) {
      this.lasts.set(timestamp, duration);
      if (!host.film('picture', canvas.drawn().id, timestamp, keyFrame ? 1 : 0)) this.fail();
    }
    take() {
      if (this.state !== 'configured') return;
      for (const [whole, timestamp, data] of host.film('take')) {
        const { codec, width: codedWidth, height: codedHeight } = this.how;
        this.output(new EncodedVideoChunk({ type: whole ? 'key' : 'delta', timestamp, duration: this.lasts.get(timestamp), data }), this.first ? { decoderConfig: { codec, codedWidth, codedHeight, description: host.film('head'), colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } } } : {});
        this.lasts.delete(timestamp), (this.first = false);
      }
      if (host.film('broken')) this.fail();
    }
    async flush() { if (this.state === 'configured') host.film('end'), this.take(); }
    close() { clearInterval(this.takes), host.film('close'), (this.state = 'closed'), live === this && (live = null); }
  };
  // of its own accord it makes a helper out of text, and ours are files
  globalThis[Symbol.for('@mediabunny/aac-encoder:workerUrl')] = '/aac.worker.js';
}
