'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** The numbers go on by themselves while somebody looks. */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    const look = () => document.hidden || router.refresh(), t = setInterval(look, 15_000);
    document.addEventListener('visibilitychange', look);
    return () => (clearInterval(t), document.removeEventListener('visibilitychange', look));
  }, [router]);
  return null;
}
