import { shared as says } from '@/lib/site';

/** What a link of ours looks like in a chat, 1200 × 630: the name, the real game on a phone and a laptop, and few words, since most chats show it as small as a stamp. ?3: X and the others keep a picture by its address, so a new one gets the next number. Here and not in lib, because the city servers start again whenever something changes there (made() in deploy/up.sh). */
const card = (url: string, alt: string) => ({ url: `/icons/${url}`, width: 1200, height: 630, alt });
export const PICTURES = {
  athens: card('share.jpg?3', 'Ταρίφας, οδηγείτε ταξί στην αληθινή Αθήνα. Το παιχνίδι σε κινητό και υπολογιστή: πίσω από το τιμόνι στην Αιόλου, μπροστά η Ακρόπολη'),
  thessaloniki: card('share-thessaloniki.jpg?2', 'Ταρίφας, οδηγείτε ταξί στην αληθινή Θεσσαλονίκη. Το παιχνίδι σε κινητό και υπολογιστή: πίσω από το τιμόνι στη Νίκης, μπροστά ο Λευκός Πύργος'),
  patra: card('share-patra.jpg', 'Ταρίφας, οδηγείτε ταξί στην αληθινή Πάτρα. Το παιχνίδι σε κινητό και υπολογιστή: πίσω από το τιμόνι κάτω από το Κάστρο, στο βάθος ο κόλπος'),
  larissa: card('share-larissa.jpg', 'Ταρίφας, οδηγείτε ταξί στην αληθινή Λάρισα. Το παιχνίδι σε κινητό και υπολογιστή: πίσω από το τιμόνι, σε δρόμο με δέντρα στο κέντρο'),
  katerini: card('share-katerini.jpg', 'Ταρίφας, οδηγείτε ταξί στην αληθινή Κατερίνη. Το παιχνίδι σε κινητό και υπολογιστή: πίσω από το τιμόνι, σε δρόμο στο κέντρο'),
  called: card('share-called.jpg', 'Σας κάλεσαν ταξί. Οδηγείτε εσείς. Ο Ταρίφας σε κινητό και υπολογιστή'), // of the link that somebody sends to friends (app/f)
  friends: card('share-friends.jpg', 'Φέρτε τρεις φίλους, πάρτε πάσο δώρο. Ο Ταρίφας σε κινητό και υπολογιστή'),
};

/** What a page says about itself, also when its link is shared. */
export const shared = (title: string, description: string, path: string, picture = PICTURES.athens) => says(title, description, path, picture);
