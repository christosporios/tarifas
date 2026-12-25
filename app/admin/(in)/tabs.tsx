'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Each with its pages. The first one opens with the tab. What a new page shows and does gets a tool in lib/mcp.ts in the same pull request, see README.md. */
const TABS: [name: string, pages: [to: string, name: string][]][] = [
  ['Σύνοψη', [['/admin', 'Σύνοψη']]],
  ['Παίκτες', [['/admin/players', 'Παίκτες']]],
  ['Πόλη', [['/admin/city', 'Χάρτης και οδηγοί'], ['/admin/wireless', 'Ασύρματος'], ['/admin/updates', 'Νέα του παιχνιδιού']]],
  ['Χρήματα', [['/admin/money', 'Έσοδα και κέρδος'], ['/admin/codes', 'Κωδικοί']]],
  ['Κουβέντες', [['/admin/stories', 'Ιστορίες'], ['/admin/questions', 'Ερωτήσεις']]],
  ['Διαφημίσεις', [['/admin/ads', 'Στάσεις'], ['/admin/radio', 'Ραδιόφωνο']]],
  ['Claude', [['/admin/claude', 'Claude']]],
];

export function Tabs() {
  const at = usePathname(), row = useRef<HTMLElement>(null);
  useEffect(() => { const r = row.current, on = r?.querySelector<HTMLElement>('[aria-current]'); if (r && on) r.scrollLeft = on.offsetLeft - r.offsetLeft - (r.clientWidth - on.offsetWidth) / 2; }, [at]); // on a phone they go sideways
  return <nav className="tabs" ref={row}>{TABS.map(([name, pages]) => <Link key={name} href={pages[0][0]} aria-current={pages.some(([to]) => to === at) ? 'page' : undefined}>{name}</Link>)}</nav>;
}
/** The pages of the tab that is open, if it has more than one. */
export function Pages() {
  const at = usePathname(), pages = TABS.find(([, l]) => l.some(([to]) => to === at))?.[1] || [];
  return pages.length > 1 && <nav className="pages">{pages.map(([to, name]) => <Link key={to} href={to} aria-current={to === at ? 'page' : undefined}>{name}</Link>)}</nav>;
}
