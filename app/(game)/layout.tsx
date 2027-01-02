import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';
import { NAME } from '@/lib/site';
import { ABOUT, shared } from '@/app/shared';
import { cities } from '@/lib/cities';
import { latest } from '@/lib/updates';
import '../../src/ui/style.css';

export const metadata: Metadata = {
  ...shared('Ταρίφας: οδηγείτε ταξί στην αληθινή Ελλάδα', ABOUT, '/'),
  // what a search engine shows: nobody there knows yet that this is a game
  title: 'Ταρίφας: το παιχνίδι που σας κάνει ταξιτζή στην Ελλάδα',
  description: 'Ο πελάτης θέλει Κυψέλη. GPS δεν έχει, κομπολόι έχει. Τα άλλα ταξί τα οδηγούν παίκτες. Παίζεται δωρεάν και στο κινητό και στον υπολογιστή, στον browser, χωρίς κατέβασμα.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: NAME },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#0d1016' };

/** For the menu, and in the page so that it does not wait for an answer. data-news: the last thing that is new in the game. data-cities: where one can drive, if there is more than one city. */
export default async function GameLayout({ children }: { children: React.ReactNode }) {
  await connection(); // at every visit, and not once when the page is built
  const [news, open] = await Promise.all([latest(), cities()]);
  return (
    <html lang="el" data-news={news ? JSON.stringify(news) : undefined} data-cities={open.length > 1 ? open.join(' ') : undefined}>
      <body>{children}</body>
    </html>
  );
}
