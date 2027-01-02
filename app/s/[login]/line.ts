// The line of a follower to the city that the cab is in, and both voices on it: server/riders.ts at the other end.
import type { End, Phase, ToRider } from '@/server/riders';
import { doorOf } from '@/src/cities/signs.js';
import { Coder } from '@/src/game/adpcm.js';
import { RIDER } from '@/src/game/riders.js';
import { TAP, Voice } from '@/src/game/voice.js';

const AGAIN = 1500, SILENT = 8000, TAIL = 150, KEPT = 10, SLOW = 12_000; // milliseconds until we call again, without a word from the city after which the line is dead, for the last syllable; pieces kept until we may speak, and bytes waiting from which on the finer copy stays here
export type Ride = { phase: Phase | 'dial'; licence?: number; at?: [number, number, number]; to?: [number, number]; theirs: boolean; mine: boolean; quiet: boolean; swap: boolean; mic: '' | 'ask' | 'no'; end?: { why: End; fare?: number } };

export class Line {
  now: Ride = { phase: 'dial', theirs: false, mine: false, quiet: false, swap: false, mic: 'ask' };
  private ws?: WebSocket;
  private heard = 0;
  private closed = false;
  private A: AudioContext;
  private voice: Voice;
  private node?: AudioWorkletNode;
  private tracks: MediaStreamTrack[] = [];
  private held = 0;
  private gone = 0;
  private fine = false;
  private asking = false;
  private kept: Uint8Array[][] = [];
  private coders = [new Coder(), new Coder(true)];
  private clock: ReturnType<typeof setInterval>;
  /** Made at the touch of a button, or there would be no sound. */
  constructor(private city: string, private pass: string, private show: (r: Ride) => void) {
    this.A = new AudioContext();
    void this.A.resume();
    this.voice = Voice.plain(this.A, this.A.destination, 1.6);
    this.call();
    void this.listen();
    this.clock = setInterval(() => {
      if (this.ws && performance.now() - this.heard > SILENT) this.ws.close(), this.cut(this.ws);
      if (this.A.state !== 'running') void this.A.resume();
    }, 1000);
  }
  private set(more: Partial<Ride>) {
    this.show((this.now = { ...this.now, ...more }));
  }
  private call() {
    const { path, port } = doorOf(this.city), ws = (this.ws = new WebSocket(location.protocol === 'https:' ? `wss://${location.host}${path}` : `ws://${location.hostname}:${port}${path}`));
    ws.binaryType = 'arraybuffer';
    this.heard = performance.now();
    ws.onopen = () => ws.send(JSON.stringify({ t: 'sit', pass: this.pass }));
    ws.onmessage = ({ data }) => { this.heard = performance.now(); if (typeof data === 'string') this.hear(JSON.parse(data)); else if (new Uint8Array(data, 0, 1)[0] === RIDER && this.now.theirs) this.voice.play(data.slice(1)); };
    ws.onclose = () => this.cut(ws);
  }
  private cut(ws: WebSocket) {
    if (ws !== this.ws) return;
    this.ws = undefined;
    this.drop();
    this.voice.cut();
    if (this.closed || this.now.end) return;
    this.set({ theirs: false, phase: 'dial' });
    setTimeout(() => !this.closed && !this.ws && this.call(), AGAIN);
  }
  private say(m: object) {
    if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m));
  }
  private hear(m: ToRider) {
    if (m.t === 'ride') this.set({ phase: m.phase, licence: m.licence, at: m.at ?? this.now.at, to: m.to ?? this.now.to });
    else if (m.t === 'air') m.on && this.voice.fresh(0), this.set({ theirs: m.on });
    else if (m.t === 'mine') {
      if (!this.asking) return this.say({ t: 'over' });
      (this.asking = false), (this.fine = !!m.fine), this.set({ mine: true });
      for (const p of this.kept.splice(0)) this.send(p);
      if (this.gone) void this.release();
    } else if (m.t === 'over') this.drop();
    else if (m.t === 'quiet') this.drop(), this.set({ quiet: true });
    else if (m.t === 'swap') this.set({ swap: true });
    else if (m.t === 'end') this.drop(), this.voice.cut(), this.set({ theirs: false, end: { why: m.why, fare: m.fare } }), this.mute();
  }
  // ---- their own voice
  async listen() {
    if (this.node) return;
    try {
      const firefox = /Firefox/.test(navigator.userAgent); // there the clean-up takes the voice for noise
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !firefox, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
      this.tracks = stream.getAudioTracks();
      if (this.closed || this.now.end) return this.mute();
      const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
      await this.A.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      const node = new AudioWorkletNode(this.A, 'tap', { numberOfOutputs: 0 }), low = [0.54, 1.31].map((Q) => new BiquadFilterNode(this.A, { type: 'lowpass', frequency: 7000, Q: 20 * Math.log10(Q) }));
      node.port.onmessage = ({ data: { pcm } }) => {
        if (!pcm.length || (!this.now.mine && !this.asking) || (this.gone && performance.now() - this.gone > TAIL)) return;
        const pieces = this.coders.map((c) => c.code(pcm));
        if (this.now.mine) this.send(pieces);
        else this.kept = [...this.kept, pieces].slice(-KEPT);
      };
      this.A.createMediaStreamSource(stream).connect(low[0]).connect(low[1]).connect(node);
      for (const t of this.tracks) t.enabled = false, t.onended = () => ((this.node = undefined), this.drop(), this.set({ mic: 'no' }));
      this.node = node;
      this.set({ mic: '' });
    } catch (e) {
      console.warn('[s] microphone:', e);
      this.set({ mic: 'no' });
    }
  }
  private send([piece, finer]: Uint8Array[]) {
    const { ws } = this;
    if (ws?.readyState !== 1) return;
    ws.send(piece as Uint8Array<ArrayBuffer>);
    if ((this.fine &&= ws.bufferedAmount < SLOW)) ws.send(finer as Uint8Array<ArrayBuffer>);
  }
  press() {
    if (!this.node) return void this.listen();
    if (this.now.phase !== 'in' || this.now.quiet || this.now.mine || this.asking) return;
    Object.assign(this, { asking: true, held: performance.now(), gone: 0, kept: [], coders: [new Coder(), new Coder(true)] });
    for (const t of this.tracks) t.enabled = true;
    this.say({ t: 'talk' });
  }
  async release() {
    this.gone ||= performance.now();
    if (!this.now.mine) return;
    await new Promise((ok) => setTimeout(ok, Math.max(0, TAIL - (performance.now() - this.gone))));
    if (this.now.mine) this.say({ t: 'over' }), this.drop();
  }
  private drop() {
    this.asking = false;
    for (const t of this.tracks) t.enabled = false;
    if (this.now.mine) this.set({ mine: false });
  }
  private mute() {
    for (const t of this.tracks) (t.onended = null), t.stop();
    this.node = undefined;
  }
  // ---- the buttons
  line = (n: number) => this.say({ t: 'line', n });
  bye = () => this.say({ t: 'bye' });
  stars = (n: number) => this.say({ t: 'stars', n });
  close() {
    this.closed = true;
    clearInterval(this.clock);
    this.mute(), this.voice.cut(), this.ws?.close();
    void this.A.close();
  }
}
