'use client';
import { useActionState } from 'react';
import type { Told } from '../../../actions';
import { nameRelease } from '../../../actions';

type Typed = { version?: string; url?: string; news?: string; lowest?: string | null; unchecked?: boolean };
type Now = { told: Told; was?: Typed; n: number };

/** Another version of one app, or other words for this one. When something is wrong what was typed stays in the form, which React would empty. */
export function Name({ app, is }: { app: string; is?: Typed }) {
  const [{ told, was, n }, act, busy] = useActionState(async ({ n }: Now, f: FormData): Promise<Now> => {
    const told = await nameRelease(null, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' })), text = (k: string) => String(f.get(k) || '');
    return { told, was: { version: text('version'), url: text('url'), news: text('news'), lowest: text('lowest'), unchecked: f.get('unchecked') === 'on' }, n: n + 1 };
  }, { told: null, was: is, n: 0 } as Now);
  return (
    <form className="form" action={act} key={n}>
      <input type="hidden" name="app" value={app} />
      <label>Νεότερη έκδοση <span>Όπως τη γράφει το πακέτο.</span><input name="version" required maxLength={14} placeholder="0.2.0" defaultValue={was?.version} style={{ maxWidth: 160 }} /></label>
      <label>Από πού κατεβαίνει <span>Το αρχείο ή η σελίδα στο store, με https.</span><input name="url" type="url" required maxLength={1000} placeholder="https://…" defaultValue={was?.url} /></label>
      <label>Τι νέο έχει <span>Μία ή δύο γραμμές. Το διαβάζει όποιος έχει παλιότερη. Μπορεί να μείνει κενό.</span><textarea name="news" rows={2} maxLength={200} defaultValue={was?.news} /></label>
      <label>Η παλιότερη που παίζει <span>Όποιος έχει παλιότερη από αυτή βλέπει μόνο το κουμπί για τη νέα. Κενό: παίζουν όλες.</span><input name="lowest" maxLength={14} defaultValue={was?.lowest || ''} style={{ maxWidth: 160 }} /></label>
      {app === 'mac' && <label className="check"><input type="checkbox" name="unchecked" defaultChecked={was?.unchecked} />Δεν την έχει ελέγξει η Apple<span>Το /app εξηγεί πώς ανοίγει την πρώτη φορά. Βγάλτε το μόλις το αρχείο έχει περάσει τον έλεγχο.</span></label>}
      <label className="check"><input type="checkbox" name="sure" />Ναι, να μην παίζουν οι παλιότερες<span>Χρειάζεται μόνο όταν ανεβάζετε την παλιότερη που παίζει.</span></label>
      <div className="act"><button className="go" disabled={busy}>Αποθηκεύστε</button></div>
      <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>
    </form>
  );
}
