// The second thing that the page loads. See ../athens/enter-look.js.
import { wear } from '#look';
import { speak } from '#talk';
import look from './look.js';
import talk from './talk.js';
import { dress } from './water.js';

wear({ ...look, dress });
speak(talk);
