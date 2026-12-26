import { redirect } from 'next/navigation';
import { built } from '@/lib/city';

/** Every city has a page of its own. This address is from before that. */
export default function Page() {
  redirect(`/admin/city/${built()[0]}`);
}
