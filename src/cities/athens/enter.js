// The first thing that a page in Athens loads. See src/here/page.js.
import { settle } from '#here';
import city from './city.js';
import roads from './roads.js';

settle({
  ...city,
  /** Who builds the pieces of the city for the page (src/world/city.js), and the same without a worker, for browsers that let us have none. */
  worker: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }),
  alone: () => import('./worker.js'),
  /** Its sea, for the map (src/ui/hud.js), made by tools/small-map.mjs. */
  coast: () => import('./coast.js'),
}, roads);
