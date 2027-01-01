import type { Metadata } from 'next';
import { type Asked, goOn, opened } from '@/lib/cities';
import { friendly } from '@/lib/friends';
import { NAME, SITE } from '@/lib/site';
import { ABOUT, PICTURES, shared } from '@/app/shared';
import { SIGNS, where } from '@/src/cities/signs.js';
import { PAGE } from '@/src/game/follow.js';
import { Game } from './game';
import { Old } from './old';
import { Still } from './still';
import behindTall from './behind-tall.png';
import behindWide from './behind-wide.png';
import tall from './street-tall.avif';
import wide from './street-wide.avif';
import festiveTall from './xmas-tall.avif';
import festiveWide from './xmas-wide.avif';

/** For search engines. */
const CARD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: NAME, alternateName: ['Tarifas', 'tarifas.cab'], url: `${SITE}/`, inLanguage: 'el' }, // the name that Google writes over a result
    {
      '@type': ['VideoGame', 'WebApplication'], name: NAME, alternateName: 'Tarifas', description: `Παιχνίδι οδήγησης στον browser. ${ABOUT}`, url: `${SITE}/`, image: `${SITE}/icons/share.jpg`, inLanguage: 'el', sameAs: [PAGE],
      genre: 'Προσομοίωση οδήγησης', gamePlatform: ['Web browser', 'iPhone', 'Android', 'PC', 'Mac'], applicationCategory: 'GameApplication', operatingSystem: 'iOS, Android, Windows, macOS, Linux', playMode: 'MultiPlayer',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    },
  ],
};

/** The link that somebody sends to friends (app/f) ends here, and a chat shows it as an invitation. Search engines see the same page as ever. */
export async function generateMetadata({ searchParams }: { searchParams: Asked }): Promise<Metadata> {
  const { f } = await searchParams, code = typeof f === 'string' && friendly(f);
  if (!code) return {};
  const towns = ['Αθήνα', ...(await opened()).map((id) => ('him' in SIGNS[id] ? where(id) : SIGNS[id].is))].join(' ή ');
  const { openGraph, twitter } = shared(`${NAME}: οδηγείτε ταξί στην αληθινή ${towns}`, 'Ένας φίλος σάς περιμένει στην πιάτσα. Δωρεάν, χωρίς κατέβασμα και χωρίς λογαριασμό.', `/?f=${code}`, PICTURES.called);
  return { openGraph, twitter };
}

/** Whoever last drove in another city goes on there, with whatever the address says: a payment comes back to this one, and a letter with a code. */
export default async function Page({ searchParams }: { searchParams: Asked }) {
  await goOn(searchParams);
  return (
    <>
      <canvas id="view" />
      <Still street={{ wide, tall }} feast={{ wide: festiveWide, tall: festiveTall }} behind={{ wide: behindWide, tall: behindTall }} alt="Ταρίφας: πίσω από το τιμόνι ενός ταξί, στο Σύνταγμα" />
      <div id="ui">
        {/* until the menu takes its place: for whoever reads the page without running it, and for a line so slow that there is nothing else yet */}
        <main className="early">
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
          <Old />
        </main>
      </div>
      <Game city="athens" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(CARD) }} />
    </>
  );
}
