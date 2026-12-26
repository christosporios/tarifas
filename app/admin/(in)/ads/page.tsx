import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { adverts, KEPT, type Ad } from '@/lib/ads';
import { ALL, MOST } from '@/src/world/posters.js';
import { unhang } from '../../actions';
import { Head } from '../head';
import { Sure } from '../stories/sure';
import { Drawn, Shares, Switch, Upload } from './forms';

export const metadata: Metadata = { title: 'Στάσεις' };

const Item = ({ a }: { a: Ad }) => (
  <li className={a.on ? undefined : 'off'}>
    {a.hash ? <img className="panel" src={`/posters/${a.hash}`} alt={a.name} loading="lazy" /> : <Drawn id={a.id} name={a.name} />}
    <Switch id={a.id} name={a.name} on={a.on} />
    {a.hash && (
      <details>
        <summary>Αλλάξτε την</summary>
        <Upload key={a.hash + a.name} ad={a} />
        <form action={unhang}><input type="hidden" name="id" value={a.id} /><Sure ask={`Να σβηστεί η «${a.name}»;`}>Σβήστε την</Sure></form>
      </details>
    )}
  </li>
);

export default async function Page() {
  await requireAdmin();
  const all = await adverts(), own = all.filter((a) => a.hash), on = all.filter((a) => a.on).length;
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Διαφημίσεις στις φωτεινές πινακίδες των στάσεων. {on ? `Παίζουν ${on}, ως ${MOST} μαζί, σε ${ALL} στάσεις με στέγαστρο.` : 'Τώρα γράφουν όλες «Διαθέσιμος χώρος».'} Οι αλλαγές φτάνουν στους παίκτες σε ένα λεπτό, όταν ανοίξουν το παιχνίδι.</p>
      {on > 0 && <Shares key={all.filter((a) => a.on).map((a) => a.id).join()} ads={all.filter((a) => a.on).map(({ id, name, share }) => ({ id, name, share }))} />}
      <section>
        <h2>Του παιχνιδιού</h2>
        <p className="soft">Χωρίς ποσοστό, το Τζόγο-Pass κρέμεται μόνο γύρω από το Σύνταγμα και η Εξαρχειάδα έχει δικά της τα Εξάρχεια.</p>
        <ul className="ads">{all.filter((a) => !a.hash).map((a) => <Item key={a.id} a={a} />)}</ul>
      </section>
      <section>
        <h2>Δικές σας {own.length > 0 && <span className="soft">{own.length} από {KEPT}</span>}</h2>
        {own.length > 0 ? <ul className="ads">{own.map((a) => <Item key={a.id} a={a} />)}</ul> : <p className="soft">Καμία ακόμα.</p>}
        <Upload />
      </section>
    </>
  );
}
