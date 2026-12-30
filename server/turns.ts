// Whose turn it is on the drivers' wireless, and whether one channel is enough. On the evening of 27 Dec 2026 two drivers had 41 % of all that was said in Athens, and others pressed the key in vain.
// Nobody is ever cut off for it, and nobody reads anything about it: server/city.ts asks in here when somebody presses the key, and once a second whether a second channel is needed.

const S = 1000;
/** 1 is for work, 2 for chat and only there while the first is full, 3 only for whoever has driven for long, and always there for them (lib/veterans.ts). 0 is all of them: an admin speaks on all there are. From ROOM on each is one that a few friends have opened for themselves, with a code (`rooms` in server/city.ts). */
export type Channel = number;
export const ROOM = 1000, ROOMS = 30_000; // the database keeps them as small numbers
export const CHANNELS = [1, 2, 3] as const;
export const TURN = {
  span: 300 * S, // how far back we look
  much: 20 * S, // whoever has spoken for so long in that time ...
  vain: 20 * S, // ... lets somebody go first who has spoken for half of that at most, and has pressed the key in vain in the last so many. Nobody speaks for longer than 15 at a time, so whoever tried at the beginning still counts at the end
  waits: 1.8 * S, // until so long after the last one has finished, and no longer. The others hear the end of it half a second late, or a whole one, and only then can they press. It is less than anybody has to wait after they have spoken themselves (`breath` in server/city.ts). And nobody does it twice before they have spoken
  full: 0.55, voices: 5, // the second channel opens when somebody was speaking for so much of that time, and they were so many. People need a moment between two lines: in the busiest quarters of an hour of 26 and 27 Dec it was 0.7 to 0.8, and in fourteen of 190 above two thirds. Until 28 Dec it was 0.65, which opened it too late. Half is an ordinary evening, and `calm` has to stay well below
  calm: 0.4, // it closes when all that is said on both would fill so much of one ...
  still: 60 * S, least: 600 * S, // ... and nobody has spoken on it for so long, and it has been open for so long: it must not come and go ...
  chat: 180 * S, // ... and for so long while there are two or more: they talk with each other, and slowly
  crowd: 5, // it opens for a few who chat with each other only if at least so many others hear them on the first
};
/** Who spoke, on which channel, from when until when. */
export type Said = [id: string, channel: Channel, from: number, to: number];

/** What was said in the last minutes, by whom and for how long. Not a word of it. */
export class Airtime {
  private list: Said[] = [];
  add(...said: Said) {
    this.list = [...this.list.filter((s) => s[3] > said[3] - TURN.span), said];
  }
  save = () => this.list;
  load(list: Said[] = []) {
    this.list = list;
  }
  private sum(now: number, which: (s: Said) => boolean) {
    return this.list.reduce((ms, s) => (which(s) ? ms + Math.max(0, s[3] - Math.max(s[2], now - TURN.span)) : ms), 0);
  }
  /** Milliseconds that somebody has spoken for, on any channel. */
  of = (id: string, now: number) => this.sum(now, (s) => s[0] === id);
  /** Which part of the time somebody was speaking: 1 is all of it. Without a channel: what is said on the first and the second, one after the other. The third and the rooms are no part of that: whoever is there would not fit into the first any better if the second closed. */
  share = (now: number, channel?: Channel) => this.sum(now, (s) => (channel ? s[1] === channel : s[1] < 3)) / TURN.span;
  /** How many different ones have. */
  voices = (now: number, channel: Channel) => new Set(this.list.flatMap((s) => (s[1] === channel && s[3] > now - TURN.span ? [s[0]] : []))).size;
  /** When somebody was last heard there, if that was in the last minutes. */
  last = (channel: Channel) => Math.max(-Infinity, ...this.list.flatMap((s) => (s[1] === channel ? [s[3]] : [])));
}
