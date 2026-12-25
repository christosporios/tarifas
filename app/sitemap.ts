import type { MetadataRoute } from 'next';
import { sells } from '@/lib/pay';
import { SITE } from '@/lib/site';
import { CHECKED } from './(text)/tarifes/fares';

export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, { url: `${SITE}/odigos` }, { url: `${SITE}/nea` }, { url: `${SITE}/tarifes`, lastModified: CHECKED }, { url: `${SITE}/aporrito` }, ...(sells() ? [{ url: `${SITE}/oroi` }] : [])];
}
