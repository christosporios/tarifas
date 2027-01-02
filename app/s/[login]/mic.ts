// The microphone of a follower: tried before they get into the list, and open for as long as the ride lasts. Nobody rides without one.
import { TAP } from '@/src/game/voice.js';

const FIREFOX = typeof navigator !== 'undefined' && /Firefox/.test(navigator.userAgent); // there the clean-up takes the voice for noise
export type Mic = { tracks: MediaStreamTrack[]; id?: string; close(): void };

/** hear: a tenth of a second at a time, with how loud its loudest moment was, 0 to 1. Fails if there is none, or if they do not allow it. */
export async function microphone(A: AudioContext, hear: (pcm: Int16Array, level: number) => void, id?: string): Promise<Mic> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !FIREFOX, noiseSuppression: false, autoGainControl: false, channelCount: 1, ...(id && { deviceId: { ideal: id } }) } }), tracks = stream.getAudioTracks();
  const close = () => { for (const t of tracks) (t.onended = null), t.stop(); };
  try {
    const url = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' }));
    await A.audioWorklet.addModule(url).finally(() => URL.revokeObjectURL(url));
    const node = new AudioWorkletNode(A, 'tap', { numberOfOutputs: 0 }), low = [0.54, 1.31].map((Q) => new BiquadFilterNode(A, { type: 'lowpass', frequency: 7000, Q: 20 * Math.log10(Q) }));
    node.port.onmessage = ({ data: { pcm, level } }) => hear(pcm, level);
    A.createMediaStreamSource(stream).connect(low[0]).connect(low[1]).connect(node);
    return { tracks, id: tracks[0]?.getSettings().deviceId, close: () => (close(), node.port.postMessage('over'), node.disconnect()) };
  } catch (e) {
    close();
    throw e;
  }
}

const LEAST = 0.012, OVER = 3, WORDS = 8, BACK = 20; // how loud a voice is at least, and how many times as loud as the quietest of the last BACK pieces; and how many such pieces are somebody who speaks
/** Whether that is somebody speaking, and not only the hum of a room. Says how far they are, 0 to 1. */
export class Trial {
  private last: number[] = [];
  private said = 0;
  hear(level: number) {
    this.last = [...this.last, level].slice(-BACK);
    if (level > Math.max(LEAST, Math.min(...this.last) * OVER)) this.said++;
    return Math.min(1, this.said / WORDS);
  }
}
