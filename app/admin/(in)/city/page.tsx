import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { state, type Driver } from '@/lib/city';
import { sales, testing } from '@/lib/pay';
import { MOST, settled } from '@/lib/settings';
import { guesses } from '@/lib/stats';
import { CENTS, HOURS, MORE, NAME } from '@/src/game/fine.js';
import { lasts } from '@/src/game/lasts.js';
import { expel, finer, silence, wireless } from '../../actions';
import { Sure } from '../stories/sure';
import { Fresh, Licences } from './forms';

export const metadata: Metadata = { title: 'Πόλη' };

function since(ms: number) {
  const m = Math.floor((Date.now() - ms) / 60_000);
  if (m < 1) return 'Μόλις ξεκίνησε';
  return m < 60 ? `Οδηγεί ${m === 1 ? '1 λεπτό' : `${m} λεπτά`}` : `Οδηγεί ${Math.floor(m / 60)} ώ. ${m % 60} λ.`;
}

const euro = (cents: number) => (cents / 100).toLocaleString('el', { style: 'currency', currency: 'EUR' });
const time = (d: Date) => d.toLocaleString('el', { timeZone: 'Europe/Athens', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function Item({ d, radio }: { d: Driver; radio: boolean }) {
  return (
    <li className="item" id={`taxi-${d.licence}`}>
      <div>
        <p className="q">Ταξί {d.licence}{d.paid && ', με κωδικό'}</p>
        <p className="soft small">{since(d.since)}{d.away ? ', έχασε τη σύνδεση' : d.idle ? ', λείπει από το τιμόνι' : ''}{radio && (d.quiet ? ', χωρίς δικαίωμα να μιλάει στον ασύρματο' : d.radio ? ', έχει ανοιχτό τον ασύρματο' : ', έχει κλειστό τον ασύρματο')}</p>
      </div>
      <div className="act">
        {radio && <form action={silence}><input type="hidden" name="id" value={d.id} /><input type="hidden" name="to" value={d.quiet ? 'on' : 'off'} /><button className="plain">{d.quiet ? 'Να ξαναμιλάει στον ασύρματο' : 'Εκτός ασυρμάτου για μία μέρα'}</button></form>}
        <form action={expel}><input type="hidden" name="id" value={d.id} /><Sure ask={`Να χάσει την άδειά του το ταξί ${d.licence}; Μπορεί να ξαναμπεί στην ουρά.`}>Πάρτε την άδεια</Sure></form>
      </div>
    </li>
  );
}

export default async function Page() {
  await requireAdmin();
  const [{ fine, licences, radio }, city, eta, sold] = await Promise.all([settled(), state(), guesses(), sales()]), usual = city?.drivers.filter((d) => !d.paid).length || 0, extra = (city?.drivers.length || 0) - usual;
  return (
    <>
      <div className="head">
        <h1>Η πόλη</h1>
        <p className={city?.drivers.length ? 'live' : 'live none'} role="status">{!city ? 'Ο διακομιστής της πόλης δεν απαντάει' : `Οδηγούν δωρεάν ${usual} από ${city.licences}${extra ? `, και ${extra} με κωδικό` : ''}, περιμένουν ${city.waiting}`}</p>
      </div>
      <div className="forms">
        <Licences now={licences} most={MOST} />
        <form className="form" action={finer}>
          <h2>{NAME} <span className="soft">{fine ? `πουλιέται, ${euro(CENTS)}` : 'δεν πουλιέται'}</span></h2>
          <p className="soft" style={{ maxWidth: '60ch' }}>Το ακριβό πάσο: ό,τι έχει το απλό, για {lasts(HOURS)}. {MORE} {fine ? 'Αν το αποσύρετε, χάνεται αμέσως από το μενού, την ουρά και τους όρους. Όσοι το έχουν το κρατούν.' : 'Τώρα δεν φαίνεται πουθενά. Όσοι το έχουν το κρατούν, και οι κωδικοί που δίνετε εσείς δουλεύουν.'}</p>
          <input type="hidden" name="to" value={fine ? 'off' : 'on'} />
          <button className="go">{fine ? 'Αποσύρετέ το' : 'Βάλτε το σε πώληση'}</button>
        </form>
        <form className="form" action={wireless}>
          <h2>Ασύρματος <span className="soft">{radio ? 'ανοιχτός' : 'κλειστός'}</span></h2>
          <p className="soft" style={{ maxWidth: '60ch' }}>{radio ? 'Οι οδηγοί μιλούν μεταξύ τους με τη φωνή τους, ένας κάθε φορά. Ο καθένας διαλέγει αν τον θέλει. Τους ακούν και όσοι περιμένουν στην ουρά ή τον ανοίξουν από την αρχική σελίδα, χωρίς να μπορούν να μιλήσουν. Όποιον βάλουν τρεις σε σίγαση, δεν μιλάει για 10 λεπτά. Τους ακούτε κι εσείς, με το κουμπί κάτω δεξιά. Αν τον κλείσετε, κόβεται αμέσως σε όλους.' : 'Οι οδηγοί θα μπορούν να μιλούν μεταξύ τους με τη φωνή τους, και θα τους ακούν και όσοι περιμένουν στην ουρά ή τον ανοίξουν από την αρχική σελίδα. Όσο είναι κλειστός δεν αναφέρεται πουθενά στο παιχνίδι.'}</p>
          <input type="hidden" name="to" value={radio ? 'off' : 'on'} />
          <button className="go">{radio ? 'Κλείστε τον' : 'Ανοίξτε τον'}</button>
        </form>
      </div>
      {eta.n > 0 && <p style={{ maxWidth: '60ch' }}>Όσοι περίμεναν βλέπουν σε πόση ώρα θα έχουν ταξί. Τις τελευταίες 30 μέρες βγήκε σωστό {eta.right} {eta.right === 1 ? 'φορά' : 'φορές'} στις {eta.n}.</p>}
      {city && city.drivers.length > 0 && (
        <section>
          <h2>Στον δρόμο <span className="soft">{city.drivers.length}</span></h2>
          <ul className="list" style={{ marginTop: 12 }}>{city.drivers.map((d) => <Item key={d.id} d={d} radio={!!radio} />)}</ul>
        </section>
      )}
      {sold.last.length > 0 && (
        <section>
          <h2>Πληρωμές <span className="soft">{sold.n} τις τελευταίες 30 μέρες, {euro(sold.cents)}{testing() && ', με δοκιμαστικό κλειδί'}</span></h2>
          <ul className="list" style={{ marginTop: 12 }}>{sold.last.map((p) => (
            <li key={p.id} className={'item' + (p.refunded ? ' off' : '')}>
              <div><p className="q">{euro(p.cents)}{p.fine && `, ${NAME}`}</p><p className="soft small">{time(p.at)}{p.refunded ? ', τα χρήματα γύρισαν πίσω' : +p.until > Date.now() ? `, παίζει ως ${time(p.until)}` : ''}</p></div>
            </li>
          ))}</ul>
          <p className="soft small" style={{ maxWidth: '60ch', marginTop: 12 }}>Για επιστροφή χρημάτων πηγαίνετε στη σελίδα της Stripe. Όταν επιστρέψετε όλο το ποσό, παύει να ισχύει και η πληρωμή εδώ.</p>
        </section>
      )}
      <Fresh />
    </>
  );
}
