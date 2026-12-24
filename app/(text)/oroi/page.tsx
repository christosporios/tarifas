import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { PAYING } from '@/lib/guard';
import { key } from '@/lib/keys';
import { DEAR, PLAIN } from '@/lib/passes';
import { sells } from '@/lib/pay';
import { settled } from '@/lib/settings';
import { shared } from '@/lib/site';
import * as FINE from '@/src/game/fine.js';
import { lasts } from '@/src/game/lasts.js';

export const metadata: Metadata = shared('Όροι πληρωμής – Ταρίφας', 'Τι παίρνετε όταν πληρώνετε, πότε αρχίζει και πότε παίρνετε πίσω τα χρήματά σας.', '/oroi');

const price = (cents: number) => (cents / 100).toLocaleString('el', { minimumFractionDigits: cents % 100 ? 2 : 0 }), MORE = price(DEAR.cents);
const PRICES = PLAIN.map((p) => price(p.cents)).join(' ή ');

export default async function Page() {
  await connection(); // the keys may have come after the last build
  const seller = key('SELLER');
  if (!sells() && !seller) notFound(); // Stripe wants to read them before it lets anybody pay
  const { fine } = await settled().catch(() => ({ fine: false })); // while an admin has it closed there is not a word about it
  return (
    <main>
      <h1>Τι παίρνετε με {PRICES} ευρώ</h1>
      <p>Μπαίνετε αμέσως στην πόλη, όσοι κι αν περιμένουν στην ουρά, και παίζετε {PLAIN.map((p) => `${lasts(p.hours)} με ${price(p.cents)} ευρώ`).join(' ή ')}. Οι πελάτες σάς ακούν και απαντούν. Μπαίνετε και βγαίνετε όσες φορές θέλετε. Η άδειά σας δεν πάει σε άλλον αν λείψετε.</p>
      <p>Παίζετε όποια ώρα θέλετε. Με κάθε πάσο μπορείτε να μιλήσετε στους πελάτες ως {PAYING} φορές. Είναι πάνω από δέκα ώρες κουβέντα χωρίς διάλειμμα. Αν τις τελειώσετε, συνεχίζετε να οδηγείτε χωρίς κουβέντα.</p>
      <p>Οι τιμές είναι τελικές, με τον ΦΠΑ. Αν η χώρα σας έχει άλλο νόμισμα, η σελίδα πληρωμής μπορεί να σας δείξει την τιμή σε εκείνο. Πληρώνετε μία φορά. Δεν υπάρχει συνδρομή και τίποτα δεν ανανεώνεται μόνο του.</p>
      {fine && <>
        <h2>{FINE.NAME}, με {MORE} ευρώ</h2>
        <p>Όλα τα παραπάνω, για {lasts(DEAR.hours)}. {FINE.MORE} Το πακέτο είναι μόνο για να φαίνεται. Στους πελάτες μπορείτε να μιλήσετε και με αυτό ως {PAYING} φορές. Τα {MORE} ευρώ είναι κι αυτά η τελική τιμή, με τον ΦΠΑ.</p>
        <p>Αν έχετε ήδη το απλό πάσο, ή κωδικό που σας χάρισαν, αλλάζετε ταξί αμέσως και παίρνετε {lasts(DEAR.hours)} ακόμη. Αν πάρετε πρώτα αυτό και μετά το άλλο, το καλύτερο ταξί μένει όσο κρατούν οι δικές του ώρες. Αν τελειώσουν στη μέση μιας κούρσας, την πάτε ως το τέλος με το ίδιο ταξί.</p>
      </>}
      <h2>Πότε αρχίζει</h2>
      <p>Οι ώρες αρχίζουν μόλις πληρώσετε, ή μόλις τελειώσουν όσες έχετε ήδη. Πληρώνοντας ζητάτε να αρχίσουν αμέσως.</p>
      <h2>Σε άλλη συσκευή</h2>
      <p>Δεν έχουμε λογαριασμούς. Μόλις πληρώσετε παίρνετε έναν κωδικό, που τον βλέπετε στο μενού του παιχνιδιού. Για να παίξετε από άλλη συσκευή, πατήστε εκεί «Έχω κωδικό» και γράψτε τον. Ισχύει σε έναν browser κάθε φορά.</p>
      <h2>Επιστροφή χρημάτων</h2>
      <p>Αν δεν μπορέσατε να παίξετε από δικό μας λάθος, παίρνετε πίσω όλα τα χρήματα. Αν αλλάξατε γνώμη πριν περάσουν οι ώρες σας, παίρνετε πίσω το μέρος για τις ώρες που απομένουν. Αφού περάσουν, η υπηρεσία έχει δοθεί ολόκληρη και δεν γίνεται υπαναχώρηση. Τα χρήματα τα ζητάτε από την υποστήριξη του Link, που είναι στην απόδειξή σας, ή από εμάς.</p>
      <h2>Ποιος πουλάει</h2>
      <p>Πωλητής είναι η Stripe, με το όνομα Link. Εκείνη εισπράττει τα χρήματα, αποδίδει τον ΦΠΑ και σας στέλνει την απόδειξη με email.</p>
      <p>{seller ? 'Το παιχνίδι το φτιάχνει και σας το δίνει:' : 'Το παιχνίδι το φτιάχνουμε και σας το δίνουμε εμείς.'}</p>
      {seller && <p style={{ whiteSpace: 'pre-line' }}>{seller.replaceAll('|', '\n')}</p>}
      <p>Η πληρωμή γίνεται στη σελίδα της Stripe. Τον αριθμό της κάρτας σας δεν τον βλέπουμε. <a href="/aporrito">Τι κρατάμε</a></p>
    </main>
  );
}
