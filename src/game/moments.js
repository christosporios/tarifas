// When a question suits. The keys are kept in the database, the admin page offers them. city: there is such a place only there.
export const MOMENTS = {
  any: { el: 'Πάντα', ok: null },
  jam: { el: 'Στην κίνηση', ok: (c) => c.stopped > 4 },
  rain: { el: 'Όταν βρέχει', ok: (c) => c.rain > 0.1 },
  night: { el: 'Τη νύχτα', ok: (c) => c.hour >= 21 || c.hour < 5 },
  parliament: { el: 'Κοντά στη Βουλή', ok: (c) => c.near(/Syntagma/) < 420, city: 'athens' },
};
