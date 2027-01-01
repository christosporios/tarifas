import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import { built, cityOf, onAir, type OnAir } from '@/lib/city';
import { allPacks } from '@/lib/packs';
import { aired, coming, daily, KEPT, radioAdverts, type RadioAd } from '@/lib/radio';
import { brief } from '@/src/game/onair.js';
import { state, type State } from '@/lib/runs';
import { settled } from '@/lib/settings';
import { SIGNS } from '@/src/cities/signs.js';
import { PILL } from '../words';
import { dropRadio } from '../../actions';
import { Fresh } from '../city/forms';
import { Head } from '../head';
import { Only } from '../only';
import { Sure } from '../stories/sure';
import type { Towns } from '../updates/forms';
import { Listen } from '../../../listen';
import { Breaks, Join, Now, Switch, Upload, type Packs } from './forms';

export const metadata: Metadata = { title: 'Ραδιόφωνο' };

const athens = { timeZone: 'Europe/Athens' } as const, n = (v: number) => v.toLocaleString('el'), secs = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 1 });
const when = (t: number) => new Date(t).toLocaleString('el', { ...athens, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });
const day = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'short' });
const LEAD = 6000; // milliseconds: `next` is when the pages are told, and this much later comes the first word

/** What is on in a city, or when the next break is. */
function moment({ air, next, radios }: OnAir) {
  if (air) return 'Παίζει τώρα';
  if (!next) return 'Κανένα διάλειμμα';
  const m = Math.ceil((next.at + LEAD - Date.now()) / 60_000);
  return !radios && next.at <= Date.now() ? 'Μόλις ανοίξει ραδιόφωνο' : m > 1 ? `Σε ${m} λεπτά` : m === 1 && next.at > Date.now() ? 'Σε 1 λεπτό' : 'Όπου να ’ναι';
}
/** A city: how many listen, and what they hear next. l: that break, or what is on. */
const Town = ({ is, now, l }: { is: string; now: OnAir | null; l: RadioAd[] }) => (
  <li>
    <h3>{is}</h3>
    {!now ? <p className="soft">Ο διακομιστής της πόλης δεν απαντάει.</p> : <>
      <b>{moment(now)}</b>
      <p className="soft small">{now.radios === 1 ? '1 ανοιχτό ραδιόφωνο' : now.radios ? `${n(now.radios)} ανοιχτά ραδιόφωνα` : 'Κανένα ανοιχτό ραδιόφωνο'}</p>
      {l.length > 0 && <ul>{l.map((a) => <li key={a.id}><span className={a.pack ? 'in' : undefined}>{a.name}</span><span className="soft">{Math.round(a.secs)}″</span></li>)}</ul>}
    </>}
  </li>
);

/** Whether one goes out: its own switch says that only for one in no package. */
const stands = (a: RadioAd, is?: State): [word: string, now?: 'wait' | 'still'] => (!a.on ? ['Κλειστή'] : !is || is === 'runs' ? ['Παίζει'] : is === 'wait' ? ['Έτοιμη', 'wait'] : ['Δεν παίζει', 'still']);
const Item = ({ a, towns, packs }: { a: RadioAd; towns: Towns; packs: Packs }) => {
  const [word, now] = stands(a, a.pack ? state(a.pack) : undefined);
  return (
    <li className={'item advert' + (a.on ? '' : ' off')}>
      <div className="what">
        <p className="q">{a.name}</p>
        <p className="soft small">{secs(a.secs)} δευτερόλεπτα{a.city && `, μόνο ${SIGNS[cityOf(a.city)].is}`}{a.link && <>, <a href={a.link} target="_blank" rel="noopener">{brief(a.link)}</a></>}</p>
        {a.last && <p className="soft small">Τελευταία φορά {when(a.last)}</p>}
      </div>
      {a.times > 0 ? (
        <dl className="did">{([[a.times, 'βγήκε'], [a.heard, 'ακούστηκε ολόκληρη'], [a.people, 'οδηγοί'], ...(a.link || a.opened ? [[a.opened, 'άνοιξαν τον σύνδεσμο']] : [])] as [number, string][]).map(([v, of]) => <div key={of}><dt>{of}</dt><dd>{n(v)}</dd></div>)}</dl>
      ) : <p className="did soft small">Δεν έχει βγει ακόμα</p>}
      <div className="act"><Listen hash={a.hash} gain={a.gain} name={a.name} /><span className="lit" data-now={now}><span>{word}</span><Switch id={a.id} name={a.name} on={a.on} /></span></div>
      <Only><details>
        <summary>Περισσότερα</summary>
        <div className="now"><Now id={a.id} all={!a.city} /><p className="soft small">Ακούγεται αμέσως σε όσους έχουν ανοιχτό το ραδιόφωνο{a.on && !now ? '' : ', κι ας μην παίζει στα διαλείμματα'}.</p></div>
        <Upload key={a.hash + a.name + a.link + a.city} ad={a} towns={towns} />
        <Join key={a.pack?.id ?? ''} id={a.id} is={a.pack?.id} packs={packs} />
        <form action={dropRadio}><input type="hidden" name="id" value={a.id} /><Sure ask={`Να σβηστεί η «${a.name}», μαζί με όσα έχουν μετρηθεί για αυτή;`}>Σβήστε την</Sure></form>
      </details></Only>
    </li>
  );
};

/** From when to when a package plays, in the words of now. */
const span = ({ starts, ends }: NonNullable<RadioAd['pack']>, is: State) => (is === 'over' ? `Τελείωσε ${when(ends!)}.` : is === 'wait' ? `Αρχίζει ${when(starts!)}${ends ? ` και τελειώνει ${when(ends)}` : ''}.` : `${starts ? `Από ${when(starts)}` : 'Από τη στιγμή που ανοίγει'} ${ends ? `ως ${when(ends)}` : 'ώσπου να το κλείσετε'}.`);
/** The adverts of one package. */
function Group({ l, towns, packs }: { l: RadioAd[]; towns: Towns; packs: Packs }) {
  const p = l[0].pack!, is = state(p), on = l.filter((a) => a.on).length;
  return (
    <section id={p.id} className="pack">
      <header><h2>{p.name}</h2><span className={PILL[is][0]}>{PILL[is][1]}</span><a className="onward right" href={`/admin/packs#${p.id}`}>Όλο το πακέτο</a></header>
      <p>{span(p, is)} {is === 'off' ? 'Το πακέτο είναι κλειστό, οπότε δεν παίζει καμία.' : is !== 'over' && (!on ? 'Καμία δεν είναι ανοιχτή.' : on === 1 ? `${is === 'wait' ? 'Θα παίζει' : 'Παίζει'} σε κάθε διάλειμμα.` : `Σε κάθε διάλειμμα ${is === 'wait' ? 'θα παίζει' : 'παίζει'} μία από τις ${on} ανοιχτές, με τη σειρά.`)}</p>
      <ul className="list">{l.map((a) => <Item key={a.id} a={a} towns={towns} packs={packs} />)}</ul>
    </section>
  );
}
/** In a table: for which package it went out, unless the advert is called after it. */
const Of = ({ pack, name }: { pack: string | null; name: string }) => pack && !name.startsWith(pack) && <span className="soft small">Πακέτο {pack}</span>;
const ORDER: State[] = ['runs', 'wait', 'off', 'over'];

export default async function Page() {
  await requireReader();
  const ids = built(), [all, every, last, days, airs, { breaks }] = await Promise.all([radioAdverts(), allPacks(), aired(), daily(), Promise.all(ids.map(onAir)), settled()]), next = await Promise.all(ids.map((id, i) => coming(all, airs[i], id)));
  const towns = ids.map((id) => ({ id, is: SIGNS[id].is })), packs = every.filter((p) => state(p) !== 'over').map(({ id, name }) => ({ id, name })), own = all.filter((a) => !a.pack);
  const groups = [...Map.groupBy(all.filter((a) => a.pack), (a) => a.pack!.id).values()].sort((a, b) => ORDER.indexOf(state(a[0].pack!)) - ORDER.indexOf(state(b[0].pack!))), over = groups.filter(([a]) => state(a.pack!) === 'over');
  return (
    <>
      <Head title="Περιεχόμενο" />
      <section>
        <header><h2>Διαλείμματα στο ραδιόφωνο</h2><span className="soft">κάθε {n(breaks)} λεπτά, όσο ακούει κάποιος</span></header>
        <p className="soft" style={{ maxWidth: '86ch' }}>Όσοι έχουν ανοιχτό το ραδιόφωνο του ταξί ακούνε το ίδιο διάλειμμα την ίδια στιγμή. Παίζουν όλες οι ανοιχτές διαφημίσεις χωρίς πακέτο, και μία από κάθε πακέτο που τρέχει, με τυχαία σειρά.</p>
        <ul className="breaks">{towns.map((t, i) => <Town key={t.id} is={t.is} now={airs[i]} l={next[i]} />)}</ul>
        <Only><details><summary>Αλλάξτε κάθε πότε γίνονται</summary><Breaks now={breaks} /></details></Only>
      </section>
      {groups.filter((g) => !over.includes(g)).map((l) => <Group key={l[0].pack!.id} l={l} towns={towns} packs={packs} />)}
      {own.length > 0 && <section>
        <header><h2>Χωρίς πακέτο</h2></header>
        <p>Όσες είναι ανοιχτές παίζουν σε κάθε διάλειμμα, ώσπου να τις κλείσετε.</p>
        <ul className="list">{own.map((a) => <Item key={a.id} a={a} towns={towns} packs={packs} />)}</ul>
      </section>}
      {over.length > 0 && <details className="fold"><summary>Πακέτα που τελείωσαν <span className="soft">{over.length}</span></summary><div className="stack">{over.map((l) => <Group key={l[0].pack!.id} l={l} towns={towns} packs={packs} />)}</div></details>}
      {all.length < KEPT && <Only><section><details open={!all.length}><summary><h2>Νέα διαφήμιση</h2></summary><Upload towns={towns} packs={packs} /></details></section></Only>}
      {last.length > 0 && (
        <div className="two aired">
          <section>
            <h2>Οι τελευταίες φορές</h2>
            <div className="wide table"><table>
              <thead><tr><th>Πότε</th><th>Πού</th><th>Διαφήμιση</th><th className="n">Ραδιόφωνα</th><th className="n">Ολόκληρη</th><th className="n">Σύνδεσμος</th></tr></thead>
              <tbody>{last.map((r) => <tr key={r.at}><td>{when(r.at)}</td><td>{SIGNS[cityOf(r.city)].is}</td><td>{r.name}{r.byHand && <span className="soft">, με το χέρι</span>}<Of {...r} /></td><td className="n">{r.radios}</td><td className="n">{r.heard}</td><td className="n">{r.opened}</td></tr>)}</tbody>
            </table></div>
          </section>
          <section>
            <h2>Ανά ημέρα</h2>
            <div className="wide table"><table>
              <thead><tr><th>Ημέρα</th><th>Διαφήμιση</th><th className="n">Βγήκε</th><th className="n">Ακούστηκε</th><th className="n">Οδηγοί</th><th className="n">Σύνδεσμος</th></tr></thead>
              <tbody>{days.map((d) => <tr key={d.day + d.id}><td>{day(d.day)}</td><td>{d.name}<Of {...d} /></td><td className="n">{d.times}</td><td className="n">{d.heard}</td><td className="n">{d.people}</td><td className="n">{d.opened}</td></tr>)}</tbody>
            </table></div>
          </section>
        </div>
      )}
      <Fresh />
    </>
  );
}
