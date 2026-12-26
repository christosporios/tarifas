import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin';
import { built, cityOf } from '@/lib/city';
import { letIn } from '@/lib/cities';
import { SIGNS } from '@/src/cities/signs.js';

/** Into the game in a city, also before it opens for everybody. */
export async function GET(_: Request, { params }: { params: Promise<{ city: string }> }) {
  if (!(await isAdmin())) redirect('/admin/login');
  const said = cityOf((await params).city), id = built().includes(said) ? said : cityOf(null);
  await letIn();
  redirect(SIGNS[id].path);
}
