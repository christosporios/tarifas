'use client';
import { useEffect, useState } from 'react';

let A: AudioContext | undefined, playing: { s: AudioBufferSourceNode; over: () => void } | undefined;
export const open = (b: ArrayBuffer) => (A ??= new AudioContext()).decodeAudioData(b);
/** One at a time, as loud as the players hear it next to a station. */
function play(clip: AudioBuffer, gain: number, over: () => void) {
  quiet();
  const s = A!.createBufferSource(), g = A!.createGain();
  g.gain.value = Math.min(gain, 4) * 0.7;
  s.buffer = clip;
  s.connect(g).connect(A!.destination);
  s.onended = quiet;
  s.start();
  playing = { s, over };
}
function quiet() {
  const was = playing;
  playing = undefined;
  if (was) (was.s.onended = null), was.s.stop(), was.over();
}
/** Plays an advert of the radio here, for whoever presses and nobody else, and it counts nowhere. For the panel and for the advertiser's own page. clip: one that is not on the server yet. round: with a sign in place of the word, a ring that goes round it as the advert plays, and beside it what it is. */
export function Listen({ hash, clip, gain, name, round }: { hash?: string; clip?: AudioBuffer; gain: number; name?: string; round?: React.ReactNode }) {
  const [on, set] = useState(0) /* its seconds, while it plays */, [bad, setBad] = useState(false), [busy, wait] = useState(false), is = bad ? 'Δεν παίζει' : on ? 'Σταματήστε' : 'Ακούστε';
  useEffect(() => () => quiet(), []);
  const press = async () => {
    if (on) return quiet();
    wait(true);
    try {
      void (A ??= new AudioContext()).resume(); // while the press still counts as one: some browsers do not wait for the recording
      const sound = clip ?? (await open(await (await fetch(`/onair/${hash}`)).arrayBuffer()));
      play(sound, gain, () => set(0));
      set(sound.duration), setBad(false);
    } catch {
      setBad(true);
    } finally {
      wait(false);
    }
  };
  const its = { type: 'button', 'aria-label': name && `${is}: ${name}`, disabled: busy, onClick: press } as const;
  if (!round) return <button {...its} className="plain">{is}</button>;
  return (
    <button {...its} className="play" data-is={busy ? 'busy' : on ? 'on' : undefined}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="17" />
        {(busy || on > 0) && <circle className="ring" cx="18" cy="18" r="17" pathLength="1" transform="rotate(-90 18 18)" style={on ? { animationDuration: `${on}s` } : undefined} />}
        {on ? <rect x="12.5" y="12.5" width="11" height="11" rx="1.5" /> : <path d="M14.5 12.2v11.6l9.6-5.8z" />}
      </svg>
      <span>{round}{bad && <> <em>Δεν παίζει</em></>}</span>
    </button>
  );
}
