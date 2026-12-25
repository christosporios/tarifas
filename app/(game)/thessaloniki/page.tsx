import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { Game } from '../game';

export const metadata = { robots: { index: false, follow: false } };

/** Thessaloniki, while it is being built: only here at home, and for whoever is logged in to the panel. */
export default async function Page() {
  if (process.env.NODE_ENV === 'production' && !(await isAdmin())) notFound();
  return (
    <>
      <canvas id="view" />
      <picture id="still" />
      <div id="ui" />
      <Game city="thessaloniki" />
    </>
  );
}
