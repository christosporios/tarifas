import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Fragment } from 'react';
import { requireAdmin } from '@/lib/admin';
import { built, cityOf } from '@/lib/city';
import { moment } from '@/lib/crowd';
import { KEEP, ONLY, type Look, transcript, wireless } from '@/lib/moderate';
import { SIGNS } from '@/src/cities/signs.js';
import { Fresh } from '../../fresh';
import { Head } from '../../head';
import { at } from '../../say';
import { Line, one, to, when } from '../lines';

export const metadata: Metadata = { title: 'Τι ειπώθηκε στον ασύρματο' };
const WHICH: Record<NonNullable<Look['only']>, string> = { strikes: 'Με προειδοποίηση', unchecked: 'Χωρίς έλεγχο', thanked: 'Με ευχαριστώ', in_role: 'Σαν ταρίφες', not_in_role: 'Όχι σαν ταρίφες', marked_wrong: 'Σημειωμένα λάθος' };
const day = (t: number) => at(t, { weekday: 'long', day: 'numeric', month: 'long' }), PAUSE = 5 * 60e3; // after so long it is another conversation

/** All that the drivers said in the last 48 hours, in every city or in one: by word, by kind, by player, or around a moment. */
export default async function Page({ searchParams }: PageProps<'/admin/wireless/said'>) {
  await requireAdmin();
  const p = await searchParams, asked = one(p.player), player = /^[\da-f-]{36}$/.test(asked) ? asked : '', page = Math.max(0, Math.floor(+one(p.page)) || 0), q = one(p.q).trim().slice(0, 80), on = one(p.on);
  const ids = built(), city = ids.length > 1 && ids.includes(cityOf(one(p.city))) && one(p.city) ? cityOf(one(p.city)) : '', only = ONLY.find((o) => o === one(p.only)), look = { q, only: only || '', player, city };
  if (p.time !== undefined) redirect(to({ ...look, at: moment(one(p.time)) || 0 })); // from the form, which cannot say it in any other way
  const then = +one(p.at) > 0 && +one(p.at) < 1e14 ? +one(p.at) : undefined, gone = then !== undefined && then < Date.now() - KEEP * 3600e3;
  const [w, log] = await Promise.all([wireless(), transcript({ city: city || undefined, player, text: q, only, at: then, page })]), said = log.talks, looking = !!(q || only || player);
  const cut = !then || gone || said.some((t) => t.id === on) ? -1 : said.filter((t) => t.at <= then).length, mark = then && <li id="here" className="day here">{when(then)}</li>; // where that moment lies between the lines
  const local = (t: number) => new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16).replace(' ', 'T'), taxi = player && said.find((t) => t.player === player)?.licence;
  return (
    <>
      {w.on && !page && !then && <Fresh every={10} from={Date.now()} />}
      <Head title="Ασύρματος" />
      <section id="log">
        <header><h2>Τι ειπώθηκε</h2><span className="soft">τις τελευταίες {KEEP} ώρες{!w.on && ', και γράφεται μόνο όσο ο έλεγχος με AI είναι ενεργός'}</span></header>
        <Form className="look" action="/admin/wireless/said" scroll={false} key={JSON.stringify([look, then])}>
          <input type="search" name="q" defaultValue={q} placeholder="Λέξεις" aria-label="Λέξεις" />
          {ids.length > 1 && <select name="city" defaultValue={city} aria-label="Πόλη"><option value="">Όλες οι πόλεις</option>{ids.map((id) => <option key={id} value={id}>{SIGNS[id].is}</option>)}</select>}
          <select name="only" defaultValue={only || ''} aria-label="Ποιες γραμμές"><option value="">Όλα</option>{ONLY.map((o) => <option key={o} value={o}>{WHICH[o]}</option>)}</select>
          <label>Στις <input type="datetime-local" name="time" defaultValue={then ? local(then) : ''} /></label>
          {player && <input type="hidden" name="player" value={player} />}
          <button className="plain">Βρες</button>
        </Form>
        <p className="soft small" role="status">
          {then ? `Γύρω από ${when(then)}, με τη σειρά που ειπώθηκαν` : log.of === 1 ? 'Μία γραμμή' : `${log.of} γραμμές, οι τελευταίες πρώτες`}{player && `, μόνο ${taxi ? `το ταξί ${taxi}` : 'ένας παίκτης'}`}{city && `, ${SIGNS[city].is}`}.
          {(looking || then || page > 0 || city) && <> <Link href="/admin/wireless/said#log">Δείξτε όλα</Link></>}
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
              <Line t={t} q={q} here={t.id === on} apart={next && !looking && Math.abs(t.at - last.at) > PAUSE} all={only === 'not_in_role'} town={ids.length > 1 && !city ? SIGNS[cityOf(t.city)].is : undefined} />
            </Fragment>
          );
        })}{said.length > 0 && cut === said.length && mark}</ul>
        {then ? log.later && <p className="more"><Link href={to({ ...look, at: said[said.length - 1].at })}>Πιο μετά</Link></p>
          : (log.later || log.sooner) && <nav className="pick">{log.later && <Link href={to({ ...look, page: page - 1 })}>Νεότερα</Link>}{log.sooner && <Link href={to({ ...look, page: page + 1 })}>Παλιότερα</Link>}</nav>}
      </section>
    </>
  );
}
