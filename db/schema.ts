import { type AnyPgColumn, boolean, customType, date, doublePrecision, index, integer, jsonb, pgTable, primaryKey, real, serial, smallint, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

const bytes = customType<{ data: Buffer; driverData: Uint8Array }>({ dataType: () => 'bytea', fromDriver: (b) => Buffer.from(b) });
/** One of src/cities. What is older than the second city was in the first. */
const city = () => text().notNull().default('athens');
const now = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();

/** Somebody who has started at least one shift, known only by a random number in a cookie. */
export const players = pgTable('players', {
  id: uuid().primaryKey(),
  nickname: text(), // for a leaderboard, once there is one
  country: text(), // nothing is written here any more: the server does not know it
  createdAt: now('created_at'),
  seenAt: now('seen_at'),
  shy: boolean().notNull().default(false), // nobody can ask them to be friends (lib/mates.ts)
  went: uuid('went_id').references((): AnyPgColumn => players.id, { onDelete: 'set null' }), // under which number they go on since they went to another device. This one is still good in the browser where it was, and whoever is refused or blocked there is so here (lib/mates.ts)
}, (t) => [index('players_went').on(t.went)]);

/** Who is friends with whom in the game, who has asked, and who may not ask again. Not the friends that somebody brings by a link: those are `invites`. See lib/mates.ts. */
export const mates = pgTable('mates', {
  id: uuid().primaryKey().defaultRandom(), // what a page calls it: no page ever gets the number of another player
  from: uuid('from_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  to: uuid('to_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  state: text({ enum: ['asked', 'friends', 'no', 'blocked'] }).notNull(), // no: `from` may not ask `to` again. blocked: nor does `to` hear them on the wireless
  city: text().notNull(), // where they met, and as which taxis: it is all they know of each other
  fromCab: integer('from_cab').notNull(),
  toCab: integer('to_cab').notNull(),
  fromSays: text('from_says'), toSays: text('to_says'), // what `from` calls `to`, and the other way round, once they are friends. Only whoever wrote it sees it
  at: now('at'), // when they asked
  since: timestamp({ withTimezone: true }), // when they became friends
}, (t) => [uniqueIndex('mates_pair').on(t.from, t.to), index('mates_to').on(t.to)]);
/** Every time that somebody asks, whatever comes of it: how many that are in a day, and what stands about it in their own copy. The taxi that they meant, and not who was in it. */
export const mateAsks = pgTable('mate_asks', {
  id: uuid().primaryKey().defaultRandom(),
  from: uuid('from_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  cab: integer().notNull(),
  city: text().notNull(),
  at: now('at'),
}, (t) => [index('mate_asks_from').on(t.from, t.at)]);

/** One shift: from the start button until the page is closed. */
export const sessions = pgTable('sessions', {
  id: uuid().primaryKey().defaultRandom(),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  startedAt: now('started_at'),
  seenAt: now('seen_at'),
  droveAt: timestamp('drove_at', { withTimezone: true }), // when they last really drove. seen_at also moves when a tab that was left open is closed the next morning. null: never, or from before 1 Jan 2027, and then the shift counts for the day it began
  seconds: integer().notNull().default(0), // of actual play: the page in view and somebody driving
  her: integer(), // of those, how many with a ταξιτζού at the wheel (src/game/driver.js). null: from before 29 Dec 2026, when nobody asked
  km: real().notNull().default(0),
  touch: boolean().notNull().default(false),
  system: text(), // one of SYSTEMS in lib/systems.ts. null: they have switched the notes off, or from before 1 Jan 2027
  quality: text(), // of the picture when the shift began, one of LEVELS in src/level.js
  thinned: jsonb().$type<Partial<Record<string, number>>>(), // of the seconds above, those with less in the picture than that, because it was too slow: how many on which level
  frameMs: real('frame_ms'),
  loadMs: integer('load_ms'),
  hour: real(), // in the game
  weather: text(),
  city: city(),
  x: integer(), // where the cab is in it, in metres east and south of its middle
  z: integer(),
  visit: uuid(), // finds its notes in `logs`
}, (t) => [index('sessions_player').on(t.playerId), index('sessions_started').on(t.startedAt), index('sessions_seen').on(t.seenAt), index('sessions_drove').on(t.droveAt), index('sessions_visit').on(t.visit)]);

export type Line = { who: 'd' | 'p'; text: string; prompt?: string };

/** A passenger, from the door opening to the door closing. The marks are made on the server; money and driving are what the game reports. */
export const rides = pgTable('rides', {
  id: uuid().primaryKey(),
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  startedAt: now('started_at'),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  outcome: text({ enum: ['riding', 'paid', 'left'] }).notNull().default('riding'),
  passenger: text().notNull().default(''),
  voice: text().notNull().default(''),
  tourist: boolean().notNull().default(false),
  destination: text().notNull().default(''),
  seconds: integer(),
  km: real(),
  fare: real(),
  tip: real(),
  story: real(), // euros for the stories
  cut: real(), // euros lost by asking the way
  stars: real(),
  times: real(), // how many times the fare the stories were worth
  transcript: jsonb().$type<Line[]>().notNull().default([]),
  // the verdict
  absurd: integer(),
  real: integer('convincing'),
  taxi: integer(),
  funny: integer(),
  mean: boolean(),
  score: real(), // 0 to 3, from the marks above
  title: text(),
  remark: text(),
}, (t) => [index('rides_player').on(t.playerId), index('rides_started').on(t.startedAt), index('rides_score').on(t.score)]);

/** A receipt that its driver has sent to somebody: only then does it have an address, and only whoever knows it sees the ride. See lib/share.ts. */
export const shares = pgTable('shares', {
  code: text().primaryKey(),
  rideId: uuid('ride_id').notNull().unique().references(() => rides.id, { onDelete: 'cascade' }),
  line: text().notNull().default(''), // what the passenger wrote on it, an id of src/game/remarks.js
  createdAt: now('created_at'),
  opened: integer().notNull().default(0), // how many times somebody came to the game by it
});

/** Where a line about the news comes from. about: what the passenger knows about it. See lib/news.ts. */
export type News = { about: string; from: { title: string; link: string; outlet: string }[] };

/** What a passenger may bring up. The ones the game came with are in here too, so that they can be changed. */
export const prompts = pgTable('prompts', {
  id: text().primaryKey(),
  el: text().notNull(),
  en: text().notNull().default(''),
  startEl: text('start_el').notNull().default(''), // a way to begin an answer, for new drivers
  startEn: text('start_en').notNull().default(''),
  moment: text().notNull().default('any'), // see MOMENTS in src/game/moments.js
  old: boolean().notNull().default(false), // only from people who are not young
  tourist: boolean().notNull().default(false),
  city: text(), // only heard there. Null: in every city
  status: text({ enum: ['on', 'off', 'draft'] }).notNull().default('on'),
  source: text({ enum: ['game', 'ai', 'own', 'news'] }).notNull().default('own'),
  news: jsonb().$type<News>(),
  createdAt: now('created_at'),
  updatedAt: now('updated_at'),
});

/** What passengers bring up, recorded once in each voice that may say it: today's news, and questions from /admin. What the game came with is in public/voices. See lib/spoken.ts. */
export const spoken = pgTable('spoken', {
  id: text().primaryKey(), // made from the voice and the words: other words, another recording
  secs: real().notNull(),
  sound: bytes().notNull(), // mp3
  createdAt: now('created_at'),
  wantedAt: now('wanted_at'), // when it was last among what passengers may say, to the hour
});

/** What a live voice has read before and may have to say again: directions with the names of streets, and remarks. See lib/takes.ts. */
export const takes = pgTable('takes', {
  id: text().primaryKey(), // made from the voice and the words
  sound: bytes().notNull(), // as it came: 16 bits, 24,000 times a second
  usedAt: now('used_at'), // when it was last said, to the day
}, (t) => [index('takes_used').on(t.usedAt)]);

/** Every time a driver said something, word for word as the server got it, with what it answered. */
export const answers = pgTable('answers', {
  id: uuid().primaryKey().defaultRandom(),
  rideId: uuid('ride_id').notNull().references(() => rides.id, { onDelete: 'cascade' }),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  promptId: text('prompt_id').references(() => prompts.id, { onDelete: 'set null' }),
  asked: text().notNull().default(''), // what the passenger had just said
  text: text().notNull(),
  reply: text().notNull().default(''),
  typed: boolean().notNull().default(false),
  theme: text(),
  absurd: real(), // the quick marks, for this answer alone
  real: real('convincing'),
  taxi: real(),
  createdAt: now('created_at'),
}, (t) => [index('answers_ride').on(t.rideId), index('answers_player').on(t.playerId), index('answers_prompt').on(t.promptId), index('answers_created').on(t.createdAt)] /* made by tools/db.mjs */);

export type Note = [at: number, what: string, more: unknown];

/** What happened while the page was open, a few notes at a time, to tune the game by. See lib/log.ts. Also from people who never started a shift: those belong to nobody. */
export const logs = pgTable('logs', {
  id: uuid().primaryKey().defaultRandom(),
  visit: uuid().notNull(),
  createdAt: now('created_at'),
  items: jsonb().$type<Note[]>().notNull(),
}, (t) => [index('logs_visit').on(t.visit), index('logs_created').on(t.createdAt)]);

/** Small things that happened on the road, out of the notes above: what it was, and what the driver made of it. See lib/events.ts. */
export const events = pgTable('events', {
  visit: uuid().notNull(),
  t: real().notNull(), // seconds since the page was opened
  what: text().notNull(),
  how: text().notNull(),
  secs: integer(), // that it took, if that matters
  place: text(), // where, if that matters: of a taxi rank its x and z
  euros: real(), // of the game, that it cost the driver, if it did
  at: now('at'),
}, (t) => [primaryKey({ columns: [t.visit, t.what, t.how, t.t] }), index('events_at').on(t.at)]);

/** Keys for friends, from before there were codes. Read by nobody since 25 December 2026: it can go once the version that reads it is not kept any more. */
export const friends = pgTable('friends', {
  id: text().primaryKey(),
  name: text().notNull(), // whom it was given to
  createdAt: now('created_at'),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
});

/** Who may get in at once, and until when: they have paid (lib/pay.ts), or an admin gave them a code (lib/codes.ts). Of payments Stripe has the rest: here is no name, no card and no address. */
export const passes = pgTable('passes', {
  id: text().primaryKey(), // of the Checkout Session at Stripe, or one of ours if nobody paid for it
  code: text().unique(), // what one types in to take the pass to a browser. See lib/codes.ts
  mine: text().unique(), // of a prize, whose code many have seen: another one, for whoever was the first to type that in. Only they see it
  kind: text().notNull().default('paid'), // or friend, press, gift, prize, referral, rider, test
  fine: boolean().notNull().default(false), // the finer of the two passes (src/game/fine.js). A version from before there were two leaves it out, and gives a plain one
  skip: boolean().notNull().default(false), // only past the queue: the passengers do not answer for it. Never bought, only given (lib/codes.ts)
  name: text(), // who it is for, if an admin gave it
  hours: integer().notNull().default(24), // how long it is good for, from when it is first used
  playerId: uuid('player_id'), // who has it now. Not tied to `players`: the payment stays on the books also after they have had everything else deleted, under a number that is nobody's
  createdAt: now('created_at'),
  until: timestamp({ withTimezone: true }), // its own hours come after those of the others that its player has and that end sooner (lib/hours.ts). null: nobody has used it yet
  cents: integer().notNull(),
  payment: text(), // finds it again when Stripe says that the money went back
  refundedAt: timestamp('refunded_at', { withTimezone: true }), // the money went back, or an admin took the code back
  back: integer(), // how many of the cents went back, if it was not all. null: all of them, or nobody wrote it down (before 29 December 2026). Without refundedAt: the pass goes on, and they got the difference to a lower price (lib/rebates.ts)
  untold: boolean().notNull().default(false), // an admin has put it straight into their cab, and no page of theirs has said so yet (hand() in lib/gift.ts)
  things: text().array(), // for the cab, from us: whoever comes with it gets these and keeps them (GIVES in src/game/bought.js). null: none
  thingsTo: uuid('things_to'), // who had it when they were last put into a cab (present() in lib/saves.ts). Somebody else gets them as well
  sort: text({ enum: ['short', 'long', 'deal', 'fine'] }), // which of the passes on sale it was, as the payment says. null: nobody wrote it down, which was so for all until 29 December 2026 (SORT in lib/prices.ts), or it was not bought
}, (t) => [index('passes_player').on(t.playerId), index('passes_payment').on(t.payment)]);

/** Money that goes back by itself, because whoever has the pass may not speak on the wireless, or not come in, for long (lib/owed.ts writes it down, lib/refunds.ts does it). Whose pass it is stands in `passes` alone. */
export const refunds = pgTable('refunds', {
  id: uuid().primaryKey().defaultRandom(), // for the panel: the id of the pass opens it
  passId: text('pass_id').notNull().unique(),
  why: text({ enum: ['quiet', 'banned'] }).notNull(),
  at: now('at'), // when they were cut off
  least: timestamp({ withTimezone: true }).notNull(), // so long it has to last for the money to go back: if an admin ends it sooner, it does not
  due: timestamp({ withTimezone: true }).notNull(), // when the money goes, or when we try again
  cents: integer().notNull(), // how much of the price
  state: text({ enum: ['waits', 'done', 'kept', 'failed'] }).notNull().default('waits'), // kept: the pass goes on, because it was taken back or an admin said so
  told: timestamp({ withTimezone: true }), // when we wrote to them
  tries: integer().notNull().default(0),
  trouble: text(), // what Stripe said the last time it refused
}, (t) => [index('refunds_state').on(t.state)]);

/** What the passes cost, one row each time an admin sets one of them (lib/prices.ts). Those from before the first row stand in lib/passes.ts. */
export const prices = pgTable('prices', {
  id: serial().primaryKey(),
  sort: text({ enum: ['short', 'long', 'deal', 'fine'] }).notNull(),
  cents: integer().notNull(),
  was: integer().notNull(), // what it cost until then
  at: now('at'), // the same for all that were set together
  refund: boolean().notNull(), // whether whoever had paid more gets the difference. Not for a rise, nor for an offer for a few days if the admin says so
  undone: boolean().notNull().default(false), // another one followed before any money had gone: so this one was a mistake, and nobody gets anything because of it
}, (t) => [index('prices_sort').on(t.sort, t.at)]);

/** The difference to a lower price, for whoever had paid more for a pass that was still running (lib/rebates.ts). The pass goes on. For each pass once for each time that its price was set. */
export const rebates = pgTable('rebates', {
  id: uuid().primaryKey().defaultRandom(),
  priceId: integer('price_id').notNull().references(() => prices.id),
  passId: text('pass_id').notNull(),
  cents: integer().notNull(),
  at: now('at'),
  due: timestamp({ withTimezone: true }).notNull(), // when the money goes, or when we try again
  state: text({ enum: ['waits', 'going', 'done', 'failed', 'void'] }).notNull().default('waits'), // going: Stripe has been asked, and may have done it. void: all their money went back meanwhile
  told: timestamp({ withTimezone: true }), // when we wrote to them, which is after the money has gone
  tries: integer().notNull().default(0),
  trouble: text(), // what Stripe said the last time it refused
}, (t) => [uniqueIndex('rebates_once').on(t.priceId, t.passId), index('rebates_pass').on(t.passId), index('rebates_state').on(t.state)]);

/** What is new in the game, in our own words: /nea and the menu show it, and whoever is driving hears of it. What is for one city only does not stand in the menu. Not the news of the day: those are in `prompts`. See lib/updates.ts. */
export const updates = pgTable('updates', {
  id: text().primaryKey(),
  title: text().notNull(),
  text: text().notNull().default(''), // a link as [words](https://…)
  reload: boolean().notNull().default(false), // a page that was open before it only has it once it is loaded again
  at: timestamp({ withTimezone: true }), // when it went out, or will. null: a draft
  pinned: boolean().notNull().default(false), // the menu names it instead of the last one. One at a time
  city: text(), // only for those who drive there, or have in the last days. Null: for everybody
  past: boolean().notNull().default(false), // of those only for whoever had driven there before it went out: thanks, for example, are nothing for somebody who comes later
  createdAt: now('created_at'),
  updatedAt: now('updated_at'),
}, (t) => [index('updates_at').on(t.at)]);

/** What an admin has said about the newest version of each of our own apps: one row for each time, and the last one of an app counts. See lib/releases.ts. */
export const releases = pgTable('releases', {
  id: serial().primaryKey(),
  app: text({ enum: ['mac', 'windows', 'linux', 'android', 'ios'] }).notNull(),
  version: text().notNull(),
  url: text().notNull(), // of the file, or of its page in a store
  news: text().notNull().default(''),
  lowest: text(), // an older one than this does not play any more. Null: all of them do
  unchecked: boolean().notNull().default(false), // Apple has not looked at this file, so a Mac opens it only by a way round, which /app then explains
  at: now('at'),
});

/** Who likes which of those. */
export const likes = pgTable('likes', {
  updateId: text('update_id').notNull().references(() => updates.id, { onDelete: 'cascade' }),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  at: now('at'),
}, (t) => [primaryKey({ columns: [t.updateId, t.playerId] }), index('likes_player').on(t.playerId)]);

/** Which half of a trial somebody is in (lib/trials.ts), drawn once. Whoever is not in it has no row. Not tied to `players`: a trial may begin before the first shift, in the queue for example. forget() in lib/play.ts and prune() in lib/kept.ts take these out. */
export const trials = pgTable('trials', {
  name: text().notNull(),
  playerId: uuid('player_id').notNull(),
  arm: text().$type<'on' | 'off'>().notNull(),
  at: now('at'),
}, (t) => [primaryKey({ columns: [t.name, t.playerId] }), index('trials_at').on(t.name, t.at), index('trials_player').on(t.playerId)]);

/** Something that a passenger is to bring up. at: on which ride of theirs at the earliest, as `rides` counts them. told, ride: on which they had the chance. tries: in how many answers. */
export type Beat = { at: number; who: string; what: string; city: string; told?: number; ride?: string; tries?: number; v?: number };
/** The story that goes on between the rides of one player (lib/story.ts): only what they made up, never anything about them. */
export const stories = pgTable('stories', {
  playerId: uuid('player_id').primaryKey().references(() => players.id, { onDelete: 'cascade' }),
  notebook: text().notNull().default(''), // what the storyteller has written down for itself
  beats: jsonb().$type<Beat[]>().notNull().default([]),
  rides: integer().notNull().default(0), // since it began
  readTo: timestamp('read_to', { withTimezone: true }), // when the last ride began that it has read
  busy: timestamp({ withTimezone: true }), // it reads, since then
  at: now('at'), // their last ride
}, (t) => [index('stories_at').on(t.at)]);

/** Counts by day: what the conversations used, for the limits, and how often the page was opened. */
export const usage = pgTable('usage', {
  day: date().notNull(),
  key: text().notNull(),
  n: integer().notNull().default(0),
}, (t) => [primaryKey({ columns: [t.day, t.key] })]);

/** What an admin can change about the city while it runs. See lib/settings.ts. */
export const settings = pgTable('settings', {
  key: text().primaryKey(),
  value: jsonb().$type<unknown>().notNull(),
  updatedAt: now('updated_at'),
});

/** What the big sums of the panel came to, so that its pages open at once (lib/counts.ts). Only sums: nothing in here is about one player. */
export const counts = pgTable('counts', {
  key: text().notNull(), // which sum, and of what: ["talk",14]
  version: text().notNull(), // the commit that has counted it: another one may want other things in it
  value: jsonb().$type<object>(), // null: it is being counted for the first time
  at: timestamp({ withTimezone: true }), // from when it is
  took: real().notNull().default(0), // seconds
  asked: now('asked'), // when somebody last looked at it, to ten minutes
  begun: now('begun'), // when it was last begun, whatever came of it
  busy: boolean().notNull().default(false), // and somebody is at it
}, (t) => [primaryKey({ columns: [t.key, t.version] })]);

/** What adds up, so that no page has to go through all that was ever played: for each aligned stretch of 2^level quarters of an hour, in UTC, and each city, how much of it there was (lib/sums.ts). Only sums: nothing in here is about one player. */
export const sums = pgTable('sums', {
  level: smallint().notNull(),
  quarter: integer().notNull(), // the first one in it, counted from 1970
  kind: text().notNull(), // one of KINDS in lib/sums.ts
  city: text().notNull(), // empty for what belongs to none
  n: doublePrecision().notNull(), // what came to nothing has no row
}, (t) => [primaryKey({ columns: [t.level, t.quarter, t.kind, t.city] })]);
/** Quarters that were over and counted when something in them changed after all. Written by the triggers in db/migrations/0084_sums.sql, which drizzle-kit knows nothing of. The same one may stand here many times: with one row for each, two who change something in it would wait for each other. */
export const sumMarks = pgTable('sum_marks', {
  what: text().notNull(), // the table in which it changed
  quarter: integer().notNull(),
});
/** How far the sums are. One row. */
export const sumState = pgTable('sum_state', {
  id: smallint().primaryKey().default(1),
  lo: integer().notNull(), // the first quarter that is counted, and the first after them that is not
  hi: integer().notNull(),
  full: boolean().notNull().default(false), // there is nothing before lo
  looked: now('looked'), // shifts that were seen since then may have become longer
  next: now('next'), // when the next piece of the past may be counted
  compared: timestamp({ withTimezone: true }), // with the old way, the last time
  agreed: integer(), // from which quarter on both said the same. null: they have not yet, and the panel has the old way
  differs: jsonb().$type<{ what: string; old: number; now: number }[]>(), // what was not the same
  wrong: smallint().notNull().default(0), // how many times in a row that was so
});
/** On which days of Athens somebody drove in which city: different players do not add up. It goes with the player. */
export const driven = pgTable('driven', {
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  day: date().notNull(),
  city: text().notNull(),
}, (t) => [primaryKey({ columns: [t.playerId, t.day, t.city] }), index('driven_day').on(t.day, t.playerId, t.city)]);

/** Everybody who was told how long the queue would take, and then got in: how long it took. See server/eta.ts. */
export const waits = pgTable('waits', {
  id: uuid().primaryKey().defaultRandom(),
  createdAt: now('created_at'),
  place: integer().notNull(), // in the queue, when they were told
  from: integer('told_from').notNull(), // minutes
  to: integer('told_to').notNull(),
  minutes: real().notNull(),
  city: city(),
});

/** Every map that has been online (tools/mapver.mjs), written by tools/db.mjs. n is for people to talk about: programs compare the hash. If an old map comes back, it is the old number again. */
export const maps = pgTable('maps', {
  city: text().notNull(),
  hash: text().notNull(),
  n: integer().notNull(),
  createdAt: now('created_at'),
}, (t) => [primaryKey({ columns: [t.city, t.hash] })]);

/** How many were in the city, minute by minute: the city server notes it (server/past.ts), /admin draws it (lib/crowd.ts). */
export const crowd = pgTable('crowd', {
  at: timestamp({ withTimezone: true }).primaryKey(), // a whole minute
  free: integer().notNull(), // driving on one of the free licences
  paid: integer().notNull(), // driving with a code
  waiting: integer().notNull(), // in the queue
});

/** How far from Syntagma the drivers were, minute by minute: one number for each of them, in hundreds of metres, and nothing about who it was. The city server notes it too, /admin draws it (lib/afar.ts). */
export const afar = pgTable('afar', {
  at: timestamp({ withTimezone: true }).primaryKey(), // a whole minute
  far: smallint().array().notNull(),
});

/** A long moment in which the city stood still. All in milliseconds, but at (the clock when it was over) and open (how many seconds it had been the city by then). work: it had a processor. clearing: of that, about how long Node took to clear up its memory. queue: it was ready, but the processors had something else to do. What is left it waited for something, like the disk. Without work and queue the machine does not say. what: the parts of the server that took the longest just then (server/parts.ts), threads being how long it waited for those of the traffic. */
/** Megabytes of the city server's memory by where they are, to see which part grows: the main thread's heap (main: in use, held: taken from the machine), what it holds outside of any heap (out), and of the threads for the traffic the largest heap in use (thread), all in use (threads) and all taken from the machine (kept). */
export type Heaps = { main: number; held: number; out: number; thread: number; threads: number; kept: number };
export type Stood = { at: number; ms: number; open: number; work?: number; queue?: number; clearing: number; what?: Record<string, number> };
/** A machine: which one (the same for all that runs on it, and another one after it was switched off and on), its processors, and how many megabytes it has in all. */
export type Whole = { id: string; processors: number; memory: number; swap: number; disk: number };
/** How the machine that the server of the first city runs on was doing, minute by minute, in megabytes: that server notes it, get_server tells it (lib/box.ts). Until 29 December 2026 that was the front. */
export const box = pgTable('box', {
  at: timestamp({ withTimezone: true }).primaryKey(), // a whole minute
  cpu: real().notNull(), // how busy all processors together were, from 0 to 1
  memory: integer().notNull(),
  swap: integer().notNull(),
  disk: integer().notNull(),
  // the city server alone. Null: the version that ran then did not say
  city: integer(), // megabytes
  busy: real(), // how much of the minute it was at work, from 0 to 1. It can only do one thing at a time: at 1 it no longer keeps up
  queue: real(), // how much of the minute it had something to do and waited for a processor, from 0 to 1. Null as well where the machine does not say
  late: integer(), // milliseconds that the slowest of its ten steps a second came too late: that long the other cabs and cars stood still for everybody
  stood: jsonb().$type<Stood>(), // what it did in that moment, if it was a long one
  used: real(), // how many processors it kept busy in all, with the helpers that Node has for clearing up: more than busy, which is its one main thread
  cars: integer(), // the other cars, on average
  step: real(), // milliseconds of work in each of its steps, on average: to move those cars and to tell every driver about them
  each: real(), // of those, what a step took one of the threads for the traffic on average (server/quarters.ts): `step` is the slowest of them at every step. Null with one thread
  own: real(), // and what it took the main thread itself, which has to be done before the next one
  pace: real(), // milliseconds from the beginning of one step to the beginning of the next, on average: 100 while all is done in time. Null with one thread
  lent: real(), // how much of the minute's work of this machine had to wait because the host gave its processors to other customers, from 0 to 1
  walk: real(), // milliseconds that the same small piece of work took (stroll() in lib/box.ts): how fast the machine was in that minute
  whole: jsonb().$type<Whole>(), // which machine it was. Null: the version that ran then did not say
  main: real(), // `busy` of the main thread alone, which has the pages and the queue
  worst: real(), // and in the second of that minute in which it had the most to do
  heaps: jsonb().$type<Heaps>(), // where its megabytes are. Null: the version that ran then did not say
});

/** The same of the front, the machine with the web, Caddy and the database: every copy of the web notes it (lib/front.ts). */
export const front = pgTable('front', {
  at: timestamp({ withTimezone: true }).primaryKey(), // a whole minute
  cpu: real().notNull(), // as in `box`, and so are the next four
  lent: real(),
  memory: integer().notNull(),
  swap: integer().notNull(),
  disk: integer().notNull(),
  busy: real().notNull(), // how much of the minute the busiest copy of the web was at work, from 0 to 1. Each can only do one thing at a time: at 1 it no longer keeps up
  used: real().notNull(), // how many processors a copy of the web kept busy in all: the one that took the most
  connections: integer().notNull(), // to the database, from everywhere
  connectionsOf: integer('connections_of').notNull(), // as many as it allows
});

/** How long the live voices of the passengers keep drivers waiting, all copies of the web together: lib/late.ts. */
export const voices = pgTable('voices', {
  at: timestamp({ withTimezone: true }).primaryKey(), // a whole minute
  n: integer().notNull(), // lines
  slow: integer().notNull(), // of those, that began late
  silent: integer().notNull(), // or not at all
  broke: integer().notNull(), // or stopped in the middle for a moment
  ms: integer().notNull(), // that all which were heard kept waiting, together
  open: integer().notNull(), // the most that one copy of the web had open at once
  refused: integer().notNull(), // of those that never came: ElevenLabs had no session left for them, or the line to it broke
  heard: integer().notNull(), // voices that the pages told us of: the same lines, as the drivers heard them
  behind: integer().notNull(), // of those, that began late
  torn: integer().notNull(), // or had holes
  lag: integer().notNull(), // milliseconds from the first word until the voice, together
});

/** Every five minutes, each copy of the web about itself: see lib/webs.ts, which keeps two weeks of it. */
export const webs = pgTable('webs', {
  at: timestamp({ withTimezone: true }).notNull(),
  copy: text().notNull(), // made up when it starts
  commit: text(),
  busy: real().notNull(), // as in `front`, and so is the next one
  used: real().notNull(),
  mb: integer().notNull(),
  routes: jsonb().$type<Record<string, number[]>>().notNull(), // what it answered: `Did` in lib/webs.ts
}, (t) => [primaryKey({ columns: [t.at, t.copy] }), index('webs_copy').on(t.copy, t.at)]);

/** What was changed from when on, to hold against how things went: a setting (lib/settings.ts), or a new version. Not by whom, and nothing about a player: see lib/changes.ts. The one thing else in here is `progress code`: for whom an admin has made a code for lost progress, see lib/claims.ts. */
export const changes = pgTable('changes', {
  id: serial().primaryKey(), // in the order in which they came, which the time alone does not tell
  at: now('at'),
  what: text().notNull(), // the name of the setting, or `website` or `city server` for a version that began to run
  city: text(), // null: it is for all of them
  from: jsonb(), // null: nobody had ever set it
  to: jsonb().notNull(),
}, (t) => [index('changes_at').on(t.at)]);

/** What `crowd`, `afar` and `box` have about the first city, for all the others: how many there were minute by minute, how far from the middle, and how their city server was doing. The names are the same, so whoever asks one of them can ask this: `about` in lib/crowd.ts. */
export const towns = pgTable('towns', {
  town: text().notNull(),
  at: timestamp({ withTimezone: true }).notNull(), // a whole minute
  free: integer().notNull(),
  paid: integer().notNull(),
  waiting: integer().notNull(),
  far: smallint().array().notNull(),
  city: integer(),
  busy: real(),
  queue: real(),
  late: integer(),
  stood: jsonb().$type<Stood>(),
  used: real(),
  cars: integer(),
  step: real(),
  each: real(),
  own: real(),
  pace: real(),
  // the machine, which may be that of several cities. Null: until 31 December 2026 only the first one said
  cpu: real(),
  memory: integer(),
  swap: integer(),
  disk: integer(),
  lent: real(),
  walk: real(),
  whole: jsonb().$type<Whole>(),
  main: real(),
  worst: real(),
  heaps: jsonb().$type<Heaps>(),
}, (t) => [primaryKey({ columns: [t.town, t.at] })]);

/** Everything of one advertiser together: posters, radio adverts and passengers of theirs, from one moment to another. See lib/packs.ts. */
export const packs = pgTable('packs', {
  id: text().primaryKey(),
  name: text().notNull(), // as drivers see it beside a passenger of theirs, and the advertiser over their numbers
  link: text().notNull().default(''), // what a passenger of theirs opens. A radio advert has one of its own
  small: text().notNull().default(''), // small print beside that, such as a warning that the law asks for
  adults: boolean().notNull().default(false), // their passengers come only to who has said that they are 18
  on: boolean('running').notNull().default(false),
  starts: timestamp({ withTimezone: true }), // null: as soon as it is on
  ends: timestamp({ withTimezone: true }), // null: until it is switched off
  share: integer(), // percentage of the shelters, for all their posters together. Without one they take turns with the others
  key: text().notNull(), // the end of the address where the advertiser sees their numbers. Another one, and the address of before is dead
  shared: boolean().notNull().default(true), // whether that page opens
  createdAt: now('created_at'),
  updatedAt: now('updated_at'),
}, (t) => [uniqueIndex('packs_key').on(t.key)]);

/** Which passengers of those with a `sponsor` in src/game/guests.js belong to which: each to one at the most. */
export const packGuests = pgTable('pack_guests', {
  guest: text().primaryKey(),
  packId: text('pack_id').notNull().references(() => packs.id, { onDelete: 'cascade' }),
}, (t) => [index('pack_guests_pack').on(t.packId)]);

/** Who has had one of these in their cab. Each player once in a package, however often the page is opened anew on the way. */
export const meetings = pgTable('meetings', {
  ride: uuid().notNull(), // the last part of that ride: a page that is opened anew gives it another name. No reference: a story that an admin deletes takes its ride along, and it was a meeting all the same
  packId: text('pack_id').notNull().references(() => packs.id, { onDelete: 'cascade' }),
  guest: text().notNull(),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  city: city(),
  at: now('at'),
  done: boolean().notNull().default(false), // they were driven to where they wanted to go
  opened: integer().notNull().default(0), // how often the driver opened the link
}, (t) => [primaryKey({ columns: [t.packId, t.guest, t.playerId] }), index('meetings_ride').on(t.ride), index('meetings_player').on(t.playerId)]);

/** Adverts in the bus shelters. The game's own are here only once somebody has switched them: they have no picture and no hash. See lib/ads.ts. */
export const ads = pgTable('ads', {
  id: text().primaryKey(),
  name: text().notNull().default(''),
  on: boolean('shown').notNull().default(true),
  share: integer(), // percentage of the shelters. Without one it takes turns with the others
  type: text(), // image/jpeg and so on
  hash: text(), // of the picture: its address changes with it
  picture: bytes(),
  packId: text('pack_id').references(() => packs.id, { onDelete: 'set null' }), // hangs only while that runs, and has its part of what that has
  createdAt: now('created_at'),
  updatedAt: now('updated_at'),
}, (t) => [index('ads_hash').on(t.hash)]);

/** Adverts for the cars' radios, set up in /admin/radio. See lib/radio.ts. */
export const radioAds = pgTable('radio_ads', {
  id: text().primaryKey(),
  name: text().notNull(),
  link: text().notNull().default(''), // with one, the drivers see it and the name while the advert plays
  on: boolean('playing').notNull().default(false),
  secs: real().notNull(),
  gain: real().notNull().default(1), // makes it as loud as the others
  hash: text().notNull(), // of the recording: its address changes with it
  sound: bytes().notNull(),
  city: text('only_in'), // only heard there. Null: in every city. Not called `city` as in `airings`: the version before joins the two and asks for `city`, without saying whose
  packId: text('pack_id').references(() => packs.id, { onDelete: 'set null' }), // plays only while that runs, and takes turns with the others of it
  createdAt: now('created_at'),
  updatedAt: now('updated_at'),
}, (t) => [index('radio_ads_hash').on(t.hash)]);

/** Every time one went out (server/adverts.ts). */
export const airings = pgTable('airings', {
  at: timestamp({ withTimezone: true }).primaryKey(), // its first word: there is only ever one on air, so pages and city server call it by this
  adId: text('ad_id').notNull().references(() => radioAds.id, { onDelete: 'cascade' }),
  city: city(), // each has breaks of its own
  byHand: boolean('by_hand').notNull().default(false),
  radios: integer().notNull(), // how many were on
  packId: text('pack_id').references(() => packs.id, { onDelete: 'set null' }), // for which package: an advert may be in another one tomorrow, and what was counted stays with the one that it was for
}, (t) => [index('airings_ad').on(t.adId), index('airings_pack').on(t.packId)]);

/** And everybody who heard it from beginning to end. */
export const hearings = pgTable('hearings', {
  at: timestamp({ withTimezone: true }).notNull().references(() => airings.at, { onDelete: 'cascade' }),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
}, (t) => [primaryKey({ columns: [t.at, t.playerId] }), index('hearings_player').on(t.playerId)]);

/** Who opened its link while it played, and how many times. */
export const openings = pgTable('openings', {
  at: timestamp({ withTimezone: true }).notNull().references(() => airings.at, { onDelete: 'cascade' }),
  playerId: uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' }),
  times: integer().notNull().default(1),
}, (t) => [primaryKey({ columns: [t.at, t.playerId] }), index('openings_player').on(t.playerId)]);

/** What drivers said to each other on the wireless, and an admin to all of them, while it is being checked: see lib/moderate.ts. After 48 hours nothing is left of it but the strikes, without a word of what was said, and those go when they no longer count. */
export const talks = pgTable('talks', {
  id: uuid().primaryKey().defaultRandom(),
  playerId: uuid('player_id').references(() => players.id, { onDelete: 'cascade' }), // null: an admin, from the base
  licence: integer(), // the number that the others saw, and null with an admin
  city: city(), // and where: every city has a wireless of its own
  channel: smallint().notNull().default(1), // and on which of its channels. There is a second one while the first is full (server/turns.ts). 0: on both, from the base
  at: timestamp({ withTimezone: true }).notNull(),
  secs: real().notNull(),
  text: text().notNull().default(''),
  strike: text({ enum: ['attack', 'hate', 'filth', 'contact', 'extreme', 'young'] }), // null: nothing wrong with it. extreme: support for Golden Dawn, Kasidiaris or the Nazis, for which one is off the air for good. young: no strike, and it never counts, but they said that they are a child, and are off the air for it
  why: text().notNull().default(''), // for the admin, in Greek. Without a strike: what lib/shield.ts would have done, while it only watches
  counts: boolean().notNull().default(true), // of a strike. Not one for what was said before they were cut off for the one before, and not one that an admin has taken back
  back: timestamp({ withTimezone: true }), // of a strike that took them off the air: until when. Whoever gets another one right after that is off it for longer. null: it did not, or it was before 27 Dec 2026
  carried: text().array().notNull().default([]), // of a strike: the passes that have gone to another browser since then, by their ids. It counts there as well: see follow() in lib/strikes.ts
  trouble: text(), // why it was not written down, or not checked
  doubt: real(), // of a line that nobody could check: how much Jev alone took it for an attack, contempt or filth, from 0 to 1. null: it was checked, or not even Jev has said
  role: real(), // how much it sounds like a real cabbie, from 0 to 1: see lib/thanks.ts. null: nobody asked
  thanks: text({ enum: ['sent', 'soon', 'most', 'told', 'bare'] }), // what came of it. null: it did not sound like one
  amiss: boolean().notNull().default(false), // an admin says that this was wrong
}, (t) => [index('talks_at').on(t.at), index('talks_player').on(t.playerId, t.at)]);
/** The accounts from which the AI is paid, once one of them was empty: see lib/spent.ts. */
export const spent = pgTable('spent', {
  account: text({ enum: ['claude', 'jev'] }).primaryKey(),
  since: timestamp({ withTimezone: true }).notNull(), // of the first refusal
  last: timestamp({ withTimezone: true }).notNull(),
  told: timestamp({ withTimezone: true }), // when an admin was written to about it
  over: timestamp({ withTimezone: true }), // null: it is still empty
});
/** How such a line sounded, while an admin has it recorded (lib/tapes.ts, which also deletes it after 48 hours). It goes with its line, and with the player. Only of drivers who have agreed to it. */
export const tapes = pgTable('tapes', {
  talkId: uuid('talk_id').primaryKey().references(() => talks.id, { onDelete: 'cascade' }),
  at: timestamp({ withTimezone: true }).notNull(), // that of the line
  agreed: smallint().notNull(), // to which rules of the wireless they had said yes (RULES in src/game/wire.js)
  sound: bytes().notNull(),
}, (t) => [index('tapes_at').on(t.at)]);
/** A stretch of the wireless that an admin keeps for longer, because the police may want it, until an admin deletes it. */
export const held = pgTable('held', {
  id: text().primaryKey(),
  city: city(),
  since: timestamp({ withTimezone: true }).notNull(),
  till: timestamp({ withTimezone: true }).notNull(),
  why: text().notNull(),
  createdAt: now('created_at'),
});
/** What was said in it, copied from `talks` and `tapes`. Tied to neither, nor to `players`: it stays when those are deleted. */
export const heldLines = pgTable('held_lines', {
  heldId: text('held_id').notNull().references(() => held.id, { onDelete: 'cascade' }),
  talkId: uuid('talk_id').notNull(),
  playerId: uuid('player_id'), // null: an admin, from the base
  licence: integer(),
  at: timestamp({ withTimezone: true }).notNull(),
  secs: real().notNull(),
  text: text().notNull(),
  strike: text(),
  channel: smallint().notNull().default(1),
  sound: bytes(), // null: it was not recorded
}, (t) => [primaryKey({ columns: [t.heldId, t.talkId] })]);

/** From which addresses each player came to the city, and when: see lib/bans.ts, which also deletes them. Not tied to `players`: somebody who is kept out and has everything about them deleted is still kept out. */
export const addresses = pgTable('addresses', {
  playerId: uuid('player_id').notNull(),
  ip: text().notNull(), // of the long ones the first half
  firstAt: now('first_at'),
  lastAt: now('last_at'),
  cutAt: timestamp('cut_at', { withTimezone: true }), // when they were taken off the wireless, by a strike or by hand, if they were here within the day before: whoever comes here for the first time after that waits as well
  erased: boolean().notNull().default(false), // they have had everything about them deleted while they were off the air or kept out. This goes as well when that ends
}, (t) => [primaryKey({ columns: [t.playerId, t.ip] }), index('addresses_ip').on(t.ip), index('addresses_last').on(t.lastAt)]);

/** Somebody who brings friends: the code of their link, /f/<code>. See lib/friends.ts. Not tied to `players`: whoever has never driven may have one. */
export const invites = pgTable('invites', {
  code: text().primaryKey(), // five signs
  playerId: uuid('player_id').notNull().unique(),
  key: text().notNull().unique(), // of the address with which they find their friends again in another browser. Only they see it
  device: text(), // what kind of browser they have, as a short word that nobody can read back. null: we made the code without them, for a receipt that they had sent
  createdAt: now('created_at'),
  opened: integer().notNull().default(0), // how many times somebody came to the game by it, the sender not counted since 26 Dec 2026, 21:00
  knew: integer().notNull().default(0), // and of these somebody who had finished a ride before, and so cannot count. Since then
  passId: text('pass_id').unique(), // what they got for it, one of `passes`
  toldAt: timestamp('told_at', { withTimezone: true }), // when the last thing happened that they have heard of in the cab: a friend counts, or the pass is there
});

/** And whoever came by it, before their first ride was over. A row stays with its sender, under a number that is nobody's, when a friend who has counted has everything about them deleted. */
export const invited = pgTable('invited', {
  playerId: uuid('player_id').primaryKey(),
  code: text().notNull().references(() => invites.code, { onDelete: 'cascade' }),
  at: now('at'),
  how: text({ enum: ['link', 'typed'] }).notNull(),
  device: text(), // as above
  countedAt: timestamp('counted_at', { withTimezone: true }),
  refused: text({ enum: ['home', 'network'] }), // why they do not count: they play where their sender does, or where two others have counted already
}, (t) => [index('invited_code').on(t.code)]);

/** Programs that have asked to be connected to the panel, by their own word: anybody can register, and it gives them nothing. See lib/connect.ts. */
export const connectors = pgTable('connectors', {
  id: text().primaryKey(),
  name: text().notNull(),
  redirects: jsonb().$type<string[]>().notNull(), // where an answer may be sent
  createdAt: now('created_at'),
  usedAt: timestamp('used_at', { withTimezone: true }), // when the admin last let it in
});

/** What a driver has: money, rides, stars, what is in the cab, the streets they know. The one copy that counts: the browser keeps another to play with (src/game/save.js). See lib/saves.ts. */
export const saves = pgTable('saves', {
  playerId: uuid('player_id').primaryKey().references(() => players.id, { onDelete: 'cascade' }),
  v: uuid().notNull(), // the page that has written last. A browser that does not know it has an old copy, or somebody else's
  items: jsonb().$type<Record<string, string>>().notNull().default({}), // as the browser keeps them, by the same names (src/game/saved.js)
  streets: jsonb().$type<Record<string, string>>().notNull().default({}), // of each city, and apart from the rest because they are long and seldom new
  moved: boolean().notNull().default(false), // it has gone to another browser, and here is nothing yet
  before: jsonb().$type<Record<string, string>>(), // the items as they were before a new game, for two weeks: whoever did not mean it can be helped
  beforeAt: timestamp('before_at', { withTimezone: true }),
  createdAt: now('created_at'),
  savedAt: now('saved_at'),
}, (t) => [index('saves_v').on(t.v)]);

/** A cab of one's own (lib/deeds.ts): bought once, and theirs for good. */
export const deeds = pgTable('deeds', {
  playerId: uuid('player_id').primaryKey().references(() => players.id, { onDelete: 'cascade' }),
  plate: text().notNull().unique(), // in Latin letters, TAE-1358. No two in all cities have the same
  city: city(), // where it was bought
  picked: boolean().notNull().default(false), // they have chosen its figures, which everybody may do once. Not if it came by chance
  listed: boolean().notNull().default(false), // it stands on /pinakides. Only since they have bought it or changed something on it in a garage that says so
  text: text().notNull().default(''), // on its doors, once it has been checked. What was refused is not kept
  shut: boolean().notNull().default(false), // an admin has taken a text off, and until they allow it again nothing new can be written
  tries: integer().notNull().default(0), // how many texts were handed in since then
  triesAt: timestamp('tries_at', { withTimezone: true }),
  at: now('at'),
});

/** Who went on driving into others, and what came of it: see lib/rams.ts. Not tied to `players`, like `addresses`. They are deleted after 30 days. */
export const rammings = pgTable('rammings', {
  id: uuid().primaryKey().defaultRandom(),
  city: text().notNull(),
  playerId: uuid('player_id').notNull(),
  licence: integer().notNull(), // their cab
  at: now('at'),
  kind: text({ enum: ['same', 'many'] }).notNull(), // into one cab, or into several
  hits: jsonb().$type<{ at: number; licence: number; why: string; force: number }[]>().notNull(), // the crashes that it was for. licence: of the other cab. Whose that was is not kept
  until: timestamp({ withTimezone: true }), // when they get a cab again. null: it was only being watched
  counts: boolean().notNull().default(true), // false: only watched, or an admin has taken it back
}, (t) => [index('rammings_player').on(t.playerId, t.at), index('rammings_at').on(t.at)]);

/** What `saves` keeps, on its way from one browser to another: a code, and once somebody has typed it in there, what came of it. See lib/moves.ts. Not tied to `players`: one of these numbers may be gone. */
export const moves = pgTable('moves', {
  id: uuid().primaryKey().defaultRandom(),
  hash: text().notNull().unique(), // of the code, which nobody can read back
  from: uuid('from_id').notNull(), // whoever had it. That browser keeps the number and has nothing any more
  to: uuid('to_id'), // the new number of whoever has it now. null: nobody has typed it in
  gone: uuid('gone_id'), // and the one that browser had until then, which is nobody's any more
  createdAt: now('created_at'),
  until: timestamp({ withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
}, (t) => [index('moves_from').on(t.from), index('moves_to').on(t.to), index('moves_gone').on(t.gone)]);

/** Who had a pass before whoever has it now, if their progress stayed behind when it went on: so that whoever pays can be found again after they have lost their browser. Only the last one, for 30 days, and not any more once that progress has come after the pass. See lib/left.ts. */
export const left = pgTable('left_behind', {
  passId: text('pass_id').primaryKey(),
  playerId: uuid('player_id').notNull(),
  at: now('at'), // when the pass went on
}, (t) => [index('left_player').on(t.playerId)]);

/** Who may come into /admin with a letter to their address, and what they may do there: see lib/accounts.ts. */
export const accounts = pgTable('accounts', {
  id: text().primaryKey(),
  email: text().notNull().unique(), // in small letters
  role: text({ enum: ['admin', 'reader'] }).notNull(),
  createdAt: now('created_at'),
  seenAt: timestamp('seen_at', { withTimezone: true }), // when they last came in with a link
});

/** The links that were sent to them, only as hashes. Each goes with its first use. */
export const links = pgTable('links', {
  hash: text().primaryKey(),
  accountId: text('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  until: timestamp({ withTimezone: true }).notNull(),
}, (t) => [index('links_account').on(t.accountId)]);

/** What was let in to /mcp: whoever holds its token can do what the one can who let it in. It ends with its row. */
export const connections = pgTable('connections', {
  id: text().primaryKey(),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'cascade' }), // who let it in. Null: somebody with the password, who may do everything
  client: text().notNull(), // the program: an id from `connectors`, or the address of its own description
  name: text().notNull(),
  host: text().notNull(), // where the answer was sent
  lock: text().notNull(), // made from the admin's password and our address: with another one it is good for nothing
  createdAt: now('created_at'),
  usedAt: timestamp('used_at', { withTimezone: true }),
});

/** The codes and tokens of a connection, only as hashes. One that was used stays until its time is over: if it comes again, somebody has a copy. */
export const tokens = pgTable('tokens', {
  hash: text().primaryKey(),
  connectionId: text('connection_id').notNull().references(() => connections.id, { onDelete: 'cascade' }),
  kind: text({ enum: ['code', 'access', 'refresh'] }).notNull(),
  until: timestamp({ withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  redirect: text(), // of a code: where it was sent, and what its verifier has to match
  challenge: text(),
}, (t) => [index('tokens_connection').on(t.connectionId)]);

/** The streamers whom an admin has approved to pick up their followers: see lib/riders.ts. */
export const streamers = pgTable('streamers', {
  login: text().primaryKey(), // their channel on Twitch, in small letters, as in its address
  twitchId: text('twitch_id'), // and the number that it has there, once they have logged in themselves
  name: text(), // as they write it
  playerId: uuid('player_id').references(() => players.id, { onDelete: 'set null' }), // in whose browser they play: the one in which they have logged in last
  addedAt: now('added_at'),
  openAt: timestamp('open_at', { withTimezone: true }), // since when their list is open. null: it is closed
  lookedAt: timestamp('looked_at', { withTimezone: true }), // when their page last asked who waits. Without it nobody is picked, so the list counts as closed
}, (t) => [index('streamers_player').on(t.playerId)]);

/** Who waits for one of them, or has been in their cab. Deleted a day after they were last seen, unless the streamer has blocked them. state out: put out of the cab, which alone keeps nobody away. */
export const riders = pgTable('riders', {
  id: uuid().primaryKey().defaultRandom(),
  login: text().notNull().references(() => streamers.login, { onDelete: 'cascade' }),
  twitchId: text('twitch_id').notNull(), // whoever is blocked does not come back with another browser
  name: text().notNull(), // what the streamer and those who watch read over their head. '' once they have had everything deleted
  playerId: uuid('player_id'), // null: the same
  state: text({ enum: ['mic', 'wait', 'called', 'comes', 'missed', 'rode', 'out'] }).notNull().default('wait'), // mic: their page has not heard them speak yet, and nobody is picked without that. called: picked, and has a few seconds to say that they come. missed: they have not. rode: they have been in the cab
  blocked: boolean().notNull().default(false), // the streamer does not want them in the cab any more, and can take that back
  joinedAt: now('joined_at'),
  seenAt: now('seen_at'), // whose page has gone is not picked
  rodeAt: timestamp('rode_at', { withTimezone: true }), // whoever has been in the cab comes after all who have not
  ride: uuid(), // what this one try is called, in the city as well
  until: timestamp({ withTimezone: true }), // and until when they can say that they come
  city: text(), // on which city server the cab is
  places: jsonb().$type<{ name: string; km: number }[]>(), // where they can go from there
  place: smallint(), // and which of these they have chosen
}, (t) => [uniqueIndex('riders_one').on(t.login, t.twitchId), index('riders_player').on(t.playerId), index('riders_ride').on(t.ride)]);
