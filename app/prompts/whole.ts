// What a page asks for once and keeps until it is closed: so never an empty answer only because the first one is still being made. lib/handy.ts gives that after three seconds, and it is right for what is asked again.
const PATIENCE = 400, FIRST = 20_000, AGAIN = 20_000; // milliseconds: how long somebody waits for a newer answer, and how long when there is none yet. AGAIN: a question that hangs is asked anew

/** One question for all who want the answer. fresh: how long it is good for. Null: the database failed, or was silent for `first`. What failed is asked again by whoever comes next. */
export function whole<T>(name: string, ask: () => Promise<T>, fresh: number, first = FIRST): () => Promise<T | null> {
  let known: { is: T; at: number } | undefined, answer: Promise<void> | null = null, asked = 0;
  return async () => {
    if (answer ? Date.now() - asked > AGAIN : !known || Date.now() - known.at > fresh) {
      asked = Date.now();
      const mine = (answer = ask().then((is) => void (known = { is, at: Date.now() }), (e) => console.warn(`[${name}]`, (e as Error).message)).finally(() => { if (answer === mine) answer = null; }));
    }
    if (answer) {
      let late: NodeJS.Timeout | undefined;
      await Promise.race([answer, new Promise((ok) => void (late = setTimeout(ok, known ? PATIENCE : first)))]);
      clearTimeout(late);
    }
    return known ? known.is : null;
  };
}
