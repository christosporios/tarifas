// The second thing that the page loads: only now is there a city, and what is built in it may ask where.
import { wear } from '#look';
import { dress } from './dress.js';
import look from './look.js';

wear({ ...look, dress });
