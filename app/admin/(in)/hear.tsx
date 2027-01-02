'use client';
import { useRef, useState } from 'react';
import { levelled } from '@/src/game/cast.js';

const NAMES: Record<string, string> = { anna: 'Άννα', chrysa: 'Χρύσα', stavros: 'Σταύρος', miltiadis: 'Μιλτιάδης', sloane: 'Sloane', frapes: 'Φραπές', influencer: 'Ρενάτα', airbnb: 'Μάκης', pateras: 'Πατέρας με τη φέτα', astrologos: 'Ουρανία', marathonios: 'Μαραθωνοδρόμος', reporter: 'Ρεπόρτερ', proedros: 'Πρόεδρος', dimotis: 'Χρήστος', dionysis: 'Διονύσης', veteranos: 'Κυρ Φώτης', kyprios: 'Αντρέας', sterling: 'Mr Sterling', tibbs: 'Tibbs', thistlewood: 'Miss Thistlewood', nigel: 'Nigel', winnie: 'Winnie', hector: 'Hector Plumley', jess: 'Jess', spike: 'Spike', kalliopi: 'Κυρία Καλλιόπη', faidon: 'Φαίδων' };
let A: AudioContext | undefined, playing: AudioBufferSourceNode | undefined;

/** Plays a line the way the players hear it, every time in the next voice. */
export function Hear({ voices }: { voices: { who: string; url: string; raw: boolean }[] }) {
  const n = useRef(0), [told, tell] = useState('');
  if (!voices.length) return null;
  const play = async () => {
    const v = voices[n.current++ % voices.length], c = (A ??= new AudioContext());
    void c.resume();
    try {
      const b = await c.decodeAudioData(await (await fetch(v.url)).arrayBuffer()), s = c.createBufferSource();
      playing?.stop();
      playing = s;
      s.buffer = v.raw ? levelled(c, b) : b;
      s.connect(c.destination);
      s.start();
      tell(NAMES[v.who]);
    } catch {
      tell('δεν παίζει');
    }
  };
  return <button type="button" className="plain" onClick={play}>Ακούστε την{told && `: ${told}`}</button>;
}
