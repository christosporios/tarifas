import { notFound } from 'next/navigation';
import { cities } from '@/lib/cities';
import { Game } from '../game';

export const metadata = { robots: { index: false, follow: false } };

/** Thessaloniki. Until it opens nobody else hears that there is one. */
export default async function Page() {
  if (!(await cities()).includes('thessaloniki')) notFound();
  return (
    <>
      <canvas id="view" />
      <picture id="still" />
      <div id="ui" />
      <Game city="thessaloniki" />
    </>
  );
}
