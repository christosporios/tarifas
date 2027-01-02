import type { Metadata } from 'next';
import { requireReader } from '@/lib/admin';
import type { Level } from '@/lib/levels';
import { PAUSE } from '@/lib/shifts';
import type { System } from '@/lib/systems';
import { Back, Head } from '../../head';
import { asOf, sums } from '../../kept';
import { SPANS, along, n1, pick } from '../../say';
import { tabs } from '../tabs';

export const metadata: Metadata = { title: 'Συσκευές και εικόνα' };
/** The levels of detail of src/level.js, and who gets them. */
const LEVEL: Record<Level, [string, string]> = {
  ultra: ['Πολύ υψηλή', 'δυνατές κάρτες γραφικών'], high: ['Υψηλή', 'Mac και ξεχωριστές κάρτες γραφικών'], medium: ['Μεσαία', 'καινούργια γραφικά Intel'], low: ['Χαμηλή', 'παλιά ή ενσωματωμένα γραφικά'],
  phone: ['Κινητού', 'κινητά και τάμπλετ'], light: ['Ελαφριά', 'αδύναμα κινητά, και όσα κόλλησαν πιο πάνω'], least: ['Ελάχιστη', 'όσα κόλλησαν και στην ελαφριά'], bare: ['Γυμνή', 'όσα κόλλησαν και στην ελάχιστη'],
};
/** As lib/systems.ts has them. */
const ON: Partial<Record<System, string>> = { other: 'Κάτι άλλο' };
const part = (v: number | null) => (v ? (v < 0.005 ? '<1%' : Math.round(v * 100) + '%') : '–');

/** On what they play and how it runs there: computers beside phones, and how much of the time was played on each level of detail. */
export default async function Page({ searchParams }: PageProps<'/admin/players/devices'>) {
  await requireReader();
  const days = pick((await searchParams).days, SPANS, 14), [s, more] = await Promise.all([sums(days), tabs()]), { levels, fell, hours } = s.quality, most = Math.max(...levels.map((l) => l.of[0] || 0), 0.01), all = s.machines.reduce((n, m) => n + m.shifts, 0);
  const on = s.systems, top = Math.max(...on.list.map((l) => l.players), 1), names = along(on.days).at;
  return (
    <>
      <Head title="Παίκτες" from={asOf(s)} more={more}>
        <span className="sign all">Όλες οι πόλεις</span>
        <Back days={days} to={(d) => `/admin/players/devices?days=${d}`} />
      </Head>
      <div className="board">
        <section className="c5">
          <header><h2>Συσκευές</h2><span className="soft">η μεσαία βάρδια σε καθεμία</span></header>
          <div className="wide"><table>
            <thead><tr><th /><th className="n">Βάρδιες</th><th className="n">Λεπτά</th><th className="n">Φόρτωση</th><th className="n">Καρέ το δευτ.</th></tr></thead>
            <tbody>{s.machines.map((m) => <tr key={String(m.touch)}><td>{m.touch ? 'Κινητό ή τάμπλετ' : 'Υπολογιστής'}{all > 0 && <><br /><span className="soft small">{part(m.shifts / all)} των βαρδιών</span></>}</td><td className="n">{n1(m.shifts)}</td><td className="n">{n1(m.minutes)}</td><td className="n">{m.load ? n1(m.load) + '″' : '–'}</td><td className="n">{m.ms ? Math.round(1000 / m.ms) : '–'}</td></tr>)}</tbody>
          </table></div>
          <p className="under">Όποιος ξαναφορτώσει τη σελίδα μέσα σε {PAUSE} λεπτά συνεχίζει την ίδια βάρδια. Φόρτωση: δευτερόλεπτα ώσπου να μπορεί να παίξει. Καρέ: πόσες εικόνες το δευτερόλεπτο ζωγραφίζει η συσκευή όσο οδηγεί.</p>
        </section>
        <section className="c7" id="quality">
          <header><h2>Ποιότητα εικόνας</h2><span className="soft">μέρος του χρόνου που παίχτηκε σε κάθε επίπεδο</span></header>
          <div className="wide"><table className="levels">
            <thead><tr><th /><th /><th className="n">Όλοι</th><th className="n">Υπολογιστές</th><th className="n">Κινητά</th></tr></thead>
            <tbody>{levels.map(({ level, of }) => <tr key={level}><td>{LEVEL[level][0]} <span className="soft small">{level}<br />{LEVEL[level][1]}</span></td><td>{!!of[0] && <i style={{ width: `${(of[0] / most) * 100}%` }} />}</td>{of.map((v, i) => <td key={i} className="n">{part(v)}</td>)}</tr>)}</tbody>
            <tfoot>
              <tr><td>Αφού κόλλησε και κατέβηκε επίπεδο στη μέση της βάρδιας</td><td />{fell.map((v, i) => <td key={i} className="n">{part(v)}</td>)}</tr>
              <tr><td>Ώρες παιχνιδιού</td><td />{hours.map((h, i) => <td key={i} className="n">{n1(h)}</td>)}</tr>
            </tfoot>
          </table></div>
        </section>
        <section className="c5" id="systems">
          <header><h2>Συστήματα</h2><span className="soft">πόσοι παίκτες σε καθένα</span></header>
          <div className="wide"><table className="levels">
            <thead><tr><th /><th /><th className="n">Παίκτες</th><th className="n">Μέρος</th><th className="n">Ώρες</th></tr></thead>
            <tbody>{on.list.map((l) => <tr key={l.system}><td>{ON[l.system] || l.system}</td><td><i style={{ width: `${(l.players / top) * 100}%` }} /></td><td className="n">{n1(l.players)}</td><td className="n">{part(l.players / on.known)}</td><td className="n">{n1(l.hours)}</td></tr>)}</tbody>
          </table></div>
          <p className="under">Το ξέρουμε για {n1(on.known)} από τους {n1(on.of)} παίκτες: το γράφουμε από τις αρχές Ιανουαρίου του 2027, και όχι για όποιον έχει κλείσει τις σημειώσεις στη σελίδα απορρήτου. Όποιος παίζει σε δύο συστήματα μετράει και στα δύο.</p>
        </section>
        <section className="c7">
          <header><h2>{days === 1 ? 'Συστήματα ανά ώρα' : 'Συστήματα ανά μέρα'}</h2><span className="soft">παίκτες</span></header>
          <div className="wide"><table>
            <thead><tr><th />{on.list.map((l) => <th key={l.system} className="n">{ON[l.system] || l.system}</th>)}</tr></thead>
            <tbody>{on.days.map((d, i) => <tr key={d.day}><td style={{ whiteSpace: 'nowrap' }}>{names[i]}</td>{on.list.map((l) => <td key={l.system} className="n">{n1(d.players[l.system] || 0)}</td>)}</tr>).reverse()}</tbody>
          </table></div>
        </section>
      </div>
    </>
  );
}
