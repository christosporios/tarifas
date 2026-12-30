import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/mcp', '/oauth', '/play', '/talk', '/prompts', '/posters', '/to', '/spoken', '/onair', '/discord'] }, sitemap: `${SITE}/sitemap.xml` };
}
