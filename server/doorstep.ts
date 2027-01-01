// How many come to the city from one address. Strangers share one on a mobile network, so there is room for many, and whoever has a pass or is in the city already is never turned away for it.
// Nothing of this is written down but how many were turned away.
const LINES = 3, LEAST = 50; // for each player that an address may have here, so many connections: a page that has lost its line has two for a while. And never fewer than that
const OURS = /^(|10\..*|127\..*|192\.168\..*|172\.(1[6-9]|2\d|3[01])\..*|0:0:0:0)$/; // no address, or one from inside: then we do not know where they are, and count nobody

const most = (of: string[]) => {
  const n = new Map<string, number>();
  for (const a of of) if (!OURS.test(a)) n.set(a, (n.get(a) || 0) + 1);
  return Math.max(0, ...n.values());
};

export class Doorstep {
  private from = new Map<string, string>(); // where each player in the city is
  private no = 0;
  /** limit: how many without a pass an address may have here. 0: as many as come. */
  constructor(private limit: () => number) {}
  /** They are in the city, or in its queue. */
  in(id: string, address: string) {
    this.from.set(id, address);
  }
  private may(address: string, now: number, limit: number) {
    if (!this.limit() || OURS.test(address) || now < limit) return true;
    this.no++;
    return false;
  }
  /** Whether one more without a pass has room. guests: who is here without one. */
  room(address: string, guests: string[]) {
    return this.may(address, guests.filter((id) => this.from.get(id) === address).length, this.limit());
  }
  /** Whether one more connection has. lines: where all those come from that there are. */
  calls(address: string, lines: string[]) {
    return this.may(address, lines.filter((a) => a === address).length, Math.max(LEAST, this.limit() * LINES));
  }
  /** The most that there are from one address, for the panel. */
  most(guests: string[], lines: string[]) {
    return { guests: most(guests.map((id) => this.from.get(id) || '')), lines: most(lines) };
  }
  /** How many were turned away since we last asked. Whoever is not in the city any more is forgotten. */
  turned(people: { has(id: string): boolean }) {
    for (const id of this.from.keys()) if (!people.has(id)) this.from.delete(id);
    const n = this.no;
    this.no = 0;
    return n;
  }
}
