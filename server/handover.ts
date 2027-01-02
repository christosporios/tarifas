// The cars on their way from one city server to the next. A car holds on to pieces of road, streets, cabs and other cars: here these are written
// by name, and over there it gets whatever has that name. Everything else about it goes along as it is, so a new field in src/game/flow.js needs nothing here.
const HERE = 1; // metres: a car that would come out further away than this stands on a street that has changed since, and stays behind
const ASIDE = 3; // unless it is only to the side: then its lane has moved, and it drives over to it

const plain = (v: unknown) => v === null || typeof v !== 'object';
const name = (v: any): unknown =>
  plain(v) ? v
    : Array.isArray(v) ? v.map(name)
    : v.cum && v.key ? { $piece: v.key }
    : v.fwd ? { $street: v.i }
    : v.route ? { $car: v.n }
    : v.trail ? { $cab: v.id }
    : Object.getPrototypeOf(v) === Object.prototype ? names(v)
    : undefined; // something with a life of its own: whoever needs it makes it again
/** Something with all that it holds on to, as JSON can hold it. */
export const names = (o: object): any => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, name(v)]));

/** Puts the cars into the street. cabs: by id. Gives back what finds the thing for a name, or null if it did not come along. */
export function unload(flow: any, cars: any[], cabs: Map<string, object>) {
  const here = new Map<number, any>();
  const lane = (key: string) => { const [i, dir, k] = key.split(':').map(Number); return flow.lane(flow.nav.edges[i], dir, k); };
  const piece = (key: string) => { const [a, b] = key.split('>'); return b ? flow.turn(lane(a), lane(b)) : lane(a); };
  const find = (v: any): any => {
    if (plain(v)) return v;
    if (Array.isArray(v)) return v.map(find);
    if ('$piece' in v) return flow.pieces.get(v.$piece) || piece(v.$piece);
    if ('$street' in v) return flow.nav.edges[v.$street] ?? null;
    if ('$car' in v) return here.get(v.$car) ?? null;
    if ('$cab' in v) return cabs.get(v.$cab) ?? null;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, find(x)]));
  };
  // first all of them, by what they are themselves
  for (const was of cars) try {
    const route = was.route.map(find), c = flow.make(route[0], 0, { kind: was.kind });
    for (const k in was) if (plain(was[k])) c[k] = was[k];
    c.route = route;
    (c.softly = find(was.softly ?? null)), (c.bends = find(was.bends ?? null)), (c.tuck = find(was.tuck ?? null)); // where it is depends on them
    flow.pose(c);
    const dx = was.x - c.x, dz = was.z - c.z, on = dx * Math.cos(c.h) + dz * Math.sin(c.h), side = dz * Math.cos(c.h) - dx * Math.sin(c.h);
    if (Math.abs(on) > HERE || Math.abs(side) > ASIDE) continue;
    if (Math.abs(side) > 0.1) (c.side += side), flow.pose(c);
    else if (Math.abs(on) <= 0.1) (c.x = was.x), (c.z = was.z), (c.h = was.h); // the street is as it was. To place one that swings out turns it once more, and while it stood there it moved by 8 cm
    here.set(c.n, c);
  } catch {} // its street is not there any more
  // then what they have to do with each other
  for (const was of cars) {
    const c = here.get(was.n);
    if (!c) continue;
    for (const k in was) if (k !== 'route' && !plain(was[k])) c[k] = find(was[k]);
    if (!c.round) c.pass = null; // whoever it was going round has stayed behind
    c.boxes = c.boxes?.filter(([, T]: [number, object]) => c.route.includes(T)) ?? null;
    for (const [node, T] of c.boxes || []) flow.boxes.set(node, (flow.boxes.get(node) || new Map()).set(c, T));
    if (c.halt) flow.stands(c);
    flow.add(c);
  }
  for (const c of here.values()) flow.reroute(c, () => flow.plan(c)); // where it was until now is where it stays, also if the city before drove it a little differently
  return find;
}
