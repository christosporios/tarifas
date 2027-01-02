// Tells pages about the cars around them, in the thread of a quarter and once its own cars have moved (server/quarters.ts). For the main thread alone that was more
// than it had time for: 43 of the 100 milliseconds of a step with 140 drivers in Athens (29 Dec 2026), after the threads were done and while they had nothing to do.
// Where the cars of all quarters are stands in the shared sheets, so any thread can tell any page. It is always the same one for a page, because it knows what the page has heard.
import { performance } from 'node:perf_hooks';
import type { Sheet } from './sheet';
import { type Ear, Telling } from './traffic';

/** beat, now: of the step they are told about. pages: [who, x, z, whether they know nothing yet]. gone: who is not there any more. */
export type Tell = { beat: number; now: number; pages: [id: string, x: number, z: number, anew: boolean][]; gone: string[] };
/** What each of them has to hear, in the same order and all in one piece of memory, for that goes from thread to thread at once. ends: where each of them ends in it. */
export type Told = { bytes: Uint8Array<ArrayBuffer>; ends: number[] };

export class Teller {
  spent = 0; // milliseconds, until somebody takes them away
  private ears = new Map<string, Ear>();
  private telling: Telling;
  constructor(private sheets: Sheet[], private quick = () => false) {
    this.telling = new Telling(sheets);
  }

  tell({ beat, now, pages, gone }: Tell): Told {
    const from = performance.now(), { ears } = this;
    if (this.telling.quick !== this.quick()) this.empty(); // the thread learns which code it runs only once it is there
    for (const id of gone) ears.delete(id);
    const said = pages.map(([id, x, z, anew]) => {
      let p = ears.get(id);
      if (!p || anew) ears.set(id, (p = { x, z, told: null, turn: 0 }));
      (p.x = x), (p.z = z);
      return this.telling.frame(p, beat, now);
    });
    const ends: number[] = [], bytes = new Uint8Array(said.reduce((n, b) => n + b.length, 0));
    let at = 0;
    for (const b of said) bytes.set(b, at), ends.push((at += b.length));
    this.spent += performance.now() - from;
    return { bytes, ends };
  }
  empty() {
    this.ears.clear(), (this.telling = new Telling(this.sheets, this.quick()));
  }
}
