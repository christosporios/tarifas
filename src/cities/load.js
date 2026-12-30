// The ways into each city. Written out one by one, so that whoever goes into one downloads nothing of another.
/** The game itself: starts as soon as it is here. */
export const GAME = { athens: () => import('./athens/game.js'), thessaloniki: () => import('./thessaloniki/game.js'), patra: () => import('./patra/game.js'), athens2: () => import('./athens/game.js'), thessaloniki2: () => import('./thessaloniki/game.js'), larissa: () => import('./larissa/game.js'), katerini: () => import('./katerini/game.js') };
/** The map in the panel: what src/ui/overview.js has, over the streets of that city. */
export const MAP = { athens: () => import('./athens/map.js'), thessaloniki: () => import('./thessaloniki/map.js'), patra: () => import('./patra/map.js'), athens2: () => import('./athens/map.js'), thessaloniki2: () => import('./thessaloniki/map.js'), larissa: () => import('./larissa/map.js'), katerini: () => import('./katerini/map.js') };
