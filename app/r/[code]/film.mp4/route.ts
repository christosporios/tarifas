// The film behind the link of a receipt: its driver puts it there and takes it away again (src/clip/link.js), and whoever has the link sees it. See lib/films.ts.
import { cookies } from 'next/headers';
import { MOST, Not, away, film, put, send } from '@/lib/films';
import { PLAYER, count, limited, ours, signed } from '@/lib/guard';
import { Code, stands } from '@/lib/share';
import { why } from '@/lib/why';

type At = RouteContext<'/r/[code]/film.mp4'>;
const say = (status: number, v: object) => Response.json(v, { status, headers: { 'cache-control': 'no-store' } });

export async function GET(req: Request, { params }: At) {
  const { code } = await params;
  if (!Code.safeParse(code).success || !(await stands(code))) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  return send(req, code, 'mp4');
}

/** Whoever has sent this receipt, or what to say to anybody else. */
async function driver(req: Request, code: string): Promise<string | Response> {
  if (!ours(req)) return say(403, { error: 'not yours' });
  const player = signed((await cookies()).get(PLAYER)?.value, 'player');
  return player && Code.safeParse(code).success && (await stands(code, player)) ? player : say(404, { error: 'no such ride' });
}

export async function PUT(req: Request, { params }: At) {
  const { code } = await params;
  try {
    const who = await driver(req, code);
    if (typeof who !== 'string') return who;
    const long = Number(req.headers.get('content-length')), still = Number(req.headers.get('x-still') || 0);
    if (!Number.isInteger(still) || still < 0 || still > MOST.still || !(long > still) || long - still > MOST.one) return say(413, { error: 'too heavy' });
    if (!req.body || (await limited('film', who, req.headers, {}))) return say(429, { error: 'enough' });
    const before = await film(code).catch(() => null), until = await put(code, req.body as unknown as AsyncIterable<Uint8Array>, still, () => stands(code, who));
    await count({ [before ? 'share:film:again' : 'share:film']: 1 }).catch(() => {});
    return say(200, { until });
  } catch (e) {
    console.warn('[film]', e instanceof Not ? e.message : why(e));
    return say(e instanceof Not ? e.status : 400, { error: 'failed' });
  }
}

export async function DELETE(req: Request, { params }: At) {
  const { code } = await params, who = await driver(req, code);
  if (typeof who !== 'string') return who;
  if (await away(code)) await count({ 'share:film:gone': 1 }).catch(() => {});
  return say(200, {});
}
