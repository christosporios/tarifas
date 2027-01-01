'use client';
import { useEffect } from 'react';
import { GAME } from '@/src/cities/load.js';

/** On a phone these two show pages in a browser of their own. Who is new in Instagram's gets a page that opens the phone's own one, and no game unless that fails.
    X had it too for half an hour on 25 Dec 2026: six pressed the button there and one came out. So there only at /?browser, to try what does work. */
const APPS = /(iPhone|iPad|Android).*Instagram/, TRY = /(iPhone|iPad).*Twitter/;
/** From the link in /admin/players/first: the first ride of somebody new, and nothing of it is kept (src/trying.js, which has to be there before the game is). */
const trial = () => new URLSearchParams(location.search).get('try');
const out = (me = navigator.userAgent) => APPS.test(me) || (TRY.test(me) && new URLSearchParams(location.search).has('browser'));

/** Starts the game in the page's own canvas. It is plain JavaScript and runs once; React only delivers the page. */
export function Game({ city }: { city: keyof typeof GAME }) {
  const play = GAME[city];
  useEffect(() => void (trial() ? import('../../src/trying.js').then(({ trying }) => trying(trial()!, window, new URLSearchParams(location.search).get('guest'))).then(play) : out() ? import('../../src/ui/shut.js').then(({ shut }) => shut()).then(play) : play()), [play]);
  return null;
}
