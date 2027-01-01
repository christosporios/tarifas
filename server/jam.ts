// What a jam is, and what jams.ts says of the traffic. It stands by itself because the web reads it too, and the web is in no city (version.test.ts).
export const STUCK = 120_000; // milliseconds in the same place: longer than any red light
export const LASTS = 5 * 60_000; // a jam that is as old as that is one that somebody should look at
export const FEW = 4; // cars that make a jam
export const MANY = 30; // cars that are stuck at the same time: so large a jam wants to be looked at even if all of them get on a little
export const SLOW = 2.5; // metres a second: less than that is slow

/** since: when it began. In a queue the cars change: on 30 December 2026 the panel said that 11 cars in Larissa had stood for over an hour, and none of them had. stood: since when the one that has been there the longest stands, of those that are there now, and long: how many of them have stood for LASTS. Both are missing from a city server of before 30 Dec 2026, 21:00. x, z: where the one stands that has been there the longest. cars: that have been stuck for longer than STUCK, most: the most there ever were, big: how many of them are buses. taxis: the cabs caught in it. */
export type Jam = { id: number; street: string; x: number; z: number; since: number; stood?: number; long?: number; cars: number; most: number; big: number; taxis: number[] };
/** One that is over. until: when it was last seen. That may also mean that nobody drives there any more. */
export type Over = Omit<Jam, 'taxis' | 'big' | 'cars' | 'stood' | 'long'> & { until: number };
/** way: the line on the map, level 1 slow, 2 it hardly moves, or one of its lanes does not. kmh: how fast the cars there have been over the last minute. */
export type Slow = { street: string; level: 1 | 2; cars: number; kmh: number; way: [number, number][] };
/** One tram. no, to: its line and where it goes. late: seconds. held: how many it has stood for somebody who is in its way. */
export type Tram = { id: number; no: number; to: string; street: string; x: number; z: number; kmh: number; stop: string; late: number; held: number };
export type Traffic = { at: number; cars: number; kmh: number | null; stuck: number; jams: Jam[]; past: Over[]; slow: Slow[]; trams: Tram[]; told?: [number, number, number, number][] };
