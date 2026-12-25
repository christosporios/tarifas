'use client';
import { usePathname } from 'next/navigation';

/** Which city the panel is in: whose drivers, licences and map it shows. Players and money are those of all of them. */
export function Town({ at, all }: { at: string; all: { id: string; name: string }[] }) {
  const page = usePathname();
  return <select className="town" aria-label="Πόλη" defaultValue={at} onChange={(e) => location.assign(`/admin/in/${e.target.value}?to=${page}`)}>{all.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select>;
}
