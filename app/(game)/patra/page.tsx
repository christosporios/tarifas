import type { Metadata } from 'next';
import { type Asked, cities, leadTo, opened } from '@/lib/cities';
import { NAME, about } from '@/lib/site';
import { PICTURES, shared } from '@/app/shared';
import { CITIES } from '@/src/cities/all.js';
import { FIRST, SIGNS, real, where } from '@/src/cities/signs.js';
import { Game } from '../game';
import { Old } from '../old';
import { Still } from '../still';
import behindTall from './behind-tall.png';
import behindWide from './behind-wide.png';
import tall from './street-tall.avif';
import wide from './street-wide.avif';
import festiveTall from './xmas-tall.avif';
import festiveWide from './xmas-wide.avif';

const { path } = SIGNS.patra, ABOUT = about('patra'), COLOURS = Object.fromEntries(Object.entries(CITIES.patra.poster).map(([k, v]) => [`--${k}`, v])); // those of its cabs

export async function generateMetadata(): Promise<Metadata> {
  if (!(await opened()).includes('patra')) return { robots: { index: false, follow: false } };
  return { ...shared(`${NAME}: οδηγείτε ταξί ${real('patra')}`, ABOUT, path, PICTURES.patra), title: `${NAME}: το παιχνίδι που σας κάνει ταξιτζή ${where('patra')}` };
}

/** Patra. While it is closed its address is the ordinary start page, as that of ../thessaloniki. */
export default async function Page({ searchParams }: { searchParams: Asked }) {
  if (!(await cities()).includes('patra')) await leadTo(FIRST, searchParams);
  return (
    <>
      <canvas id="view" />
      <Still street={{ wide, tall }} feast={{ wide: festiveWide, tall: festiveTall }} behind={{ wide: behindWide, tall: behindTall }} alt="Ταρίφας: πίσω από το τιμόνι ενός ταξί στην παλιά πόλη της Πάτρας, δεξιά το τείχος του Κάστρου και στο βάθος ο κόλπος" />
      <div id="ui">
        <main className="early" style={COLOURS}>
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
          <Old />
        </main>
      </div>
      <Game city="patra" />
    </>
  );
}
