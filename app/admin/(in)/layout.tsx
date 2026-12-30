import { requireReader } from '@/lib/admin';
import { built } from '@/lib/city';
import { settled } from '@/lib/settings';
import { Listen } from './listen';
import { glance } from './kept';
import { Going } from './going';
import { Frame } from './nav';
import { Rights } from './only';
import { Card } from './player';

export default async function Inside({ children }: { children: React.ReactNode }) {
  const { role } = await requireReader();
  const [{ radio }, first] = await Promise.all([settled(), glance()]), all = built(), heard = first.towns.filter((t) => t.now || t.doors !== 'off'); // as airing() in wireless/airing.ts, from what is here already
  return (
    <Rights edits={role === 'admin'}>
      <div className="app">
        <Going />
        <Frame first={first} />
        <main className="page">{children}</main>
        <Card many={all.length > 1} />
        {!!radio && <Listen cities={heard.map(({ id, is }) => ({ id, name: is }))} />}
      </div>
    </Rights>
  );
}
