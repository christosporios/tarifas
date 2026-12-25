// New questions for the passengers, written by Claude. They come in as drafts: nothing reaches a player before somebody has read it.
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { MOMENTS } from '../src/game/moments.js';
import { CITIES } from '../src/cities/all.js';
import type { Id } from './city';
import { key } from './keys';
import { MODEL } from './talk/services';

const Found = z.object({ questions: z.array(z.object({ el: z.string(), en: z.string(), start_el: z.string(), start_en: z.string(), moment: z.enum(Object.keys(MOMENTS) as [string, ...string[]]), old: z.boolean() })) });
export type Found = z.infer<typeof Found>['questions'];

type Prompt = { name: string; speech?: string; known?: string; grief?: string };
const system = ({ name, speech, known, grief }: Prompt) => `You write lines for a comedy game set in a taxi in ${name}, played in Greek. The player drives. A passenger in the back seat brings something up, and the driver answers by making up a wild story out loud: who is really behind it, what they saw with their own eyes, which passenger told them everything. In Greek folklore a taxi driver (ταρίφας) is a university on wheels.

You write what the passenger says to start a driver off. A good line:
- is what a real person in ${name} would say in a cab, in one or two short sentences of everyday spoken Greek, at most 20 words, addressed to the driver in the polite plural
- opens a door instead of telling the joke: it asks about something everybody wonders or grumbles about, or notices something ordinary that might mean more, and leaves the absurdity to the driver
- is easy to answer on the spot with no knowledge at all, while watching the road
- is about one concrete thing: a street, a habit, a service, a food, a neighbour, a piece of news that never goes away
- does not accuse a real, named person of anything, does not insult a people, and is not about a recent tragedy

Vary them: not all questions, not all politics, different subjects and different tempers (curious, tired, gossiping, suspicious, in love, superstitious). Do not begin them all alike.

For each line give:
- el: the line in Greek
- en: the same in natural English
- start_el, start_en: how a driver could begin an answer, a half sentence that breaks off with … right where the lie would start. It is a hint for beginners, so make it funny and easy to carry on.
- moment: when it suits. any (almost always), jam (only makes sense while stuck in traffic), rain, ${speech ? 'or night' : 'night, or parliament (only near the Parliament building)'}.
- old: true only if it would sound right from an elderly passenger and wrong from a young one.

Write Greek with correct spelling and accents, and use « » for quotations.${speech ? `\n\nWhat everybody in ${name} knows: ${known}\nThe passenger speaks as people there do, and this is what they are told about it: ${speech}\n${grief} are grief there and no material.` : ''}`;

/** tourist: the passenger speaks English, and el is only the subtitle. */
export async function generate({ count, theme, tourist, city, existing, spent }: { count: number; theme: string; tourist: boolean; city: Id; existing: string[]; spent: (u: Anthropic.Beta.BetaUsage) => Promise<void> }): Promise<Found> {
  const k = key('ANTHROPIC_API_KEY'), claude = new Anthropic({ ...(k && { apiKey: k }), maxRetries: 1, timeout: 100_000 });
  const r = await claude.beta.messages.stream({
    model: MODEL, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', max_tokens: 12_000,
    output_config: { effort: 'medium', format: zodOutputFormat(Found) },
    system: system(CITIES[city].talk.prompt),
    messages: [{ role: 'user', content: `Write ${count} new lines.${tourist ? ' The passengers are tourists who speak English: en is what is said, and el the Greek subtitle.' : ''}${theme ? `\n\nWhat they should be about, in the words of whoever runs the game: ${theme}` : ''}\n\nThese exist already. Do not repeat them or their subjects:\n${existing.map((e) => '- ' + e).join('\n')}` }],
  }).finalMessage();
  await spent(r.usage);
  if (r.stop_reason !== 'end_turn') throw new Error('stopped: ' + r.stop_reason);
  const text = r.content.find((b) => b.type === 'text');
  return Found.parse(JSON.parse(text!.text)).questions.slice(0, count);
}
