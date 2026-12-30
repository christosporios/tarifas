// What the server knows of the channels of every city, for the board that then goes on by itself (Channels in live.tsx).
import { type Id, state } from '@/lib/city';
import { chatter } from '@/lib/moderate';
import { settled } from '@/lib/settings';
import { CHANNELS } from '@/server/turns';
import { SIGNS } from '@/src/cities/signs.js';
import type { Town } from './live';

/** ids: those that can be heard (airing.ts). */
export const towns = async (ids: Id[]): Promise<Town[]> => {
  const [said, { second: rule, third }] = await Promise.all([chatter(), settled()]);
  return Promise.all(ids.map(async (id) => {
    const now = await state(id), all = now?.drivers, was = said.find((c) => c.city === id)?.on, opens = rule === 'auto' ? now?.fill?.opens.full : undefined;
    return {
      id, name: SIGNS[id].is, drive: all?.every((d) => d.payer !== undefined) ? { all: all.length, payers: all.filter((d) => d.payer).length } : null, second: now?.second || 0, third: third === 'on', opens, shut: rule === 'off' ? 'Το έχετε κλείσει' : !now ? 'Η πόλη δεν απαντάει' : rule === 'on' ? 'Ανοίγει τώρα' : opens ? `Ανοίγει όταν το 1 γεμίσει ως το ${Math.round(opens * 100)}%` : 'Ανοίγει όταν γεμίσει το 1',
      sides: CHANNELS.map((n, i) => ({ on: all ? all.filter((d) => d.radio && (d.channel || 1) === n).length : null, hour: was?.[i].hour || 0, last: was?.[i].last || 0, full: now?.fill?.of[i]?.full })),
    };
  }));
};
