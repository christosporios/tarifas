'use server';
// What the forms in /admin send. The work itself is in lib/, where Claude does the same (lib/mcp.ts): whoever adds an action here adds a tool for it there, in the same pull request, and lib/mcp.test.ts looks out for it.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { onward, requireAdmin, signIn, signOut } from '@/lib/admin';
import { light, takeDown } from '@/lib/ads';
import { built, cityOf, putOut } from '@/lib/city';
import { allow as allowPass, drop as dropPass } from '@/lib/codes';
import { disconnect } from '@/lib/connect';
import { forgive as takeBack } from '@/lib/moderate';
import { DOORS, type Doors } from '@/lib/doors';
import { GONE, ban as keepOut, breaks as setBreaks, change as changeCity, dropQuestion, eraseRide, giveCodes as makeCodes, headlines as readNews, invent as write, license as setLicences, openCity, playNow, poster, radioAd as saveRadioAd, saveQuestion, shares, silence as setQuiet, turnQuestion, type Told } from '@/lib/panel';
import { voiced } from '@/lib/prompts';
import { drop as dropAd, turnOn } from '@/lib/radio';
import { type Term, isTerm, until } from '@/lib/terms';
import { correct } from '@/lib/thanks';
import { dropUpdate as eraseUpdate, pinUpdate as holdUpdate, saveUpdate as keepUpdate } from '@/lib/updates';
import { LIMIT as HEAVY } from '@/src/game/onair.js';
import { LIMIT } from '@/src/world/posters.js';

export type { Told };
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
export async function leave() {
  await signOut();
  redirect('/admin/login');
}
/** Ends what Claude, or another program, was let in for. */
export async function unplug(f: FormData) {
  await requireAdmin();
  await disconnect(text(f, 'id', 40));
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
  const made = await makeCodes({ kind: text(f, 'kind'), name: text(f, 'name', 60), hours: +text(f, 'hours'), fine: text(f, 'fine') === 'on', n: Math.floor(+text(f, 'n') || 1) });
  revalidatePath('/admin/codes');
  return made;
}
/** Takes one back, or makes the same one good again. */
export async function allowCode(f: FormData) {
  await requireAdmin();
  await allowPass(text(f, 'id'), text(f, 'to') === 'on');
  revalidatePath('/admin/codes');
}
export async function dropCode(f: FormData) {
  await requireAdmin();
  await dropPass(text(f, 'id'));
  revalidatePath('/admin/codes');
}

// What can be done to a player, from any page (app/admin/(in)/player.tsx), which asks for itself anew afterwards. term: for how long, or null to take it back.
const player = (id: unknown) => typeof id === 'string' && /^[\w-]{1,60}$/.test(id);
export async function silence(id: string, term: Term | null): Promise<Told> {
  await requireAdmin();
  if (!player(id) || !(term === null || isTerm(term))) return { error: GONE };
  return await setQuiet(id, term ? until(term) : 0), null;
}
export async function ban(id: string, term: Term | null): Promise<Told> {
  await requireAdmin();
  if (!player(id) || !(term === null || isTerm(term))) return { error: GONE };
  return await keepOut(id, term ? until(term) : 0), null;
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
export async function wireless(f: FormData) {
  await requireAdmin();
  await changeCity({ radio: text(f, 'to') === 'on' });
  revalidatePath('/admin', 'layout'); // the bar that listens to it is on every page
}
export async function moderate(f: FormData) {
  await requireAdmin();
  await changeCity({ moderate: text(f, 'to') === 'on' });
  revalidatePath('/admin/wireless/settings');
}
/** Whether drivers who talk like cabbies are thanked. */
export async function thank(f: FormData) {
  await requireAdmin();
  await changeCity({ thanks: text(f, 'to') === 'on' ? 'on' : 'off' });
  revalidatePath('/admin/wireless/settings');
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

export async function advertise(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const { ok, error } = (await poster({ id: text(f, 'id', 20) || undefined, name: text(f, 'name', 60), picture: await sent(f, 'picture', LIMIT) }))!;
  revalidatePath('/admin/ads');
  return ok ? { ok } : { error };
}
export async function hang(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  const error = await light(text(f, 'id', 20), text(f, 'to') === 'on');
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
  const told = await saveRadioAd({ id: text(f, 'id', 20) || undefined, name: text(f, 'name', 60), link: text(f, 'link', 300), gain: +text(f, 'gain', 24), sound: await sent(f, 'sound', HEAVY) });
  revalidatePath('/admin/radio');
  return told;
}
export async function switchRadio(_: Told, f: FormData): Promise<Told> {
  await requireAdmin();
  await turnOn(text(f, 'id', 20), text(f, 'to') === 'on');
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
