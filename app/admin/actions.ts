'use server';
// What the forms in /admin send. The work itself is in lib/, where Claude does the same (lib/mcp.ts): whoever adds an action here adds a tool for it there, in the same pull request, and lib/mcp.test.ts looks out for it.
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { add as addTo, ask, drop as dropFrom, setRole as putRole, use } from '@/lib/accounts';
import { headed, heading, known, me, onward, plays, requireAdmin, requireReader, signIn, signOut, welcome } from '@/lib/admin';
import { light, takeDown } from '@/lib/ads';
import { built, cityOf, putOut } from '@/lib/city';
import { moment } from '@/lib/crowd';
import { bring as bringThings, allow as allowPass, drop as dropPass } from '@/lib/codes';
import { disconnect } from '@/lib/connect';
import { forgive as takeBack } from '@/lib/moderate';
import { type Claim, type Claimed, claim } from '@/lib/claims';
import { DOORS, type Doors } from '@/lib/doors';
import { named } from '@/lib/player';
import { GONE, approveStreamer, fillPack, removeStreamer, savePack as keepPack, ban as keepOut, breaks as setBreaks, change as changeCity, dropQuestion, eraseRide, giveCodes as makeCodes, givePass as handPass, headlines as readNews, invent as write, license as setLicences, openCity, playNow, poster, overflow as setOverflow, radioAd as saveRadioAd, saveQuestion, shares, silence as setQuiet, speaks as setSpeakers, turnQuestion, type Told } from '@/lib/panel';
import { dropPack as erasePack, newKey } from '@/lib/packs';
import { KINDS, type Prices } from '@/lib/passes';
import { voiced } from '@/lib/prompts';
import { type Plan, again, setPrices } from '@/lib/prices';
import { drop as dropAd, turnOn } from '@/lib/radio';
import { bringOut, isApp } from '@/lib/releases';
import { wipe } from '@/lib/deeds';
import { UNGIVEN, give, restore } from '@/lib/saves';
import { keepPass as holdPass } from '@/lib/refunds';
import { GIFTS, HOLDERS, LEAST, MODES, MONTHS, SECONDS, THIRDS, DAILY as MOST_REWARDS, type Mode, READINGS, STANDS, STORIES, MOST_ANSWERS, TUTORIALS } from '@/lib/settings';
import { unpark as giveBack } from '@/lib/rams';
import { GUARDS } from '@/lib/shield';
import { tries as tryStory } from '@/lib/story';
import { type Term, brief, isTerm, until } from '@/lib/terms';
import { hold as holdStretch, release as letGo } from '@/lib/tapes';
import { correct } from '@/lib/thanks';
import { dropUpdate as eraseUpdate, pinUpdate as holdUpdate, saveUpdate as keepUpdate } from '@/lib/updates';
import { GIVES } from '@/src/game/bought.js';
import { LIMIT as HEAVY } from '@/src/game/onair.js';
import { LIMIT } from '@/src/world/posters.js';

export type { Told };
export type Priced = { ok?: string; error?: string; plan?: Plan; to?: Prices } | null;
const text = (f: FormData, name: string, max = 300) => String(f.get(name) || '').replace(/\s+/g, ' ').trim().slice(0, max);
/** The city that a form is about: every page says which one it means. */
const town = (f: FormData) => { const id = cityOf(text(f, 'city')); return built().includes(id) ? id : cityOf(null); };
/** What was uploaded, or nothing. One byte more than allowed is enough to be refused. */
async function sent(f: FormData, name: string, most: number) {
  const file = f.get(name);
  return file instanceof File && file.size > 0 ? Buffer.from(await file.slice(0, most + 1).arrayBuffer()) : undefined;
}

export async function enter(_: string | null, f: FormData) {
  const error = await signIn(String(f.get('password') || '').slice(0, 200));
  if (error) return error;
  redirect(onward(f.get('to')));
}
/** Whoever has an account asks for a link, and then comes with it: from the letter they get to a page with one button, and that sends this. */
export async function sendLink(_: Told, f: FormData): Promise<Told> {
  await heading(f.get('to'));
  return ask(text(f, 'email'), await known(), await headers(), after);
}
export async function openLink(_: string | null, f: FormData): Promise<string | null> {
  const got = await use(text(f, 'token', 100));
  if (!got) return 'Αυτός ο σύνδεσμος δεν ισχύει πια. Ανοίγει μία φορά και για λίγη ώρα.';
  await welcome(got);
  redirect(await headed());
}
export async function leave() {
  await signOut();
  redirect('/admin/login');
}
export async function addAccount(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await addTo(text(f, 'email'), text(f, 'role'), (await me())!);
  revalidatePath('/admin/people');
  return told;
}
export async function setRole(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await putRole(text(f, 'id'), text(f, 'role'), (await me())!);
  revalidatePath('/admin/people');
  return told;
}
export async function dropAccount(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await dropFrom(text(f, 'id'), (await me())!);
  revalidatePath('/admin/people');
  return told;
}
/** Ends what Claude, or another program, was let in for. The one thing that a reader may do here: what they let in themselves they can also put out. */
export async function unplug(f: FormData) {
  const who = await requireReader();
  await disconnect(text(f, 'id', 40), who.role === 'admin' ? undefined : who.id);
  revalidatePath('/admin/claude');
}

const read = (f: FormData) => ({ el: text(f, 'el'), en: text(f, 'en'), startEl: text(f, 'startEl'), startEn: text(f, 'startEn'), moment: text(f, 'moment'), old: f.get('old') === 'on', tourist: f.get('tourist') === 'on', city: f.get('here') === 'on' ? cityOf(text(f, 'city')) : null });
async function save(f: FormData, id?: string): Promise<Told> {
  await requireAdmin();
  const { ok, error } = (await saveQuestion(read(f), id))!;
  if (error) return { error };
  after(() => voiced());
  revalidatePath('/admin/questions');
  return { ok };
}
export async function add(_: Told, f: FormData): Promise<Told> {
  return save(f);
}
export async function change(_: Told, f: FormData): Promise<Told> {
  return save(f, text(f, 'id') || '-');
}
export async function turn(f: FormData) {
  await requireAdmin();
  const to = text(f, 'to');
  if (to === 'on' || to === 'off') await turnQuestion(text(f, 'id'), to === 'on');
  after(() => voiced());
  revalidatePath('/admin/questions');
}
export async function headlines(_: Told, _f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await readNews();
  after(() => voiced());
  revalidatePath('/admin/questions');
  return told;
}
export async function drop(f: FormData) {
  await requireAdmin();
  await dropQuestion(text(f, 'id'));
  revalidatePath('/admin/questions');
}
export async function invent(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const { ok, error } = (await write({ n: +text(f, 'count'), theme: text(f, 'theme', 500), tourist: f.get('tourist') === 'on', city: town(f) }))!;
  revalidatePath('/admin/questions');
  return ok ? { ok } : { error };
}

export async function erase(f: FormData) {
  await requireAdmin();
  await eraseRide(text(f, 'id'));
  revalidatePath('/admin/stories');
}

export async function giveCodes(_: Told, f: FormData): Promise<Told & { codes?: string[] }> {
  await requireAdmin();
  const made = await makeCodes({ kind: text(f, 'kind'), name: text(f, 'name', 60), hours: +text(f, 'hours'), fine: text(f, 'fine') === 'on', skip: text(f, 'fine') === 'skip', n: Math.floor(+text(f, 'n') || 1), things: f.getAll('things').map(String) });
  revalidatePath('/admin/codes');
  return made;
}
/** Takes one back, or makes the same one good again. */
export async function allowCode(f: FormData) {
  await requireAdmin();
  await allowPass(text(f, 'id'), text(f, 'to') === 'on');
  revalidatePath('/admin/codes');
}
/** What a code that is there already puts into the cab. */
export async function codeThings(f: FormData) {
  await requireAdmin();
  const things = f.getAll('things').map(String);
  if (things.every((t) => GIVES.includes(t))) await bringThings([text(f, 'id')], things);
  revalidatePath('/admin/codes');
}
export async function dropCode(f: FormData) {
  await requireAdmin();
  await dropPass(text(f, 'id'));
  revalidatePath('/admin/codes');
}

// What can be done to a player, from any page (app/admin/(in)/player.tsx), which asks for itself anew afterwards. term: for how long, or null to take it back.
const player = (id: unknown) => typeof id === 'string' && /^[\w-]{1,60}$/.test(id);
export async function silence(id: string, term: Term | null, protect = false): Promise<Told> {
  await requireAdmin();
  if (!player(id) || !(term === null || isTerm(term))) return { error: GONE };
  return await setQuiet(id, term ? until(term) : 0, protect === true), null;
}
export async function ban(id: string, term: Term | null): Promise<Told> {
  await requireAdmin();
  if (!player(id) || !(term === null || (isTerm(term) && !brief(term)))) return { error: GONE };
  return await keepOut(id, term ? until(term) : 0), null;
}
/** What they had before a new game is theirs again. */
export async function bringBack(id: string): Promise<Told> {
  await requireAdmin();
  return player(id) && (await restore(id)) ? null : { error: GONE };
}
/** A code for the progress of somebody whose browser is gone, if what they say fits. mine: the player that they are now, by the first letters. */
export async function claimProgress(c: Claim): Promise<Claimed> {
  await requireAdmin();
  const day = (d: unknown) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)), n = (v: unknown) => v === undefined || (typeof v === 'number' && v >= 0 && v < 1e7), [old, mine] = await Promise.all([c?.old, c?.mine].map((w) => named(String(w || '').trim().toLowerCase())));
  if (!old || !mine) return { error: 'Δεν βρέθηκε παίκτης με αυτόν τον κωδικό.' };
  if (!day(c.last) || (c.first !== undefined && !day(c.first)) || !n(c.rides) || !n(c.euros) || !Array.isArray(c.things)) return { error: 'Γράψτε ποια μέρα οδήγησε τελευταία φορά, και ό,τι άλλο σας είπε.' };
  const who = await me();
  return claim({ old, mine, city: cityOf(c.city), last: c.last, first: c.first, rides: c.rides, euros: c.euros, things: c.things.map(String) }, who?.email || 'κωδικός διαχείρισης');
}
/** What stands on the doors of their own cab comes off and they can write nothing more, or they may again. */
export async function shutDoor(id: string, shut: boolean): Promise<Told> {
  await requireAdmin();
  return typeof id === 'string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id) && (await wipe(id, shut === true)) ? null : { error: GONE };
}
/** A pass, for nothing. */
export async function givePass(id: string, hours: number): Promise<Told> {
  await requireAdmin();
  return typeof id === 'string' && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/.test(id) ? handPass(id, hours) : { error: GONE };
}
/** Things for the cab, for nothing. */
export async function giveThings(id: string, things: string[]): Promise<Told> {
  await requireAdmin();
  if (!player(id) || !Array.isArray(things) || !things.length || !things.every((t) => GIVES.includes(t))) return { error: GONE };
  const is = await give(id, things);
  return typeof is === 'string' ? { error: UNGIVEN[is] } : null;
}
export async function expel(id: string): Promise<Told> {
  await requireAdmin();
  return putOut(String(id)).then(() => null, (e) => (console.warn('[admin] out:', (e as Error).message), { error: 'Η πόλη δεν απαντάει. Δοκιμάστε ξανά σε λίγο.' }));
}
export async function license(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await setLicences(Math.round(+text(f, 'licences')), town(f));
  revalidatePath('/admin', 'layout');
  return told;
}
export async function overflow(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const [opens, stays] = ['opens', 'stays'].map((n) => (text(f, n) ? +text(f, n) : NaN)), told = await setOverflow(town(f), opens, stays);
  revalidatePath('/admin', 'layout');
  return told;
}
export async function opens(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const to = text(f, 'to') as Doors, told = DOORS.includes(to) ? await openCity(cityOf(text(f, 'city')), to) : { error: 'Κάτι δεν πάει καλά με τη φόρμα.' };
  revalidatePath('/admin', 'layout');
  return told;
}
export async function finer(f: FormData) {
  await requireAdmin();
  await changeCity({ fine: text(f, 'to') === 'on' });
  revalidatePath('/admin/money/prices');
}
/** What the passes cost. Without `seen` it only says what that would do, and with it whoever sends it has read how much money goes back (lib/prices.ts). */
export async function changePrices(_: Priced, f: FormData): Promise<Priced> {
  await requireAdmin();
  const cents = (name: string) => Math.round(Number(text(f, name, 12).replace(',', '.') || NaN) * 100), to = Object.fromEntries(KINDS.map((k) => [k, cents(k)])) as Prices, seen = text(f, 'seen', 120);
  const r = await setPrices(to, { refund: f.get('refund') === 'on', ...(seen && { seen }) });
  if ('error' in r) return { error: r.error };
  if (!r.set) return { plan: r.plan, to };
  revalidatePath('/admin/money', 'layout');
  return { ok: r.plan.all.passes ? 'Οι νέες τιμές ισχύουν. Οι επιστροφές φεύγουν σε δέκα λεπτά.' : 'Οι νέες τιμές ισχύουν.' };
}
/** Those that Stripe has refused for good, once more. */
export async function retryRebates() {
  await requireAdmin();
  await again();
  revalidatePath('/admin/money/prices');
}
export async function wireless(f: FormData) {
  await requireAdmin();
  await changeCity({ radio: text(f, 'to') === 'on' });
  revalidatePath('/admin', 'layout'); // the bar that listens to it is on every page
}
/** Who may speak on it in one city. */
export async function speaks(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const to = text(f, 'to') as Mode, told = MODES.includes(to) ? await setSpeakers(to, town(f)) : { error: 'Κάτι δεν πάει καλά με τη φόρμα.' };
  for (const page of ['', '/wireless', '/wireless/settings']) revalidatePath(`/admin${page}`);
  return told;
}
export async function moderate(f: FormData) {
  await requireAdmin();
  await changeCity({ moderate: text(f, 'to') === 'on' });
  revalidatePath('/admin/wireless/settings');
}
/** Whether the sound of it is kept for as long as the words. */
export async function record(f: FormData) {
  await requireAdmin();
  await changeCity({ tape: text(f, 'to') === 'on' });
  revalidatePath('/admin/wireless/settings');
}
/** Keeps a stretch of the wireless for longer than that. since, till: as somebody types them, in the time of Athens. */
export async function hold(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const [since, till] = ['since', 'till'].map((name) => moment(text(f, name, 19)));
  if (!since || !till) return { error: 'Γράψτε από πότε ως πότε.' };
  const r = await holdStretch(town(f), since, till, text(f, 'why'));
  revalidatePath('/admin/wireless/held');
  return 'error' in r ? r : { ok: `Κρατήθηκε: ${r.lines === 1 ? '1 γραμμή' : `${r.lines} γραμμές`}, με ήχο ${r.taped}.` };
}
export async function release(f: FormData) {
  await requireAdmin();
  await letGo(text(f, 'id', 20));
  revalidatePath('/admin/wireless/held');
}
/** Whether drivers who talk like cabbies are thanked. */
export async function thank(f: FormData) {
  await requireAdmin();
  await changeCity({ thanks: text(f, 'to') === 'on' ? 'on' : 'off' });
  revalidatePath('/admin/wireless/settings');
}
/** Whether the check also looks after children and after one whom several go for (lib/shield.ts): not at all, only on paper, or really. */
export async function guard(f: FormData) {
  await requireAdmin();
  const to = GUARDS.find((g) => g === text(f, 'to'));
  if (to) await changeCity({ guard: to });
  revalidatePath('/admin/wireless/settings');
}
/** The same for one part of that alone: whoever goes on courting a driver who does not want it. */
export async function courting(f: FormData) {
  await requireAdmin();
  const to = GUARDS.find((g) => g === text(f, 'to'));
  if (to) await changeCity({ courting: to });
  revalidatePath('/admin/wireless/settings');
}
/** Whether the city does something about those who go on driving into others (lib/rams.ts): not at all, only on paper, or really. */
export async function ramming(f: FormData) {
  await requireAdmin();
  const to = GUARDS.find((g) => g === text(f, 'to'));
  if (to) await changeCity({ ramming: to });
  revalidatePath('/admin/players/barred');
}
/** One of them does not count, and whoever has no cab because of it gets one again. */
export async function unpark(f: FormData) {
  await requireAdmin();
  const id = text(f, 'id', 36);
  if (/^[\da-f-]{36}$/.test(id)) await giveBack(id);
  revalidatePath('/admin/players/barred');
}
/** Whether the wireless has a second channel: only while the first is full, always, or never. */
export async function second(f: FormData) {
  await requireAdmin();
  const to = SECONDS.find((s) => s === text(f, 'to'));
  if (to) await changeCity({ second: to });
  revalidatePath('/admin/wireless');
}
/** Whether those who have driven for long have a channel of their own: always, or never. */
export async function third(f: FormData) {
  await requireAdmin();
  const to = THIRDS.find((s) => s === text(f, 'to'));
  if (to) await changeCity({ third: to });
  revalidatePath('/admin/wireless');
}
/** Whether streamers can pick up their followers. */
export async function followers(f: FormData) {
  await requireAdmin();
  const to = THIRDS.find((s) => s === text(f, 'to'));
  if (to) await changeCity({ riders: to });
  revalidatePath('/admin/wireless/followers');
}
/** One more streamer who can. */
export async function addStreamer(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await approveStreamer(text(f, 'channel'));
  revalidatePath('/admin/wireless/followers');
  return told;
}
export async function dropStreamer(f: FormData) {
  await requireAdmin();
  await removeStreamer(text(f, 'login'));
  revalidatePath('/admin/wireless/followers');
}
/** Whether players can bring three friends for a pass, and how many of these there are in a day. */
export async function bring(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const friends = STANDS.find((s) => s === text(f, 'to')), rewards = Number(text(f, 'rewards'));
  if (!friends || !Number.isInteger(rewards) || rewards < 0 || rewards > MOST_REWARDS) return { error: `Τα πάσα την ημέρα είναι από 0 ως ${MOST_REWARDS}.` };
  await changeCity({ friends, rewards });
  revalidatePath('/admin/players/friends');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** Whether the first passenger of those who are new says how things are done, for how many of them it is tried, and how many answers there are from these passengers in a day. */
export async function greet(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const tutorial = TUTORIALS.find((s) => s === text(f, 'to')), share = Number(text(f, 'share')), answers = Number(text(f, 'answers'));
  if (!tutorial || !Number.isInteger(share) || share < 1 || share > 100) return { error: 'Στη δοκιμή μπαίνουν από 1 ως 100 στους 100.' };
  if (!text(f, 'answers') || !Number.isInteger(answers) || answers < 0 || answers > MOST_ANSWERS) return { error: `Οι απαντήσεις την ημέρα είναι από 0 ως ${MOST_ANSWERS}.` };
  await changeCity({ tutorial, tutorialShare: share, tutorialAnswers: answers });
  revalidatePath('/admin/players/first');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** The story that goes on between rides (lib/story.ts): for whom, and how often it is read in a day. */
export async function tellOn(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const story = STORIES.find((s) => s === text(f, 'to')), most = Number(text(f, 'readings') || NaN), share = Number(text(f, 'share'));
  if (!Number.isInteger(share) || share < 1 || share > 100) return { error: 'Στη δοκιμή μπαίνουν από 1 ως 100 στους 100.' };
  if (!story || !Number.isInteger(most) || most < 0 || most > READINGS) return { error: `Οι αναγνώσεις την ημέρα είναι από 0 ως ${READINGS}.` };
  await changeCity({ story, storyShare: share, storyReadings: most });
  revalidatePath('/admin/players/story');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** And for whoever plays in the browser from which this comes, whatever the switch says. */
export async function tellMe(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const player = await plays(), on = text(f, 'on') === '1';
  if (!player) return { error: 'Ανοίξτε πρώτα το παιχνίδι σε αυτόν τον browser και ξεκινήστε μια βάρδια.' };
  await tryStory(player, on);
  revalidatePath('/admin/players/story');
  return { ok: on ? 'Άνοιξε για εσάς.' : 'Έκλεισε για εσάς.' };
}
/** How many passes for two hours one of the rare passengers leaves in a day (lib/gift.ts). */
export async function leavePasses(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const gifts = Number(text(f, 'gifts') || NaN);
  if (!Number.isInteger(gifts) || gifts < 0 || gifts > GIFTS) return { error: `Τα πάσα την ημέρα είναι από 0 ως ${GIFTS}.` };
  await changeCity({ gifts });
  revalidatePath('/admin/codes');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** From how many days without the wireless or outside of the city the money goes back by itself (lib/owed.ts). */
export async function refundMuted(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const refundDays = Number(text(f, 'days') || NaN);
  if (!Number.isInteger(refundDays) || refundDays < 0 || refundDays > MONTHS || (refundDays && refundDays < LEAST)) return { error: `Οι μέρες είναι από ${LEAST} ως ${MONTHS}, ή 0.` };
  await changeCity({ refundDays });
  revalidatePath('/admin/money/sales');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** One of them keeps the pass, and gets no money. */
export async function keepPass(f: FormData) {
  await requireAdmin();
  await holdPass(text(f, 'id', 36));
  revalidatePath('/admin/money/sales');
}
/** With how many players holding a pass no more are sold (sold() in lib/pay.ts). */
export async function capPasses(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const cap = Number(text(f, 'cap') || NaN);
  if (!Number.isInteger(cap) || cap < 0 || cap > HOLDERS) return { error: `Το όριο είναι από 0 ως ${HOLDERS}.` };
  await changeCity({ cap });
  revalidatePath('/admin/codes');
  return { ok: 'Αποθηκεύτηκε.' };
}
/** What AI made of one line of theirs was wrong, or it was right after all. */
export async function mark(f: FormData) {
  await requireAdmin();
  await correct(text(f, 'id', 36), text(f, 'to') === 'on');
  revalidatePath('/admin/wireless/said');
}
/** A strike, given by AI. */
export async function forgive(f: FormData) {
  await requireAdmin();
  await takeBack(text(f, 'id', 36));
  for (const page of ['', '/said', '/strikes']) revalidatePath(`/admin/wireless${page}`);
}

/** For everybody, for one city, or there only for those who have driven already: «thessaloniki past». */
const whom = (f: FormData) => { const [city, past] = text(f, 'city').split(' '); return f.has('city') ? { city: city ? cityOf(city) : null, past: past === 'past' } : {}; };
/** to: on lets it go out, off keeps it as a draft. Without it only the words change. An empty time says nothing, also of one that has one already. */
export async function saveUpdate(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const to = text(f, 'to'), told = await keepUpdate({ id: text(f, 'id', 20) || undefined, title: text(f, 'title'), text: String(f.get('text') || '').slice(0, 5000), reload: f.get('reload') === 'on', ...whom(f), ...(to && { out: to === 'on' }), at: to === 'off' ? undefined : text(f, 'at', 19) || undefined });
  revalidatePath('/admin/updates');
  return 'error' in told ? told : { ok: told.ok };
}
export async function sendUpdate(f: FormData) {
  await requireAdmin();
  await keepUpdate({ id: text(f, 'id', 20) || '-', out: text(f, 'to') === 'on' });
  revalidatePath('/admin/updates');
}
export async function pinUpdate(f: FormData) {
  await requireAdmin();
  await holdUpdate(text(f, 'id', 20), text(f, 'to') === 'on');
  revalidatePath('/admin/updates');
}
export async function dropUpdate(f: FormData) {
  await requireAdmin();
  await eraseUpdate(text(f, 'id', 20));
  revalidatePath('/admin/updates');
}

/** The newest version of one of our own apps. sure: they have ticked that older ones may be shut out. */
export async function nameRelease(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const app = text(f, 'app', 10);
  if (!isApp(app)) return { error: 'Διαλέξτε εφαρμογή.' };
  const told = await bringOut(app, { version: text(f, 'version', 20), url: text(f, 'url', 1000), news: String(f.get('news') || '').slice(0, 1000), lowest: text(f, 'lowest', 20), unchecked: f.get('unchecked') === 'on' }, f.get('sure') === 'on');
  revalidatePath('/admin/updates/apps');
  return told;
}

export async function advertise(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const { ok, error } = (await poster({ id: text(f, 'id', 20) || undefined, name: text(f, 'name', 60), picture: await sent(f, 'picture', LIMIT), pack: text(f, 'pack', 20) || null }))!;
  revalidatePath('/admin/packs');
  revalidatePath('/admin/ads');
  return ok ? { ok } : { error };
}
export async function hang(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const error = await light(text(f, 'id', 20), text(f, 'to') === 'on');
  revalidatePath('/admin/packs');
  revalidatePath('/admin/ads');
  return error ? { error } : null;
}
/** An empty field: takes turns with the others. */
export async function share(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await shares(new Map([...f.keys()].filter((k) => k.startsWith('share ')).map((k) => [k.slice(6), text(f, k, 9) ? +text(f, k, 9) : null])));
  revalidatePath('/admin/ads');
  return told;
}
export async function unhang(f: FormData) {
  await requireAdmin();
  await takeDown(text(f, 'id', 20));
  revalidatePath('/admin/ads');
}

export async function radioAd(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await saveRadioAd({ id: text(f, 'id', 20) || undefined, name: text(f, 'name', 60), link: text(f, 'link', 300), ...(f.has('city') && { city: text(f, 'city', 40) || null }), gain: +text(f, 'gain', 24), pack: text(f, 'pack', 20) || null, sound: await sent(f, 'sound', HEAVY) });
  revalidatePath('/admin/packs');
  revalidatePath('/admin/radio');
  return told;
}
export async function switchRadio(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  await turnOn(text(f, 'id', 20), text(f, 'to') === 'on');
  revalidatePath('/admin/packs');
  revalidatePath('/admin/radio');
  return null;
}
export async function dropRadio(f: FormData) {
  await requireAdmin();
  await dropAd(text(f, 'id', 20));
  revalidatePath('/admin/radio');
}
export async function breaks(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await setBreaks(+text(f, 'breaks', 9));
  revalidatePath('/admin/radio');
  return told;
}
export async function broadcastAd(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const told = await playNow(text(f, 'id', 20));
  revalidatePath('/admin/radio');
  return told;
}

// ---- packages of adverts, /admin/packs
/** What a form leaves out stays as it is: the switch sends only whether it is on. */
export async function savePack(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const has = (k: string) => f.has(k), share = text(f, 'share', 9);
  const { ok, error } = (await keepPack({
    id: text(f, 'id', 20) || undefined, ...(has('name') && { name: text(f, 'name', 60) }), ...(has('link') && { link: text(f, 'link', 300) }), ...(has('small') && { small: text(f, 'small', 90) }), ...(has('starts') && { starts: text(f, 'starts', 20) }), ...(has('ends') && { ends: text(f, 'ends', 20) }),
    ...(has('share') && { share: share ? +share : null }), ...(has('adults') && { adults: text(f, 'adults') === 'on' }), ...(has('on') && { on: text(f, 'on') === 'on' }), ...(has('shared') && { shared: text(f, 'shared') === 'on' }),
  }))!;
  revalidatePath('/admin/radio');
  revalidatePath('/admin/packs');
  return ok ? { ok } : { error };
}
/** pack: empty takes it out. */
export async function packUp(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const what = text(f, 'what', 10);
  const told = what === 'poster' || what === 'radio' || what === 'guest' ? await fillPack(what, text(f, 'id', 40), text(f, 'pack', 20) || null) : { error: GONE };
  revalidatePath('/admin/radio');
  revalidatePath('/admin/packs');
  return told;
}
export async function renewPack(f: FormData) {
  await requireAdmin();
  await newKey(text(f, 'id', 20));
  revalidatePath('/admin/packs');
}
export async function dropPack(f: FormData) {
  await requireAdmin();
  await erasePack(text(f, 'id', 20));
  revalidatePath('/admin/radio');
  revalidatePath('/admin/packs');
}
