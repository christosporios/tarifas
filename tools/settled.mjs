// Waits until the database has every change that this version knows (db/migrations), and changes nothing itself: that is for the machine with the database (tools/db.mjs, in deploy/up.sh).
// For a city on a machine of its own, which may be ready with a new version first. node tools/settled.mjs [seconds it waits at the most]
import { readFileSync } from 'node:fs';
import postgres from 'postgres';

const { entries } = JSON.parse(readFileSync(new URL('../db/migrations/meta/_journal.json', import.meta.url), 'utf8')), newest = entries.at(-1);
const until = Date.now() + 1000 * (+process.argv[2] || 0), sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 8, onnotice() {} });
let why;
for (;;) {
  try {
    const [last] = await sql`select max(created_at)::float8 as at from drizzle.__drizzle_migrations`; // what drizzle itself goes by
    if (last.at >= newest.when) process.exit(0);
    why = 'it is not there yet';
  } catch (e) {
    why = e.code || 'no answer'; // never the whole of it: the address of the database may be in there
  }
  if (Date.now() >= until) break;
  await new Promise((ok) => setTimeout(ok, 3000));
}
console.error(`The database without ${newest.tag}: ${why}`);
process.exit(1);
