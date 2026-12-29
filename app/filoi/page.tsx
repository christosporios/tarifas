// Where somebody gets the link for their friends, and sees who has come by it: lib/friends.ts. The rules stand in /oroi too.
import type { Metadata, Viewport } from 'next';
import { PICTURES, shared } from '@/app/shared';
import { Friends } from './friends';

export const metadata: Metadata = shared('Φέρτε τρεις φίλους, πάρτε πάσο για 24 ώρες – Ταρίφας', 'Στείλτε τον σύνδεσμό σας σε φίλους. Μόλις οδηγήσουν τρεις πάνω από 10 λεπτά, παίρνετε πάσο: μιλάτε με τους πελάτες και μπαίνετε χωρίς ουρά.', '/filoi', PICTURES.friends);
export const viewport: Viewport = { themeColor: '#f2b008' };

export default function Page() {
  return <main><Friends /></main>;
}
