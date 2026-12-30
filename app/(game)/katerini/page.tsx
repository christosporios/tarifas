import type { Metadata } from 'next';
import { type Asked, cities, leadTo, opened } from '@/lib/cities';
import { NAME, about } from '@/lib/site';
import { PICTURES, shared } from '@/app/shared';
import { CITIES } from '@/src/cities/all.js';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { Game } from '../game';
import { Still } from '../still';
import behindTall from './behind-tall.png';
import behindWide from './behind-wide.png';
import tall from './street-tall.avif';
import wide from './street-wide.avif';
import festiveTall from './xmas-tall.avif';
import festiveWide from './xmas-wide.avif';

const { is, path } = SIGNS.katerini, ABOUT = about(is), COLOURS = Object.fromEntries(Object.entries(CITIES.katerini.poster).map(([k, v]) => [`--${k}`, v])); // those of its cabs

export async function generateMetadata(): Promise<Metadata> {
  if (!(await opened()).includes('katerini')) return { robots: { index: false, follow: false } };
  return { ...shared(`${NAME}: οδηγείτε ταξί στην αληθινή ${is}`, ABOUT, path, PICTURES.katerini), title: `${NAME}: το παιχνίδι που σας κάνει ταξιτζή στην ${is}` };
}

/** Katerini. While it is closed its address is the ordinary start page, as with the short one (app/to): a link from the hours in which it was open still leads somewhere. */
export default async function Page({ searchParams }: { searchParams: Asked }) {
  if (!(await cities()).includes('katerini')) await leadTo(FIRST, searchParams);
  return (
    <>
      <canvas id="view" />
      <Still street={{ wide, tall }} feast={{ wide: festiveWide, tall: festiveTall }} behind={{ wide: behindWide, tall: behindTall }} alt="Ταρίφας: πίσω από το τιμόνι ενός ταξί στην Αγίας Παρασκευής, στο κέντρο της Κατερίνης" />
      <div id="ui">
        <main className="early" style={COLOURS}>
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
        </main>
      </div>
      <Game city="katerini" />
    </>
  );
}
