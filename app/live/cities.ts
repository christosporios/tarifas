// How many drive in each city that is open to everybody. It is not in lib/, because all that is in there belongs to the city servers as well: they would change over for it.
import { opened } from '../../lib/cities';
import { handy } from '../../lib/handy';
import { company } from '../../lib/live';
import { FIRST } from '../../src/cities/signs.js';

/** 0: nobody, or too few to speak of. Those on the second server of a city count for the city. The same answer serves everybody for a while, so it costs the database the same however many ask. */
export const driving = handy('driving', async () => Object.fromEntries(await Promise.all([FIRST, ...(await opened())].map(async (id) => [id, (await company(id)).n]))), {} as Record<string, number>, 20_000);
