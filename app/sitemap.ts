import type { MetadataRoute } from 'next';
import { opened } from '@/lib/cities';
import { SITE } from '@/lib/site';
import { out } from '@/lib/updates';
import { SIGNS } from '@/src/cities/signs.js';
import { CHECKED } from './(text)/tarifes/fares';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [news] = await out(1).catch(() => []); // the other pages are there also without a database
  const towns = await opened().catch(() => []);
  return [{ url: `${SITE}/` }, ...towns.map((id) => ({ url: SITE + SIGNS[id].path })), { url: `${SITE}/odigos` }, { url: `${SITE}/nea`, lastModified: news?.at ?? undefined }, { url: `${SITE}/tarifes`, lastModified: CHECKED }, { url: `${SITE}/app` }, { url: `${SITE}/filoi` }, { url: `${SITE}/streamers` }, { url: `${SITE}/diafimistite` }, { url: `${SITE}/goneis` }, { url: `${SITE}/aporrito` }, { url: `${SITE}/oroi` }];
}
