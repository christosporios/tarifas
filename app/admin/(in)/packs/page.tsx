import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { adverts, type Ad } from '@/lib/ads';
import { built } from '@/lib/city';
import { places, type Place } from '@/lib/figures';
import { allPacks, called, KEPT, sponsored, typed, type Pack } from '@/lib/packs';
import { radioAdverts, type RadioAd } from '@/lib/radio';
import { results, type Results } from '@/lib/results';
import { state } from '@/lib/runs';
import { SITE } from '@/lib/site';
import { tryLink } from '@/lib/trying';
import { SIGNS } from '@/src/cities/signs.js';
import { dropPack, renewPack } from '../../actions';
import { Switch as Hang, Upload as Poster } from '../ads/forms';
import { Fresh } from '../city/forms';
import { Copy } from '../codes/forms';
import { Head } from '../head';
import { Only } from '../only';
import { Listen } from '../../../listen';
import { Switch as Air, Upload as Spot } from '../radio/forms';
import { Sure } from '../stories/sure';
import type { Towns } from '../updates/forms';
import { PILL } from '../words';
import { Lit, Move, Pick, Settings, Turn } from './forms';

export const metadata: Metadata = { title: 'Πακέτα διαφημίσεων' };

const n = (v: number) => v.toLocaleString('el'), when = (t: number) => new Date(t).toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
type All = { posters: Ad[]; spots: RadioAd[]; towns: Towns };

/** One of the three places: what it has brought, what is in it, and how to put more in. */
function Part({ of: { title, figures }, how, empty, add, more, children }: { of: Place; how: string; empty: string | false; add: string; more: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="part">
      <h3>{title}</h3>
      {empty ? <p className="soft">{empty}</p> : <>
        {figures.length > 0 && <dl className="figures">{figures.map(([v, what]) => <div key={what}><dd>{n(v)}{what.startsWith('%') && '%'}</dd><dt>{what.replace(/^% /, '')}</dt></div>)}</dl>}
        <p className="soft small">{how}</p>
        {children}
      </>}
      {more && <Only><details><summary>{add}</summary>{more}</details></Only>}
    </div>
  );
}

function One({ p, r, all: { posters, spots, towns }, admin }: { p: Pack; r: Results; all: All; admin: boolean }) {
  const mine = posters.filter((a) => a.pack?.id === p.id), airs = spots.filter((a) => a.pack?.id === p.id), is = state(p), known = sponsored(), page = `${SITE}/apotelesmata/${p.key}`, [air, rider, stops] = places(r), free = known.filter((g) => !p.guests.includes(g.id));
  return (
    <section id={p.id} className="pack">
      <header><h2>{p.name}</h2><span className={PILL[is][0]}>{PILL[is][1]}</span><Lit on={p.on}><Turn id={p.id} what="on" on={p.on} name={`Όλο το πακέτο: ${p.name}`} /></Lit></header>
      <p>{p.starts ? `Από ${when(p.starts)}` : 'Από τη στιγμή που ανοίγει'} {p.ends ? `ως ${when(p.ends)}` : 'ώσπου να το κλείσετε'}.</p>

      <Part of={air} how="Σε κάθε διάλειμμα παίζει ένα, με τη σειρά." empty={!airs.length && 'Δεν έχει σποτ.'} add="Προσθέστε σποτ" more={<><Spot towns={towns} pack={p.id} /><Pick what="radio" pack={p.id} label="Ή διαλέξτε ένα που υπάρχει ήδη" from={spots.filter((a) => !a.pack).map(({ id, name }) => ({ id, name }))} /></>}>
        <ul className="list">{airs.map((a) => (
          <li key={a.id} className={'item' + (a.on ? '' : ' off')}>
            <div><p className="q">{a.name}</p><p className="soft small">{a.secs.toLocaleString('el', { maximumFractionDigits: 1 })} δευτερόλεπτα</p></div>
            <div className="act"><Listen hash={a.hash} gain={a.gain} /><Only><Move what="radio" id={a.id}>Αφαίρεση</Move></Only><Lit on={a.on}><Air id={a.id} name={a.name} on={a.on} /></Lit></div>
          </li>))}</ul>
      </Part>

      <Part of={rider} how="Είναι σπάνιος: τον συναντούν λίγοι παίκτες, ο καθένας μία φορά το πολύ και ποτέ στην πρώτη κούρσα." empty={!p.guests.length && (known.length ? 'Δεν έχει ειδικό επιβάτη.' : 'Δεν έχει. Οι ειδικοί επιβάτες γράφονται πρώτα στον κώδικα.')} add="Προσθέστε ειδικό επιβάτη" more={free.length > 0 && <Pick what="guest" pack={p.id} label="Ποιος" from={free} />}>
        <ul className="list">{p.guests.map((g) => (
          <li key={g} className="item"><div><p className="q">{called(g)}</p>{!known.some((k) => k.id === g) && <p className="soft small">Δεν υπάρχει πια στο παιχνίδι.</p>}</div><div className="act">{admin && known.some((k) => k.id === g) && <a className="plain" href={`${tryLink()}&guest=${g}`} target="_blank" rel="noopener">Δοκιμή</a>}<Only><Move what="guest" id={g}>Αφαίρεση</Move></Only></div></li>))}</ul>
      </Part>

      <Part of={stops} how={p.share ? 'Οι αφίσες μοιράζονται αυτές τις στάσεις και αλλάζουν θέση κάθε ώρα.' : 'Παίρνουν σειρά με τις άλλες αφίσες. Για σταθερό αριθμό στάσεων βάλτε ποσοστό στις ρυθμίσεις.'} empty={!mine.length && 'Δεν έχει αφίσες.'} add="Προσθέστε αφίσα" more={<><Poster pack={p.id} /><Pick what="poster" pack={p.id} label="Ή διαλέξτε μία που υπάρχει ήδη" from={posters.filter((a) => a.hash && !a.pack).map(({ id, name }) => ({ id, name }))} /></>}>
        <ul className="ads">{mine.map((a) => (
          <li key={a.id} className={a.on ? undefined : 'off'}><img className="panel" src={`/posters/${a.hash}`} alt={a.name} loading="lazy" /><Hang id={a.id} name={a.name} on={a.on} /><Only><Move what="poster" id={a.id}>Αφαίρεση</Move></Only></li>))}</ul>
      </Part>

      {admin && <div className="part">
        <h3>Σελίδα για τον διαφημιστή</h3>
        <p className="soft small">Δείχνει στον πελάτη τα ίδια νούμερα, ζωντανά. Στείλτε του τον σύνδεσμο.</p>
        <div className="link">
          {p.shared && <><Copy text={page}>Αντιγραφή συνδέσμου</Copy><a className="plain" href={page} target="_blank" rel="noopener">Άνοιγμα</a></>}
          <form action={renewPack}><input type="hidden" name="id" value={p.id} /><Sure ask="Ο τωρινός σύνδεσμος θα πάψει να ανοίγει, όπου κι αν έχει σταλεί. Να γίνει άλλος;">Αλλαγή συνδέσμου</Sure></form>
          <Lit on={p.shared}><Turn id={p.id} what="shared" on={p.shared} name={`Η σελίδα για τον διαφημιστή: ${p.name}`} /></Lit>
        </div>
      </div>}

      <Only>
        <div className="part"><details>
          <summary>Ρυθμίσεις: όνομα, ημερομηνίες, στάσεις, διαγραφή</summary>
          <Settings passengers={known.length > 0} pack={{ id: p.id, name: p.name, link: p.link, small: p.small, adults: p.adults, starts: p.starts ? typed(p.starts) : '', ends: p.ends ? typed(p.ends) : '', share: p.share }} />
          <form action={dropPack}><input type="hidden" name="id" value={p.id} /><Sure ask={`Να διαγραφεί το πακέτο «${p.name}»; Οι αφίσες και τα σποτ μένουν, κλειστά. Η σελίδα του διαφημιστή και όσα μετρήθηκαν για τους επιβάτες χάνονται.`}>Διαγραφή πακέτου</Sure></form>
        </details></div>
      </Only>
    </section>
  );
}

export default async function Page() {
  const { role } = await requireReader(), [packs, posters, spots] = await Promise.all([allPacks(), adverts(), radioAdverts()]), sums = await Promise.all(packs.map(results));
  const all = { posters, spots, towns: built().map((id) => ({ id, is: SIGNS[id].is })) };
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Κάθε πακέτο είναι η καμπάνια ενός πελάτη: σποτ στο ραδιόφωνο, ειδικός επιβάτης και αφίσες στις στάσεις. Αρχίζει και τελειώνει μόνο του.</p>
      {packs.map((p, i) => <One key={p.id} p={p} r={sums[i]} all={all} admin={role === 'admin'} />)}
      {packs.length < KEPT && <Only><div className="forms"><Settings passengers={sponsored().length > 0} /></div></Only>}
      <Fresh />
    </>
  );
}
