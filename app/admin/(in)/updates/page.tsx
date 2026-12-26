import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { type Id, built } from '@/lib/city';
import { everyUpdate, html, type Update } from '@/lib/updates';
import { SIGNS } from '@/src/cities/signs.js';
import { dropUpdate, pinUpdate, sendUpdate } from '../../actions';
import { Head } from '../head';
import { Sure } from '../stories/sure';
import { type Towns, Write } from './forms';

export const metadata: Metadata = { title: 'Νέα του παιχνιδιού' };

const when = (t: Date) => t.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
/** As the form wants it, in Athens: 2026-12-25T12:00 */
const typed = (t: Date | null) => t?.toLocaleString('sv', { timeZone: 'Europe/Athens' }).slice(0, 16).replace(' ', 'T');

function Item({ u, towns }: { u: Update; towns: Towns }) {
  const later = !!u.at && +u.at > Date.now();
  return (
    <li id={u.id} className={'item' + (u.at && !later ? '' : ' off')}>
      <div>
        <p className="q">{u.title}</p>
        <div className="told" dangerouslySetInnerHTML={{ __html: html(u.text) }} />
        <p className="soft small">{[u.city && `Μόνο ${SIGNS[u.city as Id].is}${u.past ? ', οι παλιοί' : ''}`, u.pinned && 'Καρφιτσωμένο', !u.at ? 'Πρόχειρο' : later ? `Θα βγει ${when(u.at)}` : when(u.at), u.reload && 'χρειάζεται ανανέωση της σελίδας'].filter(Boolean).join(', ')}</p>
      </div>
      <div className="act">
        <form action={sendUpdate}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="to" value={u.at && !later ? 'off' : 'on'} /><button className="plain">{!u.at ? 'Δημοσιεύστε το' : later ? 'Δημοσιεύστε το τώρα' : 'Βγάλτε το'}</button></form>
        {!u.city && <form action={pinUpdate}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="to" value={u.pinned ? 'off' : 'on'} /><button className="plain">{u.pinned ? 'Ξεκαρφιτσώστε το' : 'Καρφιτσώστε το'}</button></form>}
        <form action={dropUpdate}><input type="hidden" name="id" value={u.id} /><Sure ask={`Να σβηστεί οριστικά το «${u.title}»;`}>Σβήστε το</Sure></form>
      </div>
      <details><summary>Διορθώστε το</summary><Write key={`${typed(u.at)} ${u.city} ${u.past}`} towns={towns} u={{ id: u.id, title: u.title, text: u.text, reload: u.reload, at: typed(u.at), city: `${u.city || ''}${u.past ? ' past' : ''}` }} /></details>
    </li>
  );
}

export default async function Page() {
  await requireAdmin();
  const all = await everyUpdate(), towns = built().map((id) => ({ id, is: SIGNS[id].is }));
  return (
    <>
      <Head title="Περιεχόμενο" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Μπαίνουν στη σελίδα <a href="/nea" target="_blank">/nea</a>, και το τελευταίο στην αρχική, ή αυτό που καρφιτσώσατε. Όποιος οδηγεί ή περιμένει στην ουρά, σε όλες τις πόλεις ή μόνο σε εκείνη που διαλέξατε, βλέπει τον τίτλο μέσα σε δευτερόλεπτα, και με πελάτη στο ταξί. Όποιος λείπει τον βλέπει όταν ξαναπαίξει, ως μία εβδομάδα μετά. Αν είναι προειδοποίηση, π.χ. ότι κλείνουμε για λίγο, βγάλτε την μόλις περάσει.</p>
      <Write towns={towns} />
      {all.length > 0 && <section><ul className="list">{all.map((u) => <Item key={u.id} u={u} towns={towns} />)}</ul></section>}
    </>
  );
}
