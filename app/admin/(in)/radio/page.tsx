import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { built, onAir, type OnAir } from '@/lib/city';
import { aired, daily, KEPT, radioAdverts, type RadioAd } from '@/lib/radio';
import { brief } from '@/src/game/onair.js';
import { settled } from '@/lib/settings';
import { SIGNS } from '@/src/cities/signs.js';
import { dropRadio } from '../../actions';
import { Fresh } from '../city/forms';
import { Head } from '../head';
import { Sure } from '../stories/sure';
import { Breaks, Listen, Now, Switch, Upload } from './forms';

export const metadata: Metadata = { title: 'Ραδιόφωνο' };

const athens = { timeZone: 'Europe/Athens' } as const, times = (n: number) => (n === 1 ? '1 φορά' : `${n} φορές`), drivers = (n: number) => (n === 1 ? '1 οδηγό' : `${n} διαφορετικούς οδηγούς`);
const when = (t: number) => new Date(t).toLocaleString('el', { ...athens, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const day = (d: string) => new Date(d + 'T12:00Z').toLocaleDateString('el', { weekday: 'short', day: 'numeric', month: 'short' });

/** What is on, or what comes next. */
function status(now: OnAir, name: (id: string) => string | undefined) {
  if (now.air) return `Παίζει τώρα: ${name(now.air.id)}.`;
  if (!now.next) return 'Καμία διαφήμιση δεν είναι ανοιχτή, οπότε δεν γίνεται διάλειμμα.';
  const m = Math.ceil((now.next.at - Date.now()) / 60_000);
  return `Επόμενο διάλειμμα: ${m > 0 ? `σε ${m === 1 ? '1 λεπτό' : `${m} λεπτά`}` : now.radios ? 'όπου να ’ναι' : 'μόλις ανοίξει κάποιος το ραδιόφωνο'}.`;
}

const Item = ({ a }: { a: RadioAd }) => (
  <li className={'item' + (a.on ? '' : ' off')}>
    <div>
      <p className="q">{a.name}{a.link && <> <a className="small" href={a.link} target="_blank" rel="noopener">{brief(a.link)}</a></>}</p>
      <p className="soft small">{a.secs.toLocaleString('el', { maximumFractionDigits: 1 })} δευτερόλεπτα{a.last ? `. Τελευταία φορά ${when(a.last)}` : '. Δεν έχει βγει ακόμα'}</p>
      {a.times > 0 && <p>Βγήκε {times(a.times)}. Ακούστηκε ολόκληρη <b>{times(a.heard)}</b>, από {drivers(a.people)}.{(!!a.link || a.opened > 0) && <> Ο σύνδεσμος άνοιξε <b>{times(a.opened)}</b>{a.opened > 0 && `, από ${drivers(a.openers)}`}.</>}</p>}
    </div>
    <div className="act"><Listen hash={a.hash} gain={a.gain} /><Now id={a.id} /><Switch id={a.id} name={a.name} on={a.on} /></div>
    <details>
      <summary>Αλλάξτε την</summary>
      <Upload key={a.hash + a.name + a.link} ad={a} />
      <form action={dropRadio}><input type="hidden" name="id" value={a.id} /><Sure ask={`Να σβηστεί η «${a.name}», μαζί με όσα έχουν μετρηθεί για αυτή;`}>Σβήστε την</Sure></form>
    </details>
  </li>
);

export default async function Page() {
  await requireAdmin();
  const ids = built(), [all, last, days, airs, { breaks }] = await Promise.all([radioAdverts(), aired(), daily(), Promise.all(ids.map(onAir)), settled()]), on = all.filter((a) => a.on), secs = Math.round(on.reduce((n, a) => n + a.secs + 0.5, 0)), name = (id: string) => all.find((a) => a.id === id)?.name;
  return (
    <>
      <Head title="Περιεχόμενο" />
      <section>
        <header><h2>Διαφημίσεις στο ραδιόφωνο</h2><span className="soft">{on.length ? `${on.length === 1 ? '1 ανοιχτή' : `${on.length} ανοιχτές`}, το διάλειμμα κρατάει περίπου ${secs} δευτερόλεπτα` : 'καμία ανοιχτή'}</span></header>
        <p style={{ maxWidth: '86ch' }}>Όσοι έχουν ανοιχτό το ραδιόφωνο του ταξί ακούνε το ίδιο διάλειμμα την ίδια στιγμή. Ο σταθμός χαμηλώνει, παίζουν όλες οι ανοιχτές διαφημίσεις η μία μετά την άλλη, κάθε φορά με άλλη τυχαία σειρά, και ο σταθμός ξαναδυναμώνει. Όταν δεν ακούει κανείς, δεν γίνεται διάλειμμα.</p>
        <div role="status" style={{ marginTop: 10 }}>{ids.map((id, i) => { const now = airs[i]; return <p key={id}>{ids.length > 1 && <b>{SIGNS[id].is}: </b>}{!now ? 'Ο διακομιστής της πόλης δεν απαντάει.' : <>{now.radios === 1 ? '1 ταξί έχει ανοιχτό το ραδιόφωνο' : `${now.radios || 'Κανένα'} ταξί ${now.radios ? 'έχουν' : 'δεν έχει'} ανοιχτό το ραδιόφωνο`}.{all.length > 0 && ` ${status(now, name)}`}</>}</p>; })}</div>
        {all.length > 0 && <ul className="list" style={{ marginTop: 18 }}>{all.map((a) => <Item key={a.id} a={a} />)}</ul>}
      </section>
      <div className="forms">{all.length < KEPT && <Upload />}<Breaks now={breaks} /></div>
      {last.length > 0 && (
        <div className="two">
          <section>
            <h2>Οι τελευταίες φορές</h2>
            <div className="wide table"><table>
              <thead><tr><th>Πότε</th><th>Διαφήμιση</th><th className="n">Ραδιόφωνα</th><th className="n">Ολόκληρη</th><th className="n">Σύνδεσμος</th></tr></thead>
              <tbody>{last.map((r) => <tr key={r.at}><td>{when(r.at)}</td><td>{r.name}{r.byHand && <span className="soft">, με το χέρι</span>}</td><td className="n">{r.radios}</td><td className="n">{r.heard}</td><td className="n">{r.opened}</td></tr>)}</tbody>
            </table></div>
          </section>
          <section>
            <h2>Ανά ημέρα</h2>
            <div className="wide table"><table>
              <thead><tr><th>Ημέρα</th><th>Διαφήμιση</th><th className="n">Βγήκε</th><th className="n">Ακούστηκε</th><th className="n">Οδηγοί</th><th className="n">Σύνδεσμος</th></tr></thead>
              <tbody>{days.map((d) => <tr key={d.day + d.id}><td>{day(d.day)}</td><td>{d.name}</td><td className="n">{d.times}</td><td className="n">{d.heard}</td><td className="n">{d.people}</td><td className="n">{d.opened}</td></tr>)}</tbody>
            </table></div>
          </section>
        </div>
      )}
      <Fresh />
    </>
  );
}
