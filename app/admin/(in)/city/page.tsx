import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { state } from '@/lib/city';
import { KINDS, holders } from '@/lib/codes';
import { MOST, settled } from '@/lib/settings';
import { guesses } from '@/lib/stats';
import { wireless } from '../../actions';
import { Fresh, Licences } from './forms';
import { type Cabbie, City } from './map';

export const metadata: Metadata = { title: 'Πόλη' };

export default async function Page() {
  await requireAdmin();
  const [{ licences, radio }, city, eta] = await Promise.all([settled(), state(), guesses()]), usual = city?.drivers.filter((d) => !d.paid).length || 0, extra = (city?.drivers.length || 0) - usual;
  const has = await holders(city?.drivers.map((d) => d.id) || []), cabs = (city?.drivers || []).map((d): Cabbie => {
    const h = has.get(d.id), now = h?.now;
    return { ...d, bought: h?.bought || 0, pass: now ? { paid: now.kind === 'paid', kind: KINDS[now.kind], name: now.name, fine: now.fine, until: now.until } : null };
  });
  return (
    <>
      <div className="head">
        <h1>Πόλη</h1>
        <p className={city?.drivers.length ? 'live' : 'live none'} role="status">{!city ? 'Ο διακομιστής της πόλης δεν απαντάει' : `Οδηγούν δωρεάν ${usual} από ${city.licences}${extra ? `, και ${extra} με κωδικό` : ''}, περιμένουν ${city.waiting}`}</p>
      </div>
      <div className="forms">
        <Licences now={licences} most={MOST} right={eta} />
        <form className="form" action={wireless}>
          <h2>Ασύρματος <span className="soft">{radio ? 'ανοιχτός' : 'κλειστός'}</span></h2>
          <p className="soft">{radio ? 'Οι οδηγοί μιλούν μεταξύ τους με τη φωνή τους, ένας κάθε φορά. Τους ακούν και όσοι περιμένουν στην ουρά ή τον ανοίξουν από την αρχική σελίδα, κι εσείς με το κουμπί κάτω δεξιά. Όποιον βάλουν τρεις σε σίγαση, δεν μιλάει για 10 λεπτά. Αν τον κλείσετε, κόβεται αμέσως σε όλους.' : 'Οι οδηγοί θα μπορούν να μιλούν μεταξύ τους με τη φωνή τους, και θα τους ακούν και όσοι περιμένουν στην ουρά ή τον ανοίξουν από την αρχική σελίδα. Όσο είναι κλειστός δεν αναφέρεται πουθενά στο παιχνίδι.'}</p>
          <input type="hidden" name="to" value={radio ? 'off' : 'on'} />
          <button className={radio ? 'plain' : 'go'}>{radio ? 'Κλείστε τον' : 'Ανοίξτε τον'}</button>
        </form>
      </div>
      <City drivers={cabs} radio={!!radio} />
      <Fresh />
    </>
  );
}
