// Something from the database that every visitor wants, and that hardly ever changes: asked for once every few seconds, for all of them together.
const FRESH = 5000, PATIENCE = 400, FIRST = 3000; // milliseconds: how long we go by the last answer, how long somebody waits for a new one, and how long as long as there has been none

/** It never fails and never keeps anybody waiting: when the database is silent, it is as it was. or: what it is until there has been an answer. */
export function handy<T>(name: string, ask: () => Promise<T>, or: T): () => Promise<T> {
  let known: { is: T } | undefined, asked = 0, answer: Promise<void> | null = null;
  return async () => {
    if (Date.now() - asked > FRESH) { // also when the last question is still without an answer
      asked = Date.now();
      const mine = (answer = ask().then((is) => void (known = { is }), (e) => console.warn(`[${name}]`, (e as Error).message)).finally(() => { if (answer === mine) answer = null; }));
    }
    if (answer) await Promise.race([answer, new Promise((ok) => setTimeout(ok, known ? PATIENCE : FIRST))]);
    return known ? known.is : or;
  };
}
