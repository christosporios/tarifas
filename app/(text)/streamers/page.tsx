import type { Metadata } from 'next';
import { connection } from 'next/server';
import { settled } from '@/lib/settings';
import { MAIL } from '@/lib/site';
import { shared } from '@/app/shared';
import { STREAMS } from '@/src/game/streams.js';
import listed from './list.avif';
import ride from './ride.avif';

export const metadata: Metadata = shared('Για streamers – Ταρίφας', 'Stream με τον Ταρίφα: μουσική χωρίς πνευματικά δικαιώματα, η κατηγορία στο Twitch και οι κούρσες με followers, που μιλάνε με τη φωνή τους.', '/streamers');

/** What we have to know before we let a channel in (lib/riders.ts), so that nobody has to ask for the rest. */
const LETTER = `mailto:${MAIL}?${Object.entries({
  subject: 'Κούρσες με followers',
  body: ['Κανάλι στο Twitch (σύνδεσμος):', 'Πότε κάνω συνήθως stream:', '', 'Είμαι 18 χρονών και πάνω.'].join('\r\n'),
}).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;

// For whoever shows the game live. It promises no codes and no passes: those for streamers have ended.
// How the rides with followers go is in src/game/followers.js and app/s. Whatever changes there changes here too.
export default async function Page() {
  await connection(); // an admin may have switched them on since the last build
  const { riders, radio, moderate } = await settled().catch(() => ({ riders: 'off', radio: 0, moderate: false })), on = riders === 'on' && !!radio && moderate; // as running() in lib/riders.ts
  return (
    <main>
      <h1>Για streamers</h1>
      <p>{on ? 'Στο stream σας ο πελάτης μπορεί να είναι αληθινός: ένας follower μπαίνει στο ταξί σας και μιλάτε ζωντανά.' : 'Ετοιμάζουμε κούρσες με αληθινούς πελάτες: ένας follower μπαίνει στο ταξί σας και μιλάτε ζωντανά, μέσα στο stream.'}</p>
      <img src={ride.src} width={ride.width} height={ride.height} alt="Μέσα από το ταξί: στον καθρέφτη φαίνεται η επιβάτισσα, και αριστερά γράφει το όνομά της στο Twitch και πού πάει" />
      <section className="deal">
        <h2>Κούρσες με followers</h2>
        <p>{on ? 'Ανοίγουν για κάθε κανάλι ξεχωριστά, αφού το εγκρίνουμε. Προς το παρόν μόνο στο Twitch.' : 'Τις δοκιμάζουμε ακόμα και δεν έχουν ανοίξει για όλους. Θα ανοίγουν για κάθε κανάλι ξεχωριστά, αφού το εγκρίνουμε, και μόνο στο Twitch.'}</p>
        <p><a className="go" href={LETTER}>{on ? 'Στείλτε το κανάλι σας' : 'Πείτε μας ότι σας ενδιαφέρει'}</a></p>
      </section>
      <h2>Πώς γίνεται</h2>
      <ol>
        <li>Μας στέλνετε το κανάλι σας στο <a href={LETTER}>{MAIL}</a>. Αν το εγκρίνουμε, σας στέλνουμε τον σύνδεσμό σας.</li>
        <li>Τον ανοίγετε στον browser όπου παίζετε και συνδέεστε με το Twitch.</li>
        <li>Όσο είστε live, ανοίγετε τη λίστα από το μενού του παιχνιδιού, στις «Κούρσες με followers», και βάζετε τον ίδιο σύνδεσμο στο chat.</li>
        <li>Βλέπετε ποιοι περιμένουν. Διαλέγετε έναν με το όνομά του ή παίρνετε έναν στην τύχη.</li>
        <li>Ο follower διαλέγει εμφάνιση και προορισμό, και σας περιμένει στο πεζοδρόμιο με το όνομά του στο μπλουζάκι. Στη διαδρομή μιλάτε, και στο τέλος σας αφήνει τιπ, σε χρήματα του παιχνιδιού.</li>
      </ol>
      <img src={listed.src} width={listed.width} height={listed.height} alt="Το μενού «Κούρσες με followers», με τα ονόματα όσων περιμένουν και το κουμπί «Πάρτε έναν στην τύχη»" />
      <h2>Τι χρειάζεται ο follower</h2>
      <ul>
        <li>Να είναι 18 χρονών και πάνω. Το δηλώνει ο ίδιος, και δεν μπορούμε να το ελέγξουμε.</li>
        <li>Να ακολουθεί το κανάλι σας στο Twitch.</li>
        <li>Μικρόφωνο που δουλεύει. Το δοκιμάζουμε πριν μπει στη λίστα.</li>
      </ul>
      <p>Δεν χρειάζεται να παίζει τον Ταρίφα. Μπαίνει από τον browser, και από κινητό.</p>
      <h2>Πριν ανοίξετε τη λίστα</h2>
      <ul>
        <li><b>Ό,τι πει ο follower ακούγεται αμέσως στο stream σας.</b> Ο αυτόματος έλεγχος γίνεται αφού μιλήσει, όχι πριν.</li>
        <li>Με το <kbd>Y</kbd> ή το κόκκινο κουμπί τον κατεβάζετε επιτόπου. Μετά διαλέγετε αν θα τον αποκλείσετε από το ταξί σας. Αν δεν διαλέξετε, μπορεί να ξαναμπεί. Τους αποκλεισμούς τους βλέπετε και τους παίρνετε πίσω από το μενού.</li>
        <li>Πρέπει να είστε κι εσείς 18 χρονών και πάνω.</li>
      </ul>
      <h2>Για κάθε stream</h2>
      <p>Αυτά ισχύουν ήδη για όλους, όπου κι αν κάνετε stream:</p>
      <ul>
        <li><b>Μουσική:</b> στο μενού, στον «Ήχο», ανοίξτε το «Μόνο ελεύθερη μουσική, για streamers». Το ραδιόφωνο παίζει τότε μόνο τραγούδια χωρίς πνευματικά δικαιώματα (CC0). Οι κανονικοί σταθμοί μπορεί να σας φέρουν πρόβλημα.</li>
        <li><b>Ασύρματος:</b> ακούγονται ζωντανά άλλοι παίκτες. Με το <kbd>L</kbd> τον κλείνετε.</li>
        <li><b>Κωδικός πάσου:</b> είναι κρυμμένος στην οθόνη ώσπου να πατήσετε «Εμφάνιση».</li>
        <li><b>Twitch:</b> βάλτε <a href={STREAMS}>την κατηγορία Tarifas</a>. Όσο είναι κάποιος live, η αρχική μας σελίδα στέλνει εκεί τους παίκτες.</li>
      </ul>
    </main>
  );
}
