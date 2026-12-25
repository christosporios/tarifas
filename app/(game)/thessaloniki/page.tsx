import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cities, opened } from '@/lib/cities';
import { NAME, about, shared } from '@/lib/site';
import { CITIES } from '@/src/cities/all.js';
import { SIGNS } from '@/src/cities/signs.js';
import { Game } from '../game';

const { is, path } = SIGNS.thessaloniki, ABOUT = about(is), COLOURS = Object.fromEntries(Object.entries(CITIES.thessaloniki.poster).map(([k, v]) => [`--${k}`, v])); // those of its cabs

export async function generateMetadata(): Promise<Metadata> {
  if (!(await opened()).includes('thessaloniki')) return { robots: { index: false, follow: false } };
  return { ...shared(`${NAME}: οδηγείτε ταξί στην αληθινή ${is}`, ABOUT, path), title: `${NAME}: το παιχνίδι που σας κάνει ταξιτζή στη ${is}` };
}

/** Thessaloniki. Until it opens nobody else hears that there is one. */
export default async function Page() {
  if (!(await cities()).includes('thessaloniki')) notFound();
  return (
    <>
      <canvas id="view" />
      <picture id="still" />
      <div id="ui">
        <main className="early" style={COLOURS}>
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
        </main>
      </div>
      <Game city="thessaloniki" />
    </>
  );
}
