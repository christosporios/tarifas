// The first thing that a worker of Thessaloniki loads. See src/here/page.js.
import { settle } from '#here';
import city from './city.js';

settle(city);
