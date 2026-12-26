import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { built, cityOf } from '@/lib/city';
import { letIn, show } from '@/lib/cities';
import { SIGNS } from '@/src/cities/signs.js';

/** The panel goes on in another city, on the page where it was (?to). Always with a new page: what the map has loaded is of one city. ?drive: into the game there instead, also before it opens. */
export async function GET(req: Request, { params }: { params: Promise<{ city: string }> }) {
  if (!(await isAdmin())) redirect('/admin/login');
  const { searchParams } = new URL(req.url), said = cityOf((await params).city), id = built().includes(said) ? said : cityOf(null), to = searchParams.get('to') || '';
  if (searchParams.has('drive')) return await letIn(), redirect(SIGNS[id].path);
  await show(id);
  redirect(/^\/admin(\/[a-z]+)*$/.test(to) ? to : '/admin');
}
