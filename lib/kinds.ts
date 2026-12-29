// The kinds of code and for how long one can be good, by name. They stand apart from lib/codes.ts, which brings the database along, so that a page in the browser can say them too.
export const KINDS = { paid: 'Πληρωμένος', friend: 'Φίλος', press: 'Δημοσιογράφος', gift: 'Δώρο', prize: 'Για τον πρώτο', referral: 'Referral', rider: 'Από τον Χρήστο', test: 'Δοκιμή' } as const; // referral: whoever has brought three friends. Nobody gives it by hand, it comes by itself (lib/friends.ts). rider: left by a passenger at the end of a ride (lib/gift.ts), and by nobody else. prize: many see it, on a poster or on Instagram. It stays with the first who types it in
export type Kind = keyof typeof KINDS;
/** For how long one can be given, in hours. They count from when it is first typed in. */
export const SPANS = { 2: '2 ώρες', 4: '4 ώρες', 24: '24 ώρες', 48: '48 ώρες', 72: '3 μέρες', 168: '1 εβδομάδα', 720: '30 μέρες', 8760: '1 χρόνος' } as const;
