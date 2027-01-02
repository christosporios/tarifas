import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  // not /apotelesmata: whoever is kept out never reads that it is not to be listed, and lists the bare address when somebody has posted it
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/mcp', '/oauth', '/play', '/talk', '/prompts', '/posters', '/to', '/spoken', '/onair', '/twitch', '/discord'] }, sitemap: `${SITE}/sitemap.xml` };
}
