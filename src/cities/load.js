// The ways into each city. Written out one by one, so that whoever goes into one downloads nothing of another.
/** The game itself: starts as soon as it is here. */
export const GAME = { athens: () => import('./athens/game.js'), thessaloniki: () => import('./thessaloniki/game.js'), heraklion: () => import('./heraklion/game.js') };
/** The map in the panel: what src/ui/overview.js has, over the streets of that city. */
export const MAP = { athens: () => import('./athens/map.js'), thessaloniki: () => import('./thessaloniki/map.js'), heraklion: () => import('./heraklion/map.js') };
