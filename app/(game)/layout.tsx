import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { after, connection } from 'next/server';
import { ABOUT, NAME } from '@/lib/site';
import { shared } from '@/app/shared';
import { cities } from '@/lib/cities';
import { PLAYER, signed } from '@/lib/guard';
import { since } from '@/lib/since';
import { latest } from '@/lib/updates';
import '../../src/ui/style.css';

export const metadata: Metadata = {
  ...shared('Ταρίφας: οδηγείτε ταξί στην αληθινή Αθήνα', ABOUT, '/'),
  // what a search engine shows: nobody there knows yet that this is a game
  title: 'Ταρίφας: το παιχνίδι που σας κάνει ταξιτζή στην Αθήνα',
  description: 'Ο πελάτης θέλει Κυψέλη. GPS δεν έχει, κομπολόι έχει. Τα άλλα ταξί τα οδηγούν παίκτες. Παίζεται δωρεάν και στο κινητό και στον υπολογιστή, στον browser, χωρίς κατέβασμα.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: NAME },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover', themeColor: '#0d1016' };

/** For the menu, and in the page so that it does not wait for an answer. data-news: the last thing that is new in the game, and for whoever has driven before what has changed since then (since). data-cities: where one can drive, if there is more than one city. */
export default async function GameLayout({ children }: { children: React.ReactNode }) {
  await connection(); // at every visit, and not once when the page is built
  const player = signed((await cookies()).get(PLAYER)?.value, 'player');
  const [news, open, back] = await Promise.all([latest(), cities(), player ? since(player, after) : undefined]);
  return (
    <html lang="el" data-news={news ? JSON.stringify({ ...news, since: back }) : undefined} data-cities={open.length > 1 ? open.join(' ') : undefined}>
      <body>{children}</body>
    </html>
  );
}
