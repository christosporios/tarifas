import type { Metadata } from 'next';
import { type Asked, cities, leadTo, opened } from '@/lib/cities';
import { NAME, about } from '@/lib/site';
import { shared } from '@/app/shared';
import { CITIES } from '@/src/cities/all.js';
import { FIRST, SIGNS, real, where } from '@/src/cities/signs.js';
import { Game } from '../game';

const { path } = SIGNS.drama, ABOUT = about('drama'), COLOURS = Object.fromEntries(Object.entries(CITIES.drama.poster).map(([k, v]) => [`--${k}`, v]));

export async function generateMetadata(): Promise<Metadata> {
  if (!(await opened()).includes('drama')) return { robots: { index: false, follow: false } };
  return { ...shared(`${NAME}: οδηγείτε ταξί ${real('drama')}`, ABOUT, path), title: `${NAME}: το παιχνίδι που σας κάνει ταξιτζή ${where('drama')}` };
}

export default async function Page({ searchParams }: { searchParams: Asked }) {
  if (!(await cities()).includes('drama')) await leadTo(FIRST, searchParams);
  return (
    <>
      <canvas id="view" />
      <div id="ui">
        <main className="early" style={COLOURS}>
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
        </main>
      </div>
      <Game city="drama" />
    </>
  );
}
