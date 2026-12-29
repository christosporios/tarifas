// What Claude costs. Not in lib/money.ts, because the city server needs it too, and that file brings the whole till with it.

/** Dollars per million tokens. claude is Opus 5.6, sonnet is Sonnet 5.5 and 5.6 (lib/writer.ts), haiku is Haiku 5.5; write and keep are what goes into the cache, for five minutes or for an hour, and read is what comes out of it. */
export const PRICE = {
  'claude-in': 4, 'claude-write': 5, 'claude-keep': 8, 'claude-read': 0.2, 'claude-out': 20,
  'sonnet-in': 2, 'sonnet-write': 2.5, 'sonnet-keep': 4, 'sonnet-read': 0.1, 'sonnet-out': 10,
  'haiku-in': 0.1, 'haiku-write': 0.125, 'haiku-keep': 0.2, 'haiku-read': 0.01, 'haiku-out': 0.5,
};
export type Who = 'claude' | 'sonnet' | 'haiku';
/** As the SDK says it. */
export type Used = { input_tokens: number; output_tokens: number; cache_creation_input_tokens: number | null; cache_read_input_tokens: number | null; cache_creation?: { ephemeral_1h_input_tokens: number } | null };

/** One question to Claude, as it is counted in `usage`: the tokens by price, and what it was for. what: line, dropped (a line begun and not needed) and verdict are the passengers', ruling, appeal, list (second insults), age and pack the wireless, news and questions the panel. for: what all of these took, in millionths of a dollar. asked: how many there were. The last two only say where the money of the first ones went, and are not to be added to them. */
export function bill(u: Used, who: Who, what: string): Record<string, number> {
  const keep = u.cache_creation?.ephemeral_1h_input_tokens || 0;
  const by = { in: u.input_tokens, write: (u.cache_creation_input_tokens || 0) - keep, keep, read: u.cache_read_input_tokens || 0, out: u.output_tokens };
  const tokens = Object.entries(by).map(([k, n]) => [`${who}-${k}`, n] as const);
  return { ...Object.fromEntries(tokens), ['for:' + what]: Math.round(tokens.reduce((sum, [k, n]) => sum + n * PRICE[k as keyof typeof PRICE], 0)), ['asked:' + what]: 1 };
}
