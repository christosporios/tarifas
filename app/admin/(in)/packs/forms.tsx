'use client';
import { useActionState } from 'react';
import { packUp, savePack, type Told } from '../../actions';
import { useEdits } from '../only';

const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;
export type Fields = { id: string; name: string; link: string; small: string; adults: boolean; starts: string; ends: string; share: number | null };

type Typed = { [k in keyof Fields]?: Fields[k] | string };
type Now = { told: Told; was?: Typed; n: number };
/** A new one, or other settings for one that is there. When something is wrong what was typed stays in the form, which React would empty. */
export function Settings({ pack, passengers }: { pack?: Fields; passengers: boolean }) {
  const [{ told, was, n }, act, busy] = useActionState(async ({ n }: Now, f: FormData): Promise<Now> => {
    const told = await savePack(null, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' })), text = (k: string) => String(f.get(k) || '');
    return { told, was: told?.error ? { name: text('name'), link: text('link'), small: text('small'), adults: f.get('adults') === 'on', starts: text('starts'), ends: text('ends'), share: text('share') } : undefined, n: n + 1 };
  }, { told: null, n: 0 }), p: Typed | undefined = was || pack;
  return (
    <form className="form" action={act} key={n + JSON.stringify(pack)}>{/* somebody else may have changed it meanwhile */}
      {!pack && <h2>Νέο πακέτο</h2>}
      {pack && <input type="hidden" name="id" value={pack.id} />}
      <label>Διαφημιζόμενος <span>Το όνομα του πελάτη. Το βλέπουν κι οι παίκτες όσο ο ειδικός επιβάτης είναι στο ταξί.</span><input name="name" defaultValue={p?.name} maxLength={60} required /></label>
      <div className="row">
        <label>Αρχή <span>Ώρα Ελλάδας. Κενό: μόλις το ανοίξετε.</span><input name="starts" type="datetime-local" defaultValue={p?.starts} /></label>
        <label>Τέλος <span>Κενό: ώσπου να το κλείσετε.</span><input name="ends" type="datetime-local" defaultValue={p?.ends} /></label>
      </div>
      <label>Στάσεις λεωφορείων, % <span>Σε πόσες από όλες τις στάσεις μπαίνουν οι αφίσες του. Κενό: παίρνουν σειρά με τις άλλες.</span><input name="share" type="number" min={1} max={100} step={1} inputMode="numeric" defaultValue={p?.share ?? ''} style={{ maxWidth: 110 }} /></label>
      {(passengers || p?.link || p?.small || p?.adults) && <fieldset className="form">
        <legend>Μόνο για τον ειδικό επιβάτη</legend>
        <label>Σύνδεσμος <span>Ο παίκτης τον βλέπει και τον ανοίγει όσο ο επιβάτης είναι στο ταξί. Κάθε σποτ έχει δικό του σύνδεσμο.</span><input name="link" inputMode="url" autoCapitalize="off" spellCheck={false} placeholder="althyna.com" defaultValue={p?.link} maxLength={300} /></label>
        <label>Ψιλά γράμματα <span>Μια μικρή γραμμή κάτω από τον σύνδεσμο, π.χ. μια προειδοποίηση που ζητάει ο νόμος.</span><input name="small" defaultValue={p?.small} maxLength={90} /></label>
        <Adults on={!!p?.adults} />
        <input type="hidden" name="adults" value="off" />{/* after the box: the first of a name counts */}
      </fieldset>}
      <button className="go" disabled={busy}>{busy ? 'Αποθηκεύεται…' : pack ? 'Αποθηκεύστε' : 'Φτιάξτε το πακέτο'}</button>
      <Says told={told} />
    </form>
  );
}
const Adults = ({ on }: { on?: boolean }) => <label className="check"><input type="checkbox" name="adults" value="on" defaultChecked={on} />Να μπαίνει μόνο σε παίκτες που έχουν δηλώσει 18+ στον ασύρματο</label>;

/** What the switch beside it says, in a word. */
export const Lit = ({ on, children }: { on: boolean; children: React.ReactNode }) => <span className="lit"><span aria-hidden="true">{on ? 'Ανοιχτό' : 'Κλειστό'}</span>{children}</span>;
/** One setting that is on or off. */
export function Turn({ id, what, on, name }: { id: string; what: 'on' | 'shared'; on: boolean; name: string }) {
  const edits = useEdits(), [told, act, busy] = useActionState(savePack, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name={what} value={on ? 'off' : 'on'} />
      <button className="switch" role="switch" aria-checked={on} aria-label={name} disabled={!edits || busy} />
      {told?.error && <Says told={told} />}
    </form>
  );
}
/** Out of its package, or with `pack` into that one. */
export function Move({ what, id, pack = '', children }: { what: 'poster' | 'radio' | 'guest'; id: string; pack?: string; children: React.ReactNode }) {
  const [told, act, busy] = useActionState(packUp, null);
  return (
    <form action={act}>
      <input type="hidden" name="what" value={what} /><input type="hidden" name="id" value={id} /><input type="hidden" name="pack" value={pack} />
      <button className="plain" disabled={busy}>{children}</button>
      {told?.error && <Says told={told} />}
    </form>
  );
}
/** One that is there already, from a list. */
export function Pick({ what, pack, label, from }: { what: 'poster' | 'radio' | 'guest'; pack: string; label: string; from: { id: string; name: string }[] }) {
  const [told, act, busy] = useActionState(packUp, null);
  return from.length > 0 && (
    <form className="form" action={act}>
      <input type="hidden" name="what" value={what} /><input type="hidden" name="pack" value={pack} />
      <div className="row"><label>{label}<select name="id">{from.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label><button className="plain" disabled={busy}>Προσθέστε</button></div>
      {told?.error && <Says told={told} />}
    </form>
  );
}
