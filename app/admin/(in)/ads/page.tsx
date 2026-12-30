import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { adverts, hanging, KEPT, type Ad } from '@/lib/ads';
import { ALL, MOST } from '@/src/world/posters.js';
import { STATES } from '../words';
import { state } from '@/lib/runs';
import { unhang } from '../../actions';
import { Head } from '../head';
import { Only } from '../only';
import { Sure } from '../stories/sure';
import { Drawn, Shares, Switch, Upload } from './forms';

export const metadata: Metadata = { title: 'Στάσεις' };

const Item = ({ a }: { a: Ad }) => (
  <li className={a.on ? undefined : 'off'}>
    {a.hash ? <img className="panel" src={`/posters/${a.hash}`} alt={a.name} loading="lazy" /> : <Drawn id={a.id} name={a.name} />}
    <Switch id={a.id} name={a.name} on={a.on} />
    {a.pack && <p className="soft small">Στο πακέτο <a href={`/admin/packs#${a.pack.id}`}>{a.pack.name}</a>, που {STATES[state(a.pack)]}</p>}
    {a.hash && (
      <Only><details>
        <summary>Αλλάξτε την</summary>
        <Upload key={a.hash + a.name} ad={a} />
        <form action={unhang}><input type="hidden" name="id" value={a.id} /><Sure ask={`Να σβηστεί η «${a.name}»;`}>Σβήστε την</Sure></form>
      </details></Only>
    )}
  </li>
);

export default async function Page() {
  await requireReader();
  const all = await adverts(), own = all.filter((a) => a.hash), up = hanging(all), on = up.length, loose = all.filter((a) => a.on && !a.pack);
  const packs = [...new Map(up.flatMap((a) => (a.pack?.share ? [[a.pack.id, { id: a.pack.id, name: a.pack.name, share: a.pack.share }] as const] : []))).values()];
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Διαφημίσεις στις φωτεινές πινακίδες των στάσεων. {on ? `Παίζουν ${on}, ως ${MOST} μαζί, σε ${ALL} στάσεις με στέγαστρο.` : 'Τώρα γράφουν όλες «Διαθέσιμος χώρος».'} Οι αλλαγές φτάνουν στους παίκτες σε ένα λεπτό, όταν ανοίξουν το παιχνίδι.</p>
      {loose.length > 0 && <Shares key={[...packs, ...loose].map((a) => a.id + ('pack' in a ? '' : a.share)).join()} packs={packs} ads={loose.map(({ id, name, share }) => ({ id, name, share }))} />}
      <section>
        <h2>Του παιχνιδιού</h2>
        <p className="soft">Χωρίς ποσοστό, το Τζόγο-Pass κρέμεται μόνο γύρω από το Σύνταγμα και η Εξαρχειάδα έχει δικά της τα Εξάρχεια.</p>
        <ul className="ads">{all.filter((a) => !a.hash).map((a) => <Item key={a.id} a={a} />)}</ul>
      </section>
      <section>
        <h2>Δικές σας {own.length > 0 && <span className="soft">{own.length} από {KEPT}</span>}</h2>
        {own.length > 0 ? <ul className="ads">{own.map((a) => <Item key={a.id} a={a} />)}</ul> : <p className="soft">Καμία ακόμα.</p>}
        <Only><Upload /></Only>
      </section>
    </>
  );
}
