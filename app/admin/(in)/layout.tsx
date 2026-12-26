import { requireAdmin } from '@/lib/admin';
import { shown } from '@/lib/cities';
import { built } from '@/lib/city';
import { settled } from '@/lib/settings';
import { SIGNS } from '@/src/cities/signs.js';
import { leave } from '../actions';
import { Listen } from './listen';
import { Going } from './going';
import { Card } from './player';
import { Pages, Tabs } from './tabs';
import { Town } from './town';

export default async function Inside({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ radio }, at] = await Promise.all([settled(), shown()]), all = built();
  return (
    <>
      <Going />
      <header className="bar">
        <strong>ΤΑΡΙΦΑΣ</strong>
        <Tabs />
        {all.length > 1 && <Town at={at} all={all.map((id) => ({ id, name: SIGNS[id].is }))} />}
        <form action={leave}><button>Έξοδος</button></form>
      </header>
      <Pages />
      <main className="page">{children}</main>
      <Card at={at} />
      {!!radio && <Listen city={at} />}
    </>
  );
}
