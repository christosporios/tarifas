import { MAIL } from '@/lib/site';
import { DISCORD, INVITE, NAME, SIGN, WHOSE } from '@/src/game/discord.js';
import './text.css';

export default function TextLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="el">
      <body>
        {children}
        <footer><a href="/">Ταρίφας, το παιχνίδι</a> <a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα του παιχνιδιού</a> <a href="/pinakides">Μόνιμες πινακίδες</a> <a href="/tarifes">Ταρίφες ταξί</a> <a href="/app">Η εφαρμογή</a> <a href="/filoi">Φέρτε φίλους</a> {INVITE && <><a href={DISCORD} title={WHOSE}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={SIGN} /></svg>{NAME}</a> </>}<a href="/streamers">Για streamers</a> <a href="/diafimistite">Διαφημιστείτε</a> <a href="/goneis">Για γονείς</a> <a href="/aporrito">Τι κρατάμε</a> <a href="/oroi">Όροι</a> <a href={`mailto:${MAIL}`}>{MAIL}</a></footer>
      </body>
    </html>
  );
}
