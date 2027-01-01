import { settle } from '#here';
import city from './city.js';
import roads from './roads.js';

settle({
  ...city,
  worker: () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }),
  alone: () => import('./worker.js'),
  coast: () => import('./coast.js'),
}, roads);
