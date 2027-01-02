// Stands before every page: the start pages come from memory for whoever is new here, and one address gets only so many pages at once (app/(game)/front.ts).
import { type NextRequest, NextResponse } from 'next/server';
import { AWAY, crowd, lasting, pages, plain } from './app/(game)/front';

const OURS = 'x-tarifas-front', word = crypto.randomUUID(); // only this process knows it: with it the page is made, and not looked for here once more
const front = pages((path) => fetch(`http://localhost:${process.env.PORT || 5180}${path}`, { headers: { [OURS]: word, 'x-forwarded-for': 'local' }, redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(8000) }));
const many = crowd();

export async function proxy(req: NextRequest) {
  if (process.env.NODE_ENV !== 'production' || req.headers.get(OURS) === word) return NextResponse.next();
  // Caddy writes the real address there, and throws away what a visitor claims. With somebody else in front of Caddy (Cloudflare) it has to learn first to whom that is (trusted_proxies), or all of Greece is one address here
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim();
  if (ip && many(ip)) return new NextResponse('Πάρα πολλές σελίδες μαζί. Δοκιμάστε ξανά σε λίγα δευτερόλεπτα.', { status: 429, headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '10', 'cache-control': 'no-store' } });
  const { pathname: path, searchParams: query } = req.nextUrl;
  const ask = { method: req.method, path, query, headers: req.headers, cookie: (name: string) => req.cookies.get(name)?.value };
  if (!plain(ask)) return NextResponse.next();
  const page = await front(path);
  if (!page) return NextResponse.next();
  return new NextResponse(new Uint8Array(page.html), { headers: [...page.headers, ['cache-control', 'private, no-cache, no-store, max-age=0, must-revalidate'], ...(lasting(ask) ? [[...AWAY] as [string, string]] : [])] }); // Next packs it
}

// Only what a visitor opens as a page. What a page asks for while somebody plays or pays (/talk, /play, /pay) goes past here untouched, as do files, /admin, /mcp and /live
export const config = { matcher: ['/', '/thessaloniki', '/patra', '/larissa', '/volos', '/london', '/aporrito', '/apotelesmata/:path*', '/diafimistite', '/goneis', '/nea', '/odigos', '/oroi', '/streamers', '/tarifes', '/filoi', '/app', '/f/:path*', '/r/:path*', '/to/:path*'] };
