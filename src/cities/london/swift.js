// The roads of London that are like a motorway: concrete in the middle, white lines at the edges, grey lamps, and no bicycles.
export const MOTORWAYS = /^(Westway|Hammersmith Flyover|Marylebone Flyover|West Cross Route|East Cross Route|Blackwall Tunnel Northern Approach|Blackwall Tunnel Southern Approach|Aspen Way|Limehouse Link)$/;
/** e: a street as nav.js has it. Their slip roads have no name, and are on pillars. */
export const swift = (name, e) => MOTORWAYS.test(name) || (!name && !!e.one && e.cls === 0 && !!e.up);
