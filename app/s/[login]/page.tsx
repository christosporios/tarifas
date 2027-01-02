// The link that a streamer puts in their chat: whoever follows them waits here, and rides with them once they are picked (lib/riders.ts, app/twitch).
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { shared } from '@/app/shared';
import { channel, list } from '@/lib/riders';
import { Rider } from './rider';

type Props = { params: Promise<{ login: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const find = async (login: string) => { const name = channel(login); return name ? (await list()).find((s) => s.login === name) : undefined; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find((await params).login), name = s?.name || s?.login;
  return { ...shared(name ? `Μπείτε στο ταξί του ${name} – Ταρίφας` : 'Ταρίφας', 'Όποιος ακολουθεί τον streamer μπαίνει στη λίστα, κληρώνεται και γίνεται επιβάτης του στο παιχνίδι, με τη δική του φωνή.', `/s/${s?.login ?? ''}`), robots: { index: false, follow: false } };
}
export const viewport: Viewport = { themeColor: '#f6f1e4' };

export default async function Page({ params, searchParams }: Props) {
  await connection();
  const s = await find((await params).login), { no, mine } = await searchParams;
  if (!s) notFound();
  return <Rider login={s.login} name={s.name || s.login} no={typeof no === 'string' ? no : ''} mine={mine !== undefined} />;
}
