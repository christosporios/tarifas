import type { Metadata } from 'next';
import Link from 'next/link';
import type { prompts } from '@/db/schema';
import { requireReader } from '@/lib/admin';
import { maps } from '@/lib/city';
import { everyQuestion, newsroom } from '@/lib/panel';
import type { heard } from '@/lib/spoken';
import type { Asked } from '@/lib/stats';
import { SIGNS, where } from '@/src/cities/signs.js';
import { voices as whoSays } from '@/src/game/cast.js';
import { MOMENTS } from '@/src/game/moments.js';
import { drop, turn } from '../../actions';
import { Head } from '../head';
import { Hear } from '../hear';
import { Only } from '../only';
import { Add, type At, Edit, Invent } from './forms';
import { News } from './news';

export const metadata: Metadata = { title: 'Ερωτήσεις' };
export const maxDuration = 180; // reading the news and writing new ones takes a while

type Prompt = typeof prompts.$inferSelect;
const FROM = { game: '', ai: 'από AI', own: 'δική σας', news: '' };

function Item({ p, at, s, voices }: { p: Prompt; at: At; s?: Asked; voices: Awaited<ReturnType<typeof heard>>[number] }) {
  const facts = [FROM[p.source], at.many && p.city && `μόνο ${where(at.id)}`, p.status === 'on' && voices.length < whoSays(p).length && 'δεν έχει ηχογραφηθεί ακόμα', p.moment !== 'any' && MOMENTS[p.moment as keyof typeof MOMENTS]?.el.toLocaleLowerCase('el'), p.old && 'μόνο από μεγάλους', s && `ειπώθηκε ${s.asked === 1 ? '1 φορά' : s.asked + ' φορές'}`, !!s?.answered && `απαντήθηκε στις ${s.answered}`, s?.score != null && `μέση ιστορία ×${s.score.toLocaleString('el', { maximumFractionDigits: 1 })}`].filter(Boolean);
  const draft = p.status === 'draft', on = p.status === 'on';
  return (
    <li className={'item' + (p.status === 'off' ? ' off' : '')}>
      <div>
        <p className="q">{p.tourist ? p.en : p.el}</p>
        {p.tourist && <p className="soft">{p.el}</p>}
        {p.startEl && <p className="soft">Για αρχή: «{p.tourist ? p.startEn || p.startEl : p.startEl}»</p>}
        {facts.length > 0 && <p className="soft small">{facts.join(', ')}{!!s?.answered && <> <Link href={`/admin/stories?prompt=${encodeURIComponent(p.id)}`}>Οι ιστορίες</Link></>}</p>}
      </div>
      <div className="act">
        <Hear voices={voices} />
        <Only>
          <form action={turn}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value={on ? 'off' : 'on'} /><button className="plain">{on ? 'Βγάλτε την' : 'Βάλτε την στο παιχνίδι'}</button></form>
          {p.source !== 'game' && !on && <form action={drop}><input type="hidden" name="id" value={p.id} /><button className="plain danger">{draft ? 'Πετάξτε την' : 'Σβήστε την'}</button></form>}
        </Only>
      </div>
      <Only><details><summary>Διορθώστε την</summary><Edit p={p} at={at} /></details></Only>
    </li>
  );
}

/** ?city: whose questions, where there is more than one city: those of every city and its own. */
export default async function Page({ searchParams }: PageProps<'/admin/questions'>) {
  await requireReader();
  const ids = maps(), said = (await searchParams).city, id = ids.find((i) => i === said) || ids[0], at: At = { id, is: SIGNS[id].is, many: ids.length > 1 };
  const [{ all, does, voices, bad }, news] = await Promise.all([everyQuestion(id), newsroom()]), of = (f: (p: Prompt) => boolean) => all.filter(f), score = (p: Prompt) => does.get(p.id)?.score ?? -1;
  const group = (name: string, list: Prompt[], sub?: string) => list.length > 0 && (
    <section>
      <h2>{name} <span className="soft">{list.length}</span></h2>
      {sub && <p className="soft">{sub}</p>}
      <ul className="list" style={{ marginTop: 12 }}>{list.map((p) => <Item key={p.id} p={p} at={at} s={does.get(p.id)} voices={voices.get(p.id)!} />)}</ul>
    </section>
  );
  return (
    <>
      <Head title="Κουβέντες">{at.many && <nav className="pick" aria-label="Πόλη">{ids.map((i) => <Link key={i} href={`/admin/questions?city=${i}`} aria-current={i === id ? 'true' : undefined}>{SIGNS[i].is}</Link>)}</nav>}</Head>
      <p className="soft" style={{ maxWidth: '86ch' }}>Με αυτές ανοίγουν κουβέντα οι πελάτες. Όποιος παίζει χωρίς κουβέντα ακούει μία σε κάθε κούρσα. Οι αλλαγές φτάνουν στους παίκτες σε ένα λεπτό, όταν ανοίξουν το παιχνίδι.{bad && ` Κάποιες δεν ηχογραφήθηκαν (${bad}). Ξαναδοκιμάζει μόνο του σε μία ώρα.`}{at.many && ` Εδώ όσες ακούγονται στην πόλη ${at.is}: οι κοινές και οι δικές της.`}</p>
      {group('Περιμένουν να τις διαβάσετε', of((p) => p.status === 'draft'))}
      <Only><div className="forms"><Invent at={at} /><Add at={at} /></div></Only>
      <News {...news} />
      {group('Στο παιχνίδι', of((p) => p.status === 'on' && !p.tourist).sort((a, b) => score(b) - score(a)), 'Πρώτες όσες βγάζουν τις καλύτερες ιστορίες.')}
      {group('Στο παιχνίδι, από τουρίστες', of((p) => p.status === 'on' && p.tourist).sort((a, b) => score(b) - score(a)), 'Οι τουρίστες μιλάνε αγγλικά. Τα ελληνικά φαίνονται από κάτω, σαν υπότιτλοι.')}
      {group('Εκτός παιχνιδιού', of((p) => p.status === 'off'))}
    </>
  );
}
