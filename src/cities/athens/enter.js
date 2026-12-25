// The first thing that a page or a worker of Athens loads. See src/here/page.js.
import { settle } from '#here';
import city from './city.js';

settle(city);
