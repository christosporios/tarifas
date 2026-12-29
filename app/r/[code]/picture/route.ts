// The picture of a receipt, for the preview of its link, and with ?tall for a story.
import { picture } from '@/lib/paper';
import { slip } from '@/lib/share';

const MOST = 60, kept = new Map<string, Promise<ArrayBuffer>>(); // drawing one takes the machine a moment, and every app that shows a link asks again

export async function GET(req: Request, { params }: RouteContext<'/r/[code]/picture'>) {
  const { code } = await params, tall = new URL(req.url).searchParams.has('tall'), s = await slip(code).catch(() => null);
  if (!s) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  const key = `${code}${tall ? ' tall' : ''}`;
  let made = kept.get(key);
  if (!made) {
    kept.set(key, (made = picture(s, tall)));
    made.catch(() => kept.delete(key));
    if (kept.size > MOST) kept.delete(kept.keys().next().value!);
  }
  return new Response(await made, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
}
