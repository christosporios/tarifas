import { redirect } from 'next/navigation';
import { cities, last } from '@/lib/cities';
import { ABOUT, NAME, SITE } from '@/lib/site';
import { PAGE } from '@/src/game/follow.js';
import { FIRST, SIGNS } from '@/src/cities/signs.js';
import { christmas } from '@/src/game/season.js';
import { Game } from './game';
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
      genre: 'Προσομοίωση οδήγησης', gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any', playMode: 'MultiPlayer',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    },
  ],
};

/** Whoever last drove in another city goes on there, with whatever the address says: a payment comes back to this one, and a letter with a code. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const at = await last();
  if (at !== FIRST && (await cities()).includes(at)) {
    const said = new URLSearchParams(Object.entries(await searchParams).flatMap(([k, v]) => [v ?? []].flat().map((one) => [k, one]))).toString();
    redirect(SIGNS[at].path + (said && `?${said}`));
  }
  const feast = christmas(Date.now()); // the page is made at every visit: layout.tsx
  return (
    <>
      <canvas id="view" />
      <picture id="still">
        <source media="(orientation: portrait)" srcSet={(feast ? festiveTall : tall).src} />
        <img src={(feast ? festiveWide : wide).src} alt="Ταρίφας: πίσω από το τιμόνι ενός ταξί, στο Σύνταγμα" />
      </picture>
      <div id="ui">
        {/* until the menu takes its place: for whoever reads the page without running it, and for a line so slow that there is nothing else yet */}
        <main className="early">
          <h1>{NAME}</h1>
          <p>{ABOUT}</p>
          <p><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a></p>
        </main>
      </div>
      <Game city="athens" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(CARD) }} />
    </>
  );
}
