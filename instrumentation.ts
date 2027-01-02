// Runs once, when the web server starts. Not while it is being built, and not on Vercel, where nothing goes on running between two requests.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.VERCEL || process.env.NEXT_PHASE === 'phase-production-build') return;
  // No helpers for the web's big questions, the sums of the panel: they keep their tables in the shared memory of the database's container, which is small, and when it was full /admin failed.
  // Written onto the address, before anybody opens it, and not into lib/db.ts, which is the cities' too
  const at = process.env.DATABASE_URL;
  if (at) process.env.DATABASE_URL = `${at}${at.includes('?') ? '&' : '?'}max_parallel_workers_per_gather=0`;
  (await import('./lib/prompts')).keepUp();
  (await import('./lib/dry')).keepUp();
  (await import('./lib/refunds')).keepUp();
  (await import('./lib/rebates')).keepUp();
  (await import('./lib/front')).keepUp();
  (await import('./lib/webs')).keepUp();
  (await import('./lib/counts')).keepUp().catch((e) => console.warn('[counts]', (e as Error).message));
  (await import('./lib/sums')).keepUp().catch((e) => console.warn('[sums]', (e as Error).message));
  await (await import('./lib/changes')).served((await import('./lib/city')).RUNS.commit).catch((e) => console.warn('[changes]', (e as Error).message));
  // another password in /admin, and what Claude was let in with is over, also if nobody asks
  await (await import('./lib/connect')).tidy().catch((e) => console.warn('[connect]', (e as Error).message));
}
