import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { requireReader } from '@/lib/admin';
import type { Asked, Compared, Firsts, Tried } from '@/lib/firsttime';
import { HOURS, LONG } from '@/lib/firsttime';
import { TASTES, settled } from '@/lib/settings';
import { tryLink } from '@/lib/trying';
import { LINES } from '@/src/game/host.js';
import { Columns, Gauge, Key, Parts, Steps } from '../../charts';
import { Back, Head } from '../../head';
import { hosts, newcomers, sums, trial } from '../../kept';
import { Who } from '../../player';
import { CLOCK, SPANS, along, at, cents, n1, pick, span } from '../../say';
import { tabs } from '../tabs';
import { Greet } from './form';

export const metadata: Metadata = { title: 'Πρώτη φορά' };
const TALKS = 12;
const WITH = 'Με υποδοχή', WITHOUT = 'Όπως πριν';
const DID: Record<Asked, string> = { again: 'Πήραν δεύτερο πελάτη', paid: 'Πληρώθηκαν για κούρσα', twice: 'Πληρώθηκαν για δύο', long: `Οδήγησαν ${LONG} λεπτά και πάνω`, spoke: 'Μίλησαν σε πελάτη', next: 'Ξανάπαιξαν την επομένη', bought: 'Αγόρασαν πάσο' };
const players = (n: number) => (n === 1 ? '1 παίκτης' : `${n1(n)} παίκτες`), from = (n: number) => `από ${n === 1 ? '1 παίκτη' : `${n1(n)} παίκτες`}`;
const part = (n: number, of: number) => (of ? `${n1((n / of) * 100)}%` : '–'), whole = (v: number) => `${Math.round(v * 100)}%`, points = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n1(Math.abs(v * 100))}`;
const SAYS: Record<Tried['says'], [look: string, name: string]> = { early: ['pill pass', 'Νωρίς ακόμα'], uneven: ['pill bad', 'Κάτι δεν πάει καλά'], better: ['pill', 'Η υποδοχή βοηθάει'], worse: ['pill bad', 'Η υποδοχή κάνει κακό'], same: ['pill off', 'Καμία διαφορά'] };

/** Who has bought, and for how much in all. */
const bought = ({ buyers, cents: sum }: { buyers: number; cents: number }) => (buyers ? `${players(buyers)}, ${cents(sum / 100)}` : 'κανένας');
/** What the trial says, in a sentence or two. */
function verdict({ says, per, pace, compared: [{ on, off, apart, few }] }: Tried): string {
  const least = Math.min(on.of, off.of), left = pace ? Math.ceil((per - least) / pace) : null, now = apart && `Οδήγησαν τουλάχιστον ${LONG} λεπτά οι ${whole(apart.on)} με υποδοχή και οι ${whole(apart.off)} όπως πριν${few ? ', αλλά είναι ακόμα πολύ λίγοι' : ''}.`;
  if (says === 'early') return `${now ? `${now} ` : ''}Για να πει κάτι σίγουρο θέλει ${n1(per)} παίκτες σε κάθε μισό, και το μικρότερο έχει ${n1(least)}.${left ? ` Με τον τωρινό ρυθμό, ${left === 1 ? 'μία μέρα ακόμα' : `${n1(left)} μέρες ακόμα`}.` : pace === null ? ' Πόσες μέρες θέλει θα φανεί μετά την πρώτη.' : ''}`;
  if (says === 'uneven') return `Τα δύο μισά έχουν ${n1(on.of)} και ${n1(off.of)} παίκτες, πολύ άνισα για κλήρωση. Κάπου χάνονται παίκτες από το ένα, και οι αριθμοί από κάτω δεν μετράνε ώσπου να βρεθεί πού.`;
  if (says === 'same') return `${now} Η διαφορά μπορεί να είναι και τύχη: κάπου ανάμεσα σε ${points(apart!.from)} και ${points(apart!.to)} στους 100.`;
  return `${now} Η διαφορά δεν είναι τύχη: είναι ανάμεσα σε ${points(apart!.from)} και ${points(apart!.to)} στους 100.`;
}
/** The halves beside each other: a bar for each, and at the right how far apart they are, with a line over everything that this could still be. How many speak is far apart by design, for one half is asked to: it has that in words, or it would press all the others against the middle. Where there are few of them, the bars are pale and it says out of how many. */
function Halves({ list }: { list: [name: string, c: Compared][] }) {
  const wide = Math.max(0.05, ...list.flatMap(([, { what, apart: a }]) => (a && what !== 'spoke' ? [Math.abs(a.from), Math.abs(a.to)] : []))), x = (v: number) => `${((v / wide + 1) / 2) * 100}%`;
  return (
    <div className="halves" role="table">
      <div role="row" className="h"><span role="columnheader">Στις πρώτες 24 ώρες</span><span role="columnheader">Πόσοι στους 100</span><span role="columnheader">Διαφορά <i>και πόση μπορεί να είναι</i></span></div>
      {list.map(([name, { what, on, off, apart: a, few }], i) => (
        <div role="row" key={name} className={[!i && 'main', few && 'few'].filter(Boolean).join(' ') || undefined}>
          <span role="rowheader">{name}</span>
          {a ? <span role="cell">{([[WITH, on, 'on'], [WITHOUT, off, 'off']] as const).map(([half, h, look]) => <span key={look} className="one" title={`${half}: ${n1(h.n)} από ${n1(h.of)}`}><i className={look} style={{ width: `${(h.n / h.of) * 100}%` }} /><b>{part(h.n, h.of)}{few && <small>{n1(h.n)} από {n1(h.of)}</small>}</b></span>)}</span> : <span role="cell" className="soft none">Δεν υπάρχουν στοιχεία ακόμα</span>}
          <span role="cell" className="gap">{a && <><b>{points(a.by)}</b>{what === 'spoke' ? <span className="soft">{points(a.from)} έως {points(a.to)}</span> : <span className="reach" title={`Ανάμεσα σε ${points(a.from)} και ${points(a.to)} στους 100`} style={{ '--from': x(a.from), '--to': x(a.to), '--at': x(a.by) } as CSSProperties}><i /><u /></span>}{few && <small>λίγοι ακόμα</small>}</>}</span>
        </div>
      ))}
    </div>
  );
}
const Both = () => <Key of={[[WITH, 'var(--data)'], [WITHOUT, 'var(--cost)']]} />;

/** The first day of those who are new: how far they get, the trial of the passenger who welcomes them, what that one says and is asked, and the switch. */
export default async function Page({ searchParams }: PageProps<'/admin/players/first'>) {
  await requireReader();
  const q = await searchParams, days = pick(q.days, SPANS, 7);
  const [f, t, h, s, { today }, more] = await Promise.all([newcomers(days), trial(), hosts(days, TALKS), settled(), sums(1), tabs()]);
  const { all } = f, { at: names, ends } = along(f.days), each = today.each ? `Κάθε απάντηση κοστίζει περίπου ${n1(today.each * 100)} σεντς του δολαρίου.` : '', full = s.tutorialAnswers ? h.today / s.tutorialAnswers : 1;
  const Device = ({ name, of }: { name: string; of: Firsts }) => <tr><td>{name}</td><td className="n">{n1(of.people)}</td><td className="n">{part(of.boarded, of.people)}</td><td className="n">{part(of.paid, of.people)}</td><td className="n">{part(of.again, of.people)}</td><td className="n">{part(of.next, of.due)}</td><td className="n">{part(of.bought, of.people)}</td></tr>;
  return (
    <>
      <Head title="Παίκτες" more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => `/admin/players/first?days=${d}`} />
      </Head>
      <div className="board">
        <div className="tiles t5">
          <div className="tile"><span>Νέοι παίκτες</span><b>{n1(all.people)}</b><small>σε {span(days)}</small></div>
          <div className="tile"><span>Πληρώθηκαν για κούρσα</span><b>{part(all.paid, all.people)}</b><small>{players(all.paid)}</small></div>
          <div className="tile"><span>Πήραν δεύτερο πελάτη</span><b>{part(all.again, all.people)}</b><small>{part(all.again, all.boarded)} όσων πήραν πρώτο</small></div>
          <div className="tile"><span>Ξανάπαιξαν την επομένη</span><b>{part(all.next, all.due)}</b><small>{all.due ? `από ${n1(all.due)} που πέρασε η επομένη τους` : 'δεν έχει περάσει ακόμα'}</small></div>
          <div className="tile"><span>Λεπτά την πρώτη μέρα</span><b>{n1(all.minutes)}</b><small>ο μεσαίος παίκτης</small></div>
        </div>
        {t && <section>
          <header><h2>Η δοκιμή της υποδοχής</h2><span className={SAYS[t.says][0]}>{SAYS[t.says][1]}</span></header>
          <p className="lead">{verdict(t)}</p>
          {t.says === 'early' && <Gauge part={Math.min(t.compared[0].on.of, t.compared[0].off.of) / t.per} />}
          <Both />
          <Halves list={[...t.compared.map((c): [string, Compared] => [DID[c.what], c]), [`${LONG} λεπτά, σε κινητό`, t.phone], [`${LONG} λεπτά, σε υπολογιστή`, t.computer]]} />
          <p className="under">Από {at(t.since, { day: 'numeric', month: 'long', ...CLOCK })} {t.drawn === 1 ? 'κληρώθηκε' : 'κληρώθηκαν'} {players(t.drawn)}. Μετράνε {n1(t.halves.on.people)} με υποδοχή και {n1(t.halves.off.people)} όπως πριν, γιατί όσοι κληρώθηκαν την τελευταία ώρα δεν έχουν προλάβει ακόμα. Στα {LONG} λεπτά μετράει ο χρόνος στο τιμόνι με το παιχνίδι μπροστά τους, όχι η ουρά ούτε μια σελίδα που έμεινε ανοιχτή, σε όσους κληρώθηκαν πριν από {HOURS} ώρες και πάνω και πήραν πελάτη. Την απόφαση τη δίνει μόνο η πρώτη γραμμή, από το βράδυ της 28ης Δεκεμβρίου. Πριν την έδινε ο δεύτερος πελάτης, και άλλαξε ενώ τα {LONG} λεπτά ήταν ήδη μπροστά, γι’ αυτό δεν βγαίνει απόφαση πριν γεμίσουν και τα δύο μισά. Οι άλλες βοηθάνε να καταλάβουμε το γιατί, και κάποια θα διαφέρει πάντα από τύχη. Η γραμμή δίπλα στη διαφορά δείχνει πόση μπορεί να είναι: όσο περνάει πάνω από τη μέση, μπορεί και να μην υπάρχει.</p>
          <p className="under">Πάσο από τότε που κληρώθηκαν: με υποδοχή {bought(t.till.on)}, όπως πριν {bought(t.till.off)}.</p>
        </section>}
        <section className="c6">
          <header><h2>Πόσο μακριά φτάνουν</h2><span className="soft">στις πρώτες 24 ώρες</span></header>
          <Steps data={[['Ξεκίνησαν βάρδια', all.people], ['Πήραν πελάτη', all.boarded], ['Πληρώθηκαν', all.paid], ['Πήραν δεύτερο', all.again], ['Πληρώθηκαν ξανά', all.twice]]} />
          {all.wait !== null && <p className="lead">Ο πρώτος πελάτης μπαίνει μετά από <b>{all.wait < 90 ? `${n1(Math.round(all.wait))} δευτερόλεπτα` : `${n1(all.wait / 60)} λεπτά`}</b>, για τον μεσαίο παίκτη.</p>}
        </section>
        <section className="c6">
          <header><h2>Νέοι παίκτες ανά {days === 1 ? 'ώρα' : 'ημέρα'}</h2></header>
          <Key of={[['Πήραν και δεύτερο πελάτη', 'var(--data)'], ['Όχι', 'var(--cost)']]} />
          <Columns tall={200} colors={['var(--data)', 'var(--cost)']} unit={['νέος παίκτης', 'νέοι παίκτες']} ends={ends} data={f.days.map((d, i) => ({ at: names[i], n: [d.again, d.people - d.again], more: d.people ? `${part(d.again, d.people)} πήραν και δεύτερο πελάτη` : undefined }))} />
        </section>
        <section>
          <header><h2>Κινητό και υπολογιστής</h2><span className="soft">στους 100 νέους της κάθε συσκευής</span></header>
          <div className="wide"><table>
            <thead><tr><th>Συσκευή</th><th className="n">Νέοι</th><th className="n">Πήραν πελάτη</th><th className="n">Πληρώθηκαν</th><th className="n">Πήραν δεύτερο</th><th className="n">Ξανάπαιξαν την επομένη</th><th className="n">Αγόρασαν πάσο</th></tr></thead>
            <tbody><Device name="Κινητό" of={f.phone} /><Device name="Υπολογιστής" of={f.computer} /></tbody>
          </table></div>
        </section>
        <section className="c7">
          <header><h2>Τι προλαβαίνει να πει</h2><span className="soft">{h.rides ? `${from(h.rides)} που τον ${h.rides === 1 ? 'είχε' : 'είχαν'}` : 'ο πελάτης της υποδοχής'}</span></header>
          {h.rides ? <Lines of={h.rides} said={h.said} /> : <p className="soft">Δεν τον έχει δει κανείς σε {span(days)}.</p>}
        </section>
        <Greet key={`${s.tutorial} ${s.tutorialShare} ${s.tutorialAnswers}`} now={s.tutorial} share={s.tutorialShare} answers={s.tutorialAnswers} most={TASTES} each={each} link={tryLink()} />
        <section>
          <header><h2>Τι τον ρωτάνε</h2><span className="soft">{h.asked ? `μίλησαν ${n1(h.asked)} από ${n1(h.rides)}, ${n1(h.answers / h.asked)} φορές ο καθένας` : 'οι τελευταίες κουβέντες'}</span></header>
          {s.tutorial !== 'off' && <><p className="lead">Σήμερα απάντησε {n1(h.today)} φορές, από {n1(s.tutorialAnswers)} το πολύ.{today.each ? ` Κόστισαν περίπου ${(h.today * today.each).toLocaleString('el', { style: 'currency', currency: 'USD' })}.` : ''}</p><Gauge part={full} warn={full > 0.8} /></>}
          {h.talks.length ? <div className="wide"><table>
            <thead><tr><th>Ο παίκτης</th><th>Ο πελάτης</th></tr></thead>
            <tbody>{h.talks.map((k) => <tr key={`${k.at} ${k.ride}`}><td style={{ width: '46%' }}>{k.text}<br /><span className="soft small"><Who id={k.player}>{k.player.slice(0, 8)}</Who> · {at(k.at, { day: 'numeric', month: 'short', ...CLOCK })}</span></td><td>{k.reply || <span className="soft">–</span>}</td></tr>)}</tbody>
          </table></div> : <p className="soft">Κανείς ακόμα.</p>}
          {h.talks.length > 0 && <p className="under">Οι τελευταίες {n1(h.talks.length)}. Όλες οι κουβέντες είναι στις <Link href="/admin/stories">Ιστορίες</Link>.</p>}
        </section>
      </div>
    </>
  );
}
/** Each line of that passenger as it is said, and how many heard it. */
const Lines = ({ of, said }: { of: number; said: [line: keyof typeof LINES, n: number][] }) => <div className="spoken"><Parts of={of} data={said.map(([line, n]) => [LINES[line][0], n])} /></div>;
