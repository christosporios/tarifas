// Who builds the pieces of Athens for the page (src/world/city.js), and the same without a worker, for browsers that let us have none.
import { settle } from '#here';

settle({ worker: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), alone: () => import('./worker.js') });
