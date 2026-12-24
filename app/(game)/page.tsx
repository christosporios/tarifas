import { ABOUT, NAME, SITE } from '@/lib/site';
import { Game } from './game';
import tall from './street-tall.avif';
import wide from './street-wide.avif';

/** For search engines. */
const CARD = {
  '@context': 'https://schema.org', '@type': 'VideoGame', name: NAME, description: ABOUT, url: SITE, inLanguage: 'el',
  genre: 'Προσομοίωση οδήγησης', gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any', playMode: 'MultiPlayer',
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
};

export default function Page() {
  return (
    <>
      <canvas id="view" />
      <picture id="still">
        <source media="(orientation: portrait)" srcSet={tall.src} />
        <img src={wide.src} alt="" />
      </picture>
      <div id="ui" />
      <Game />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(CARD) }} />
    </>
  );
}
