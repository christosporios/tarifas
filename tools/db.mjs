// Brings the database up to date and puts the game's own questions into it. Safe to run as often as you like: npm run db
// `npm run dev` and the build on Vercel do this first.
import { mkdirSync, readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { prompts } from '../db/schema.ts';
import { keyring } from '../lib/keys.ts';
import { CITIES } from '../src/cities/all.js';
import { MORE } from '../src/game/more.js';
import { OPENERS, OPENERS_EN } from '../src/game/tales.js';

const key = keyring(), url = key('DATABASE_URL_UNPOOLED') || key('DATABASE_URL'), where = { migrationsFolder: 'db/migrations' };
const TRIES = 30, PAUSE = 4000; // milliseconds. Three minutes in all, and the longest sum takes half a minute
let db, close;
if (url) {
  const [{ default: postgres }, { drizzle }, { migrate }] = await Promise.all([import('postgres'), import('drizzle-orm/postgres-js'), import('drizzle-orm/postgres-js/migrator')]);
  const client = postgres(url, { max: 1, prepare: false, onnotice() {} });
  db = drizzle({ client });
  close = () => client.end();
  // The version before is online while this runs, and everybody has to stand in line behind a change that waits for a table. So it never waits for long, and tries again once they are through.
  // On 2 January 2027 a release ended here, because one of the big sums of the panel was reading `sessions` for longer than it waited
  await db.execute(sql`set lock_timeout = '2s'`);
  await db.execute(sql`update counts set begun = now(), busy = true where key = 'keeper' and version = ''`).catch(() => {}); // nobody counts those ahead for the next five minutes (LOST in lib/counts.ts), which is for about as long as a release takes. A new database has no such table yet
  for (let n = 1; ; n++) try {
    await migrate(db, where);
    break;
  } catch (e) {
    if ((e.cause?.code ?? e.code) !== '55P03' || n === TRIES) throw e; // lock_not_available. Nothing is half done: all of it is one transaction
    console.log(`A table that changes is in use, ${n} of ${TRIES}. Once more in ${PAUSE / 1000} seconds.`);
    await new Promise((done) => setTimeout(done, PAUSE));
  }
  // Every index on a table that is already large belongs here and not in a migration: those all run in one transaction, where Postgres makes none CONCURRENTLY, and the other way nobody can write to the table meanwhile.
  // One that was broken off stays behind as not valid, and is never used. A release does not fail for it: lib/sums.ts waits until it is there.
  try {
    await db.execute(sql`set lock_timeout = 0`); // it waits for whoever is writing at this moment, and nobody waits for it
    const [old] = await db.execute(sql`select indisvalid as good from pg_index where indexrelid = to_regclass('answers_created')`);
    if (old && !old.good) await db.execute(sql`drop index concurrently answers_created`);
    if (!old?.good) await db.execute(sql`create index concurrently answers_created on answers (created_at)`);
  } catch (e) { console.warn('No index answers_created yet:', e.cause?.message || e.message); }
} else if (process.env.VERCEL) {
  console.log('No DATABASE_URL: the game will run, but without conversations, transcripts or statistics.');
  process.exit(0);
} else {
  if (!process.env.LOCAL_DB && (await fetch('http://localhost:5180/').then(() => true, () => false))) {
    console.log('The game is running and has the database open. Stop it first.');
    process.exit(1);
  }
  const [{ PGlite }, { drizzle }, { migrate }] = await Promise.all([import('@electric-sql/pglite'), import('drizzle-orm/pglite'), import('drizzle-orm/pglite/migrator')]);
  mkdirSync('.data', { recursive: true, mode: 0o700 });
  const client = new PGlite(process.env.LOCAL_DB || '.data/db');
  db = drizzle({ client });
  close = () => client.close();
  await migrate(db, where);
}
const row = (o, tourist, city = null) => ({ id: o.id, el: o.el, en: o.en, startEl: o.go[0], startEn: o.go[1], moment: o.when || 'any', old: !!o.old, tourist, city, source: 'game' });
const own = Object.entries(CITIES).flatMap(([id, { talk }]) => [...[...talk.openers, ...talk.more.openers].map((o) => row(o, false, id)), ...[...talk.openersEn, ...talk.more.openersEn].map((o) => row(o, true, id))]);
const added = await db.insert(prompts).values([...[...OPENERS, ...MORE.openers].map((o) => row(o, false)), ...[...OPENERS_EN, ...MORE.openersEn].map((o) => row(o, true)), ...own]).onConflictDoNothing().returning({ id: prompts.id });
await db.execute(sql`delete from usage where day < current_date - 2 and (key like 'player:%' or key like 'ip:%' or key like 'login:%')`);
try {
  const maps = JSON.parse(readFileSync(new URL('../public/maps.json', import.meta.url), 'utf8'));
  for (const [city, { hash }] of Object.entries(maps)) {
    const r = await db.execute(sql`insert into maps (city, hash, n) select ${city}, ${hash}, coalesce(max(n), 0) + 1 from maps where city = ${city} on conflict do nothing returning n`), [is] = r.rows ?? r; // PGlite, Postgres
    if (is) console.log(`${city}: map ${is.n}`);
  }
} catch (e) { // a number for people is no reason to stop a release
  if (e.code !== 'ENOENT') console.warn('The maps have no number:', e.message);
}
await close();
console.log(`Database ready${added.length ? `, ${added.length} questions added` : ''}.`);
