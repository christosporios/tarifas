// What a real cab costs in Athens, in euros with VAT: ΦΕΚ Β΄ 5674/18.09.2026. When it changes, or has been looked up again, CHECKED gets the new day.
export const CHECKED = '2026-12-24', SINCE = '2026-09-18';
export const GAZETTE = 'https://media.aia.gr/assets/aiaportal/media/root/traveller/transportation-airport/taxi-fares-09_2026.pdf';
export const ACCESS = 'https://www.aia.gr/el/traveller/prosvash-sto-aerodromio/idiotika-mesa-metaforas'; // what counts as the centre, and that the hour of arrival decides
export const MINISTRY = 'https://www.poeiata.gr/athina-15-dekemvriou-2026-plirofories-peri-komistrou-epivatigon-dimosias-chrisis-taxi-e-d-ch-taxi-aftokiniton/';
export const FLAG = 1.8, DAY = 0.9, NIGHT = 1.25, LEAST = 4, WAIT = 20, STATION = 1.07, AIRPORT = 4;
export const FLAT = { day: 50, night: 65 }; // between the airport and the centre

/** What the meter says at the end, without waiting. */
export const ride = (km: number, perKm: number) => Math.max(LEAST, FLAG + km * perKm);

/** From Syntagma, in km: the shortest legal way on the game's own map (Nav.route in src/game/nav.js), the centre and the southern suburbs. */
export const PORT = 11.2; // the port of Piraeus
export const WAYS: [string, number][] = [['Μοναστηράκι', 1], ['Ομόνοια', 1.3], ['Παγκράτι', 2.1], ['Αμπελόκηποι', 2.8], ['Γκάζι', 3], ['Κυψέλη', 3.8], ['Κάτω Πατήσια', 4.6], ['Νέα Σμύρνη', 4.8], ['Εθνική Άμυνα', 5.4], ['Ίδρυμα Νιάρχος', 6.8], ['Μαρίνα Φλοίσβου', 7.7], ['Μικρολίμανο', 10.2], ['Ελληνικό, μετρό', 10.8], ['Πειραιάς, λιμάνι', PORT], ['Γλυφάδα', 15]];
