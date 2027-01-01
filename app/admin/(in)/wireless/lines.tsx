// What drivers said on the wireless, a line each: for every page that shows some of it.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { found } from '@/lib/find';
import { KEEP, SURE, type Talk } from '@/lib/moderate';
import { DAILY, ENOUGH, type Outcome } from '@/lib/thanks';
import { BASE } from '@/src/game/wire.js';
import { forgive, mark as correct } from '../../actions';
import { Only } from '../only';
import { Who } from '../player';
import { CLOCK, at } from '../say';
import { KIND } from '../words';
import { Play } from './play';
import { around } from './to';
import { Way } from './way';

const CAME: Record<Outcome, string> = { sent: 'Πήρε ευχαριστώ', soon: 'Σαν ταρίφας, αλλά είχε πάρει ευχαριστώ πριν από λίγο', most: `Σαν ταρίφας, αλλά είχε πάρει ήδη ${DAILY} σήμερα`, bare: 'Σαν ταρίφας, αλλά δεν είπε κάτι συγκεκριμένο', told: 'Είπε πρώτος τι γίνεται στον δρόμο, και πήρε ένα αστέρι' };
export const when = (t: number) => at(t, { day: 'numeric', month: 'short', ...CLOCK });

/** What Jev made of a line, and a button for when it was wrong. all: these are the lines to go through, so the button is there without a mouse on it. */
function Role({ t, all }: { t: Talk; all?: boolean }) {
  return (
    <span className={all ? 'role all' : 'role'}>
      {t.thanks && (t.thanks === 'sent' || t.thanks === 'told' ? <b>★ {CAME[t.thanks]}</b> : <span title={CAME[t.thanks]} aria-label={CAME[t.thanks]}>★</span>)}{t.amiss && <span>Σημειωμένο λάθος</span>}
      <Only><form action={correct}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="to" value={t.amiss ? 'off' : 'on'} /><button>{t.amiss ? 'Τελικά σωστό' : t.thanks && t.thanks !== 'bare' ? 'Λάθος' : 'Λάθος, μιλάει σαν ταρίφας'}</button></form></Only>
    </span>
  );
}

/** Something that somebody said, on one line. The time leads to what was said around it, the number of the cab to the player, and from there to all that they said. An admin has neither. dated: they do not stand in the order of time, so each says its day. brief: without what Jev made of it. town: the city's name, where lines of several stand together. */
export function Line({ t, q = '', here, apart, all, brief, town, dated, children }: { t: Talk; dated?: boolean; q?: string; here?: boolean; apart?: boolean; all?: boolean; brief?: boolean; town?: string; children?: ReactNode }) {
  return (
    <li id={here ? 'here' : undefined} className={['line', t.strike && t.counts && 'struck', here && 'here', apart && 'apart'].filter(Boolean).join(' ')} data-city={t.city}>
      <Link className="time" href={around(t)} title="Τι ειπώθηκε πριν και μετά">{children || dated ? when(t.at) : <>{at(t.at, CLOCK)}<span>{at(t.at, { second: 'numeric' }).padStart(3, ':0')}</span></>}</Link>
      {town && <span className="sign">{town}</span>}
      <Way n={t.channel} />
      {t.player ? <Who id={t.player} licence={t.licence!} /> : <span className="plate base">{BASE}</span>}
      <div className="words">
        {t.text ? <span className="text">{found(t.text, q).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s))}</span> : <span className="soft">{t.trouble ? `Δεν γράφτηκε: ${t.trouble}` : t.taped ? 'Χωρίς λόγια, μόνο ήχος.' : `Το κείμενο και η κουβέντα έχουν σβηστεί, κρατιούνται ${KEEP} ώρες.`}</span>}
        {t.text && t.trouble && <span className="soft"> Χωρίς απόφαση: {t.trouble}</span>}
        {t.text && t.doubt != null && <span className={t.doubt >= SURE ? 'doubt sure' : 'doubt'} title="Τι λέει μόνο το Jev, από 0 ως 1. Κάνει συχνά λάθος, οπότε διαβάστε τη γραμμή.">Μοιάζει με επίθεση {t.doubt.toLocaleString('el', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
        {t.strike ? <span className="why"><b>{KIND[t.strike]}</b> {t.why}{!t.counts && t.strike !== 'young' && ' Δεν μετράει.'}</span> : t.why && <span className="soft"> {t.why}</span>}
        {t.beside && <span className="beside" title="Μπορεί να είναι ο ίδιος με άλλον browser, αλλά και κάποιος από το ίδιο σπίτι. Δεν τον κόβει τίποτα αυτόματα.">Ίδια σύνδεση με <Who id={t.beside.player}>{t.beside.licence ? `το ταξί ${t.beside.licence}` : 'παίκτη'}</Who>, που του κόπηκε ο ασύρματος στις {at(t.beside.at, CLOCK)}</span>}
        {brief ? (t.thanks === 'sent' || t.thanks === 'told') && <span className="role"><b>★ {CAME[t.thanks]}</b></span> : (t.thanks || t.amiss || (all && t.role !== null)) && <Role t={t} all={all} />}
        {t.taped && <Only><Play of={`line=${t.id}`} /></Only>}
        {children}
      </div>
      {!brief && <span className="secs">{t.role !== null && <span className={t.thanks ? 'score yes' : 'score'} title={`Πόσο μιλάει σαν ταρίφας, από 0 ως 1. Μετράει από ${ENOUGH.toLocaleString('el')}`}>{t.role.toLocaleString('el', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}<span className="long">{Math.max(1, Math.round(t.secs))}″</span></span>}
    </li>
  );
}

/** Strikes, each with which one of theirs it was, the way to what was said around it, and the button that takes it back. town: says in which city each was, where there is more than one. */
export const Strikes = ({ list, town }: { list: (Talk & { nth: number; off: string })[]; town?: (id: string) => string }) => (
  <ul className="log strikes">{list.map((t) => (
    <Line key={t.id} t={t}>
      <span className="act">
        {t.nth > 0 && <span className="soft">{t.nth}η, {t.off}</span>}{town && <span className="soft">{town(t.city)}</span>}
        {t.text && <Link href={around(t)}>Η κουβέντα</Link>}
        {t.counts && <Only><form action={forgive}><input type="hidden" name="id" value={t.id} /><button>Πάρτε την πίσω</button></form></Only>}
      </span>
    </Line>
  ))}</ul>
);
