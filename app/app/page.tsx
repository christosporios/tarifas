import type { Metadata, Viewport } from 'next';
import { connection } from 'next/server';
import { shared } from '@/app/shared';
import { newest } from '@/lib/releases';
import { MAIL } from '@/lib/site';
import cabs from '../(text)/odigos/cabs.avif';
import { LOGOS } from './logos';
import { CALL, FAULTS, rank } from './rank';

export const metadata: Metadata = shared('Η εφαρμογή του Ταρίφα (beta)', 'Ο Ταρίφας σε εφαρμογή, πρώτα για Mac. Είναι beta και ζητάμε τη γνώμη των έμπειρων ταρίφων.', '/app');
export const viewport: Viewport = { themeColor: '#f2b008' };

/** lit: there is something to download, so the sign on the roof is on, as on a cab that is free. */
const Cab = ({ lit }: { lit: boolean }) => (
  <svg viewBox="0 0 200 84" aria-hidden="true">
    <path className={lit ? 'lit' : undefined} d="M82 18 85 6h26l3 12Z" fill={lit ? '#fffdf4' : '#8b8573'} />
    <text x="98" y="15.5" fontSize="8" textAnchor="middle" fill="#1b1a17">ΤΑΞΙ</text>
    <path d="M8 62c-3-14 0-22 12-24l34-5c10-10 20-16 34-16h24c18 0 30 7 42 19l28 5c10 2 13 10 12 21Z" fill="#f2b008" />
    <path d="M65 34c7-6 14-10 24-10h5v12H63ZM100 24h12c12 0 21 4 30 12h-42Z" fill="#26323f" />
    <path d="M97 24v37M8 52h186" stroke="#c98f00" strokeWidth="1.5" fill="none" />
    <path d="M187 44h7v7h-7ZM6 45h6v7H6Z" fill={lit ? '#fffdf4' : '#e6d9a8'} />
    <g fill="#100f0d"><circle cx="46" cy="62" r="15" /><circle cx="154" cy="62" r="15" /></g>
    <g fill="#a8a392"><circle cx="46" cy="62" r="7" /><circle cx="154" cy="62" r="7" /></g>
  </svg>
);

export default async function Page() {
  await connection(); // an admin changes the versions while this runs
  const all = rank(await newest()), [first] = all;
  return (
    <main>
      <header>
        <div>
          <a className="name" href="/">Ταρίφας</a>
          <h1>Ο Ταρίφας {first.file ? 'έγινε' : 'γίνεται'} εφαρμογή</h1>
          <p>{first.file ? 'Είναι beta, οπότε θα βρείτε βλάβες. Αν έχετε κάνει κάμποσες κούρσες, δοκιμάστε την και πείτε μας τι φταίει.' : 'Θα βγει πρώτα σε beta, με τις βλάβες της. Αν έχετε κάνει κάμποσες κούρσες, θέλουμε να τη δοκιμάσετε και να μας πείτε τι φταίει.'}</p>
          {first.file ? <a className="go" href={first.file}>Κατεβάστε την για Mac</a> : <a className="go" href={CALL}>Ειδοποιήστε με όταν βγει για Mac</a>}
          <p className="needs">{first.version && `Έκδοση ${first.version}. `}{first.needs}</p>
        </div>
        <figure><i /><i /><i /><img src={cabs.src} width={cabs.width} height={cabs.height} alt="Ο Ταρίφας σε παράθυρο: μέσα από το ταξί, με τρία κίτρινα ταξί μπροστά" /></figure>
      </header>

      <section className="rank" aria-label="Για ποια συστήματα">
        <ol>
          {all.map(({ id, name, says, file, version }) => (
            <li key={id}>
              <svg className="logo" viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[id]} /></svg>
              <b>{name}</b>
              {file ? <a href={file} aria-label={`Κατεβάστε την εφαρμογή για ${name}`}>Κατεβάστε{version && <small>{version}</small>}</a> : <span>{says}</span>}
              <Cab lit={!!file} />
            </li>
          ))}
        </ol>
      </section>

      <section className="faults">
        <h2>Βρήκατε βλάβη;</h2>
        <p>Γράψτε μας στο <a href={FAULTS}>{MAIL}</a> τι κάνατε και τι έγινε. Δεκτή και η γκρίνια.</p>
      </section>

      <footer><p>Ο Ταρίφας παίζεται και <a href="/">στον browser</a>, χωρίς να κατεβάσετε τίποτα.</p><nav><a href="/odigos">Πώς παίζεται</a> <a href="/nea">Τα νέα</a> <a href="/aporrito">Τι κρατάμε</a> <a href="/oroi">Όροι</a></nav></footer>
    </main>
  );
}
