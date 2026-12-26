'use client';
import { useActionState } from 'react';
import { saveUpdate, type Told } from '../../actions';

const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;
type Typed = { id?: string; title?: string; text?: string; reload?: boolean; at?: string; city?: string };
/** The cities that there are, if there is more than one. */
export type Towns = { id: string; is: string }[];
type Now = { told: Told; was?: Typed; n: number };

/** A new one, or other words for one that is there. When something is wrong what was typed stays in the form, which React would empty. */
export function Write({ u, towns }: { u?: Typed; towns: Towns }) {
  const [{ told, was, n }, act, busy] = useActionState(async ({ n }: Now, f: FormData): Promise<Now> => {
    const told = await saveUpdate(null, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' })), text = (k: string) => String(f.get(k) || '');
    return { told, was: told?.error || u ? { id: u?.id, title: text('title'), text: text('text'), reload: f.get('reload') === 'on', at: text('at'), city: text('city') } : undefined, n: n + 1 };
  }, { told: null, was: u, n: 0 } as Now);
  return (
    <form className="form" action={act} key={n}>
      {!u && <h2>Γράψτε ένα</h2>}
      {u && <input type="hidden" name="id" value={u.id} />}
      <label>Τίτλος <span>Τι έγινε, σε μία γραμμή. Αυτόν βλέπουν στην αρχική και μέσα στο παιχνίδι.</span><input name="title" maxLength={60} required defaultValue={was?.title} placeholder="Άνοιξαν τα νότια προάστια" /></label>
      <label>Κείμενο <span>Σύντομο, λίγες μικρές προτάσεις. Σύνδεσμος: [λέξεις](https://…), ή σκέτη η διεύθυνση.</span><textarea name="text" maxLength={500} rows={3} defaultValue={was?.text} /></label>
      {towns.length > 1 && <label>Για ποιους <span>Μιας πόλης το βλέπουν όσοι οδηγούν ή περιμένουν εκεί, και όσοι οδήγησαν εκεί την τελευταία εβδομάδα, όπου κι αν είναι τώρα. Μόνο οι παλιοί: όχι όποιος πάει εκεί πρώτη φορά αφού βγει. Στην αρχική δεν μπαίνει.</span><select name="city" defaultValue={was?.city || ''} style={{ maxWidth: 320 }}><option value="">Για όλους</option>{towns.flatMap((t) => [<option key={t.id} value={t.id}>Μόνο {t.is}</option>, <option key={t.id + ' past'} value={t.id + ' past'}>Μόνο {t.is}, οι παλιοί</option>])}</select></label>}
      <label className="check"><input type="checkbox" name="reload" defaultChecked={was?.reload} />Χρειάζεται ανανέωση της σελίδας<span>Όποιος έχει ήδη ανοιχτό το παιχνίδι βλέπει και κουμπί που την ανανεώνει. Η βάρδια του μένει.</span></label>
      <label>Πότε <span>Κενό: μόλις το δημοσιεύσετε. Με ώρα που δεν ήρθε ακόμα βγαίνει μόνο του. Ώρα Αθήνας.</span><input name="at" type="datetime-local" defaultValue={was?.at} style={{ maxWidth: 240 }} /></label>
      <div className="act">
        {u ? <button className="go" disabled={busy}>Αποθηκεύστε</button> : <><button className="go" name="to" value="on" disabled={busy}>Δημοσιεύστε το</button><button className="plain" name="to" value="off" disabled={busy}>Κρατήστε το πρόχειρο</button></>}
      </div>
      <Says told={told} />
    </form>
  );
}
