// The picture of a film, for the preview of its link and until somebody presses play.
import { send } from '@/lib/films';
import { Code, stands } from '@/lib/share';

export async function GET(req: Request, { params }: RouteContext<'/r/[code]/film.jpg'>) {
  const { code } = await params;
  if (!Code.safeParse(code).success || !(await stands(code))) return new Response(null, { status: 404, headers: { 'cache-control': 'no-store' } });
  return send(req, code, 'jpg');
}
