import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { ADD, RESOURCE, connected, type Connection } from '@/lib/connect';
import { unplug } from '../../actions';
import { Copy } from '../codes/forms';
import { Head } from '../head';
import { Sure } from '../stories/sure';

export const metadata: Metadata = { title: 'Claude' };

const time = (d: Date) => d.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

const Item = ({ c }: { c: Connection }) => (
  <li className="item">
    <div>
      <p className="q">{c.name}</p>
      <p className="soft small">{/^(localhost|127\.0\.0\.1)(:|$)/.test(c.host) ? 'Σε υπολογιστή' : c.host}. Συνδέθηκε {time(c.at)}. {c.used ? `Τελευταία χρήση ${time(c.used)}` : 'Δεν έχει χρησιμοποιηθεί ακόμα'}.</p>
    </div>
    <div className="act"><form action={unplug}><input type="hidden" name="id" value={c.id} /><Sure ask={`Να αποσυνδεθεί το «${c.name}»; Για να ξαναμπεί θα πρέπει να το συνδέσετε πάλι.`}>Αποσύνδεση</Sure></form></div>
  </li>
);

export default async function Page() {
  await requireAdmin();
  const all = await connected();
  return (
    <>
      <Head title="Σύστημα" />
      <p className="soft" style={{ maxWidth: '86ch' }}>Το Claude κάνει ό,τι και ο πίνακας. Συνδέστε το και ζητήστε του με δικά σας λόγια ό,τι κάνετε εδώ: πώς πήγε η εβδομάδα, δέκα κωδικούς για δημοσιογράφους, ποιες ιστορίες άρεσαν, καινούργιες ερωτήσεις.</p>
      <div className="forms">
        <section className="form">
          <p className="take" style={{ marginTop: 0 }}><a className="go" href={ADD} target="_blank" rel="noreferrer">Προσθήκη στο Claude</a></p>
          <p className="soft">Ανοίγει το Claude με το όνομα και τη διεύθυνση συμπληρωμένα. Πατήστε εκεί «Add» και «Connect», και εδώ «Ναι, να συνδεθεί». Από τότε το έχετε και στο κινητό και στον υπολογιστή.</p>
          <p>Αλλιώς βάλτε μόνοι σας αυτή τη διεύθυνση, στο Claude στα Connectors, «Add custom connector»:</p>
          <p className="made" style={{ marginTop: 0 }}><code>{RESOURCE}</code><Copy text={RESOURCE}>Αντιγραφή</Copy></p>
          <details><summary>Για το Claude Code</summary><p className="made"><code>claude mcp add --transport http tarifas {RESOURCE}</code><Copy text={`claude mcp add --transport http tarifas ${RESOURCE}`}>Αντιγραφή</Copy></p><p className="soft small" style={{ marginTop: 8 }}>Μετά γράψτε /mcp και διαλέξτε το.</p></details>
        </section>
        <section>
          <h2>Συνδεδεμένα {all.length > 0 && <span className="soft">{all.length}</span>}</h2>
          {all.length > 0 ? <ul className="list" style={{ marginTop: 12 }}>{all.map((c) => <Item key={c.id} c={c} />)}</ul> : <p className="soft">Κανένα ακόμα.</p>}
          <p className="soft small" style={{ maxWidth: '62ch', marginTop: 12 }}>Η διεύθυνση μόνη της δεν ανοίγει τίποτα: κάθε σύνδεση θέλει τον κωδικό σας και το «ναι» σας. Όποια δεν χρησιμοποιηθεί για 30 μέρες λήγει, και αν αλλάξετε τον κωδικό της διαχείρισης λήγουν όλες.</p>
        </section>
      </div>
      <section>
        <h2>Κατεβάστε τα πάντα</h2>
        <p className="soft" style={{ maxWidth: '76ch' }}>Ένα αρχείο με όλες τις βάρδιες: τι είπαν, πού οδήγησαν, πού κόλλησαν, τι χάλασε. Δώστε το στο Claude για να βελτιώσει το παιχνίδι. Έχει μέσα όσα είπαν οι παίκτες, γι’ αυτό μην το δημοσιεύσετε.</p>
        <p className="take">{([[1, 'Σήμερα'], [7, '7 μέρες'], [30, '30 μέρες'], [0, 'Όλα']] as const).map(([d, name]) => <a key={d} href={`/admin/export?days=${d}`}>{name}</a>)}</p>
      </section>
    </>
  );
}
