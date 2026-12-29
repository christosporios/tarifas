'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { speaking } from './hears';

/** Keeps a page that others write to as we read it up to date while it is being looked at. What is on it stays where it is. from: when it was made, for one that comes back as it was a moment ago (staleTimes in next.config.ts). */
export function Fresh({ every, from }: { every: number; from: number }) {
  const router = useRouter();
  useEffect(() => {
    const look = () => document.hidden || speaking() || router.refresh();
    const t = setInterval(look, every * 1000);
    if (Date.now() - from > every * 1000) look();
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', look);
    };
  }, [router, every]); // not from: it is new each time, and only counts when the page opens
  return null;
}
