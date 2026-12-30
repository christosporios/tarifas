import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { wireless } from '@/lib/moderate';
import { barred } from '@/lib/player';
import { DAYS, SPAN, STEPS, rammings } from '@/lib/rams';
import { settled } from '@/lib/settings';
import { type Guard } from '@/lib/shield';
import { EVER } from '@/lib/terms';
import { type Id, built } from '@/lib/city';
import { SIGNS } from '@/src/cities/signs.js';
import { ramming as choose, unpark } from '../../../actions';
import { Head } from '../../head';
import { Only } from '../../only';
import { Acts, Who } from '../../player';
import { CLOCK, at } from '../../say';
import { Quiet } from '../../wireless/quiet';

export const metadata: Metadata = { title: 'Αποκλεισμένοι' };
const IS: Record<Guard, string> = { on: 'ενεργό', watch: 'δοκιμή', off: 'ανενεργό' };
const HOW: Record<string, string> = { behind: 'από πίσω', cut: 'του έκλεισε τον δρόμο', side: 'από το πλάι', stood: 'ήταν σταματημένο', wrong: 'στο αντίθετο ρεύμα', back: 'με την όπισθεν', kerb: 'από το πεζοδρόμιο' }; // src/game/blame.js

/** Who is kept out of the city now and who may not speak on the wireless, each with the button that lets them back, and who drove into others again and again (lib/rams.ts), with the crashes it was for. */
export default async function Page() {
  await requireReader();
  const [out, { off }, rams, { ramming }] = await Promise.all([barred(), wireless(), rammings(), settled()]), many = built().length > 1, now = Date.now();
  return (
    <>
      <Head title="Παίκτες" more={out.length ? { '/admin/players/barred': out.length } : undefined} />
      <div className="board">
        <section className="c6">
          <header><h2>Δεν μπαίνουν στην πόλη</h2><span className="soft">{out.length || 'κανείς'}</span></header>
          {out.length ? <ul className="list">{out.map((o) => (
            <li key={o.player} className="item">
              <p><Who id={o.player}>Παίκτης {o.player.slice(0, 8)}</Who>, {o.until >= EVER ? 'για πάντα' : `ως ${at(o.until, { day: 'numeric', month: 'short', ...CLOCK })}`}</p>
              <Acts id={o.player} banned={o.until} only="banned" />
            </li>
          ))}</ul> : <p className="soft">Κανείς δεν είναι αποκλεισμένος.</p>}
          <p className="under">Ο αποκλεισμός ισχύει σε όλες τις πόλεις.<Only> Αποκλείετε κάποιον από την κάρτα του: πατήστε τον αριθμό του ταξί του στον χάρτη ή στον ασύρματο.</Only></p>
        </section>
        <section className="c6">
          <header><h2>Δεν μιλάνε στον ασύρματο</h2><span className="soft">{off.length || 'κανείς'}</span><Link className="onward right" href="/admin/wireless/strikes">Προειδοποιήσεις →</Link></header>
          {off.length ? <Quiet off={off} all /> : <p className="soft">Όλοι μπορούν να μιλήσουν.</p>}
        </section>
        <section className="c8">
          <header><h2>Πέφτουν πάνω σε άλλους</h2><span className="soft">{rams.length ? `οι ${rams.length} τελευταίοι σε ${DAYS} μέρες` : 'κανείς'}</span></header>
          {rams.length > 0 && <ul className="list">{rams.map((r) => (
            <li key={r.id} className="item">
              <div>
                <p><Who id={r.player}>Ταξί {r.licence}</Who>{many && `, ${SIGNS[r.city as Id]?.is || r.city}`}, {at(r.at, { day: 'numeric', month: 'short', ...CLOCK })}. {r.until ? (r.counts ? `Χωρίς ταξί ${r.until > now ? 'ως' : 'μέχρι'} ${at(r.until, { day: 'numeric', month: 'short', ...CLOCK })}.` : 'Το πήρατε πίσω.') : 'Μόνο δοκιμή: συνέχισε να οδηγεί.'}</p>
                <p className="soft">{r.hits.map((h) => `${at(h.at, { ...CLOCK, second: '2-digit' })} στο ταξί ${h.licence}, ${HOW[h.why] || h.why}, ${Math.round(h.force * 3.6)} χλμ/ώ`).join(' · ')}</p>
              </div>
              {r.counts && <Only><form action={unpark}><input type="hidden" name="id" value={r.id} /><button className="plain">{r.until && r.until > now ? 'Δώστε του πίσω το ταξί' : 'Να μη μετράει'}</button></form></Only>}
            </li>
          ))}</ul>}
        </section>
        <section className="c4">
          <header><h2>Τι γίνεται με αυτούς</h2><span className="soft">{IS[ramming]}</span></header>
          <div className="stack">
            <p>Δύο ταξί που συγκρούονται τρεις φορές σε τρία λεπτά περνάνε για 10 λεπτά το ένα μέσα από το άλλο, όποιος κι αν φταίει.</p>
            <p>Όποιος φταίει ξανά και ξανά παίρνει πρώτα προειδοποίηση, και αν συνεχίσει μένει χωρίς ταξί: {STEPS[0].is} την πρώτη φορά, {STEPS[1].is} τη δεύτερη μέσα σε {SPAN} μέρες, {STEPS[2].is} κάθε επόμενη. Δεν μετράνε όσοι φρέναραν, οι ελαφριές συγκρούσεις, όσες γίνονται σε φανάρι ή διασταύρωση, και οι φίλοι μεταξύ τους.</p>
            <p className="soft">Στη δοκιμή τα ταξί περνάνε το ένα μέσα από το άλλο, αλλά κανείς δεν προειδοποιείται και κανείς δεν χάνει το ταξί του. Γράφεται μόνο εδώ ποιος θα το έχανε.</p>
          </div>
          <Only><form action={choose} style={{ marginTop: 16 }}><div className="row">{([['on', 'Ενεργοποίηση'], ['watch', 'Μόνο δοκιμή'], ['off', 'Απενεργοποίηση']] as const).filter(([to]) => to !== ramming).map(([to, is]) => <button key={to} name="to" value={to} className={to === 'on' ? 'go' : 'plain'}>{is}</button>)}</div></form></Only>
        </section>
      </div>
    </>
  );
}
