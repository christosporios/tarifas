import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';
import { requireAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { moment } from '@/lib/crowd';
import { found } from '@/lib/find';
import { CUTS, KEEP, ONLY, SPAN, type Kind, type Look, type Talk, transcript, wireless } from '@/lib/moderate';
import { EVER } from '@/lib/terms';
import { APART, DAILY, ENOUGH, type Outcome, thanked } from '@/lib/thanks';
import { forgive, mark as correct, moderate, thank } from '../../actions';
import { Fresh } from '../fresh';
import { Acts, Who } from '../player';
import { CLOCK, at, dayName, n1 } from '../say';

export const metadata: Metadata = { title: 'Ασύρματος' };
const KIND: Record<Kind, string> = { attack: 'Επίθεση σε παίκτη', hate: 'Μίσος', filth: 'Χυδαιότητα', contact: 'Στοιχεία επικοινωνίας' };
const CAME: Record<Outcome, string> = { sent: 'Πήρε ευχαριστώ', soon: 'Σαν ταρίφας, αλλά είχε πάρει ευχαριστώ πριν από λίγο', most: `Σαν ταρίφας, αλλά είχε πάρει ήδη ${DAILY} σήμερα` };
const WHICH: Record<NonNullable<Look['only']>, string> = { strikes: 'Με προειδοποίηση', unchecked: 'Χωρίς έλεγχο', thanked: 'Με ευχαριστώ', in_role: 'Σαν ταρίφες', not_in_role: 'Όχι σαν ταρίφες', marked_wrong: 'Σημειωμένα λάθος' };
const when = (t: number) => at(t, { day: 'numeric', month: 'short', ...CLOCK }), day = (t: number) => at(t, { weekday: 'long', day: 'numeric', month: 'long' });
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || '';
const PAUSE = 5 * 60e3, FEW = 6; // after so long it is another conversation. So many strikes are seen without a press

const to = (o: Record<string, string | number>) => `/admin/wireless?${new URLSearchParams(Object.entries(o).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}#${o.at ? 'here' : 'log'}`;
/** What everybody said before and after it. */
const around = (t: Talk) => to({ at: t.at, on: t.id });

/** What Jev made of a line, and a button for when it was wrong. */
function Role({ t }: { t: Talk }) {
  return (
    <span className="role">
      {t.thanks === 'sent' ? <b>{CAME[t.thanks]}</b> : t.thanks && CAME[t.thanks]}{t.amiss && <span>Σημειωμένο λάθος.</span>}
      <form action={correct}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="to" value={t.amiss ? 'off' : 'on'} /><button>{t.amiss ? 'Τελικά σωστό' : t.thanks ? 'Λάθος' : 'Λάθος, μιλάει σαν ταρίφας'}</button></form>
    </span>
  );
}

/** Something that somebody said, on one line. The time leads to what was said around it, the number of the cab to the player, and from there to all that they said. */
function Line({ t, q = '', here, apart, all, children }: { t: Talk; q?: string; here?: boolean; apart?: boolean; all?: boolean; children?: ReactNode }) {
  return (
    <li id={here ? 'here' : undefined} className={['line', t.strike && t.counts && 'struck', here && 'here', apart && 'apart'].filter(Boolean).join(' ')}>
      <Link className="time" href={around(t)} title="Τι ειπώθηκε πριν και μετά">{children ? when(t.at) : <>{at(t.at, CLOCK)}<span>{at(t.at, { second: 'numeric' }).padStart(3, ':0')}</span></>}</Link>
      <Who id={t.player} licence={t.licence} />
      <div>
        {t.text ? found(t.text, q).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s)) : <span className="soft">{t.trouble ? `Δεν γράφτηκε: ${t.trouble}` : `Το κείμενο και η κουβέντα έχουν σβηστεί, κρατιούνται ${KEEP} ώρες.`}</span>}
        {t.text && t.trouble && <span className="soft"> Χωρίς απόφαση: {t.trouble}</span>}
        {t.strike && <span className="why"><b>{KIND[t.strike]}</b> {t.why}{!t.counts && ' Δεν μετράει.'}</span>}
        {(t.thanks || t.amiss || (all && t.role !== null)) && <Role t={t} />}
        {children}
      </div>
      <span className="secs">{t.role !== null && <span className={t.thanks ? 'score yes' : 'score'} title={`Πόσο μιλάει σαν ταρίφας, από 0 ως 1. Μετράει από ${ENOUGH.toLocaleString('el')}`}>{t.role.toLocaleString('el', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}<span className="long">{Math.max(1, Math.round(t.secs))}″</span></span>
    </li>
  );
}

const Strikes = ({ list }: { list: (Talk & { nth: number; off: string })[] }) => (
  <ul className="log strikes">{list.map((t) => (
    <Line key={t.id} t={t}>
      <span className="act">
        {t.nth > 0 && <span className="soft">{t.nth}η, {t.off}</span>}
        {t.text && <Link href={around(t)}>Η κουβέντα</Link>}
        {t.counts && <form action={forgive}><input type="hidden" name="id" value={t.id} /><button>Πάρτε την πίσω</button></form>}
      </span>
    </Line>
  ))}</ul>
);

export default async function Page({ searchParams }: PageProps<'/admin/wireless'>) {
  await requireAdmin();
  const p = await searchParams, asked = one(p.player), player = /^[\da-f-]{36}$/.test(asked) ? asked : '', page = Math.max(0, Math.floor(+one(p.page)) || 0), q = one(p.q).trim().slice(0, 80), on = one(p.on);
  const only = ONLY.find((o) => o === one(p.only)), look = { q, only: only || '', player };
  if (p.time !== undefined) redirect(to({ ...look, at: moment(one(p.time)) || 0 })); // from the form, which cannot say it in any other way
  const then = +one(p.at) > 0 && +one(p.at) < 1e14 ? +one(p.at) : undefined, gone = then !== undefined && then < Date.now() - KEEP * 3600e3;
  const city = await shown(), [all, days, log] = await Promise.all([wireless(), thanked(), transcript({ city, player, text: q, only, at: then, page })]), w = { ...all, strikes: all.strikes.filter((t) => t.city === city) }, said = log.talks, looking = !!(q || only || player);
  const cut = !then || gone || said.some((t) => t.id === on) ? -1 : said.filter((t) => t.at <= then).length, mark = then && <li id="here" className="day here">{when(then)}</li>; // where that moment lies between the lines
  const local = (t: number) => new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16).replace(' ', 'T'), taxi = player && [...said, ...w.strikes].find((t) => t.player === player)?.licence;
  return (
    <>
      {w.on && !page && !then && <Fresh every={10} from={Date.now()} />}
      <div className="head">
        <h1>Ασύρματος</h1>
        <p className={w.on ? 'live' : 'live none'} role="status">{!w.radio ? 'Ο ασύρματος είναι κλειστός' : w.on ? 'Ελέγχεται' : 'Δεν ελέγχεται'}</p>
      </div>
      <div className="air">
        <div className="side">
          {w.off.length > 0 && (
            <section>
              <h2>Δεν μιλάνε τώρα <span className="soft">{w.off.length}</span></h2>
              <ul className="list">{w.off.map((o) => (
                <li key={o.player} className="item">
                  <p>{o.licence ? <Who id={o.player} licence={o.licence} look="" /> : <Who id={o.player}>Παίκτης {o.player.slice(0, 8)}</Who>} {o.until >= EVER ? 'Για πάντα' : `Ως ${when(o.until)}`}<span className="soft small"> {o.ai ? `για την ${o.strikes}η προειδοποίηση` : 'από διαχειριστή'}</span></p>
                  <Acts id={o.player} quiet={o.until} only="quiet" />
                </li>
              ))}</ul>
            </section>
          )}
          <section>
            <h2>Προειδοποιήσεις <span className="soft">{w.strikes.length > 0 && w.strikes.length} σε {SPAN} μέρες</span></h2>
            {w.strikes.length ? <Strikes list={w.strikes.slice(0, FEW)} /> : <p className="soft">Καμία.</p>}
            {w.strikes.length > FEW && <details className="rest"><summary>Οι παλιότερες, {w.strikes.length - FEW}</summary><Strikes list={w.strikes.slice(FEW)} /></details>}
          </section>
        </div>
        <section id="log">
          <h2>Τι ειπώθηκε <span className="soft">τις τελευταίες {KEEP} ώρες</span></h2>
          <Form className="look" action="/admin/wireless" scroll={false} key={JSON.stringify([look, then])}>
            <input type="search" name="q" defaultValue={q} placeholder="Λέξεις" aria-label="Λέξεις" />
            <select name="only" defaultValue={only || ''} aria-label="Ποιες γραμμές"><option value="">Όλα</option>{ONLY.map((o) => <option key={o} value={o}>{WHICH[o]}</option>)}</select>
            <label>Στις <input type="datetime-local" name="time" defaultValue={then ? local(then) : ''} /></label>
            {player && <input type="hidden" name="player" value={player} />}
            <button className="plain">Βρες</button>
          </Form>
          <p className="soft small" role="status">
            {then ? `Γύρω από ${when(then)}, με τη σειρά που ειπώθηκαν` : log.of === 1 ? 'Μία γραμμή' : `${log.of} γραμμές, οι τελευταίες πρώτες`}{player && `, μόνο ${taxi ? `το ταξί ${taxi}` : 'ένας παίκτης'}`}.
            {(looking || then || page > 0) && <> <Link href="/admin/wireless#log">Δείξτε όλα</Link></>}
          </p>
          {gone && <p id="here">Το κείμενο από τότε έχει σβηστεί. Κρατιέται {KEEP} ώρες.</p>}
          {then && log.sooner && <p className="more"><Link href={to({ ...look, at: said[0].at })}>Πιο πριν</Link></p>}
          {!said.length && !gone && <p className="soft">{looking || then ? 'Δεν βρέθηκε τίποτα.' : w.on ? 'Τίποτα ακόμα.' : 'Τίποτα. Γράφεται μόνο όσο ο έλεγχος είναι ενεργός.'}</p>}
          <ul className="log">{said.map((t, i) => {
            const last = said[i - 1], next = last && day(last.at) === day(t.at);
            return (
              <Fragment key={t.id}>
                {!next && <li className="day">{day(t.at)}</li>}
                {i === cut && mark}
                <Line t={t} q={q} here={t.id === on} apart={next && !looking && Math.abs(t.at - last.at) > PAUSE} all={only === 'not_in_role'} />
              </Fragment>
            );
          })}{said.length > 0 && cut === said.length && mark}</ul>
          {then ? log.later && <p className="more"><Link href={to({ ...look, at: said[said.length - 1].at })}>Πιο μετά</Link></p>
            : (log.later || log.sooner) && <nav className="pick">{log.later && <Link href={to({ ...look, page: page - 1 })}>Νεότερα</Link>}{log.sooner && <Link href={to({ ...look, page: page + 1 })}>Παλιότερα</Link>}</nav>}
        </section>
      </div>
      <details className="fold" open={!w.on}>
        <summary>Ρυθμίσεις: έλεγχος με AI {w.moderate ? 'ενεργός' : 'ανενεργός'}, ευχαριστώ {w.thanks === 'on' ? 'ενεργό' : 'ανενεργό'}</summary>
        <div className="forms">
          <form className="form" action={moderate}>
            <h2>Έλεγχος με AI <span className="soft">{w.moderate ? 'ενεργός' : 'ανενεργός'}</span></h2>
            <p className="soft">{w.moderate ? '' : 'Αν τον ενεργοποιήσετε: '}Ό,τι λένε οι οδηγοί γράφεται σε κείμενο και το ελέγχει AI. Οι βρισιές περνάνε. Προειδοποίηση φέρνουν μόνο η επίθεση σε παίκτη, το μίσος και οι ακραίες χυδαιότητες. Τότε ο οδηγός ακούει αλλά δεν μιλάει: {CUTS[0].is} την πρώτη φορά, {CUTS[1].is} τη δεύτερη μέσα σε {SPAN} μέρες, {CUTS[2].is} κάθε επόμενη. Το κείμενο σβήνεται σε {KEEP} ώρες. Ήχος δεν κρατιέται.</p>
            <input type="hidden" name="to" value={w.moderate ? 'off' : 'on'} />
            <button className={w.moderate ? 'plain' : 'go'}>{w.moderate ? 'Απενεργοποίηση ελέγχου' : 'Ενεργοποίηση ελέγχου'}</button>
          </form>
          <section className="form">
            <h2>Ευχαριστώ στους οδηγούς <span className="soft">{w.thanks === 'on' ? 'ενεργό' : 'ανενεργό'}</span></h2>
            <p className="soft">Όποιος μιλάει στους συναδέλφους σαν αληθινός ταρίφας, για δουλειά, κίνηση, βροχή ή πελάτες, ή ζητάει από τους άλλους να μη βρίζουν, βλέπει ένα ευχαριστώ και παίρνει μισό αστέρι στη χειρότερη από τις τελευταίες κούρσες του. Το πολύ μία φορά στα {APART} λεπτά και {DAILY} τη μέρα. Όποιος μιλάει για άλλα, ή ρωτάει πώς παίζεται, δεν βλέπει τίποτα. Η AI βαθμολογεί κάθε γραμμή από 0 ως 1, και μετράει από {ENOUGH.toLocaleString('el')}.{!w.moderate && ' Δουλεύει μόνο όσο ο έλεγχος είναι ενεργός.'}</p>
            <form action={thank}><input type="hidden" name="to" value={w.thanks === 'on' ? 'off' : 'on'} /><button className={w.thanks === 'on' ? 'plain' : 'go'}>{w.thanks === 'on' ? 'Απενεργοποίηση' : 'Ενεργοποίηση'}</button></form>
            {days.length > 0 && <div className="wide table"><table>
              <thead><tr><th>Ημέρα</th><th className="n">Γραμμές</th><th className="n">Σαν ταρίφες</th><th className="n">Ευχαριστώ</th><th className="n">Οδηγοί</th><th className="n">Λάθος</th><th className="n">Χάθηκαν</th></tr></thead>
              <tbody>{days.map((d) => <tr key={d.day}><td style={{ whiteSpace: 'nowrap' }}>{dayName(d.day)}</td>{[d.lines, d.role, d.sent, d.drivers, d.wrong, d.missed].map((n, i) => <td key={i} className="n">{n1(n)}</td>)}</tr>)}</tbody>
            </table></div>}
          </section>
        </div>
      </details>
    </>
  );
}
