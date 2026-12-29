import type { Metadata } from 'next';
import Link from 'next/link';
import { requireReader } from '@/lib/admin';
import { wireless } from '@/lib/moderate';
import { barred } from '@/lib/player';
import { EVER } from '@/lib/terms';
import { Head } from '../../head';
import { Only } from '../../only';
import { Acts, Who } from '../../player';
import { CLOCK, at } from '../../say';
import { Quiet } from '../../wireless/quiet';

export const metadata: Metadata = { title: 'Αποκλεισμένοι' };

/** Who is kept out of the city now and who may not speak on the wireless, each with the button that lets them back. */
export default async function Page() {
  await requireReader();
  const [out, { off }] = await Promise.all([barred(), wireless()]);
  return (
    <>
      <Head title="Παίκτες" more={out.length ? { '/admin/players/barred': out.length } : undefined} />
      <div className="board">
        <section className="c6">
          <header><h2>Δεν μπαίνουν στην πόλη</h2><span className="soft">{out.length || 'κανείς'}</span></header>
          {out.length ? <ul className="list">{out.map((o) => (
            <li key={o.player} className="item">
              <p><Who id={o.player}>Παίκτης {o.player.slice(0, 8)}</Who>, {o.until >= EVER ? 'για πάντα' : `ως ${at(o.until, { day: 'numeric', month: 'short', ...CLOCK })}`}</p>
              <Acts id={o.player} banned={o.until} only="banned" />
            </li>
          ))}</ul> : <p className="soft">Κανείς δεν είναι αποκλεισμένος.</p>}
          <p className="under">Ο αποκλεισμός ισχύει σε όλες τις πόλεις.<Only> Αποκλείετε κάποιον από την κάρτα του: πατήστε τον αριθμό του ταξί του στον χάρτη ή στον ασύρματο.</Only></p>
        </section>
        <section className="c6">
          <header><h2>Δεν μιλάνε στον ασύρματο</h2><span className="soft">{off.length || 'κανείς'}</span><Link className="onward right" href="/admin/wireless/strikes">Προειδοποιήσεις →</Link></header>
          {off.length ? <Quiet off={off} all /> : <p className="soft">Όλοι μπορούν να μιλήσουν.</p>}
        </section>
      </div>
    </>
  );
}
