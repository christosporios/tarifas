// What somebody has built by hand for Athens: the squares round Parliament and Omonoia, the rocks and what stands on them.
import { breathe, inSteps } from '../../breathe.js';
import { addMonuments } from './monuments.js';
import { dressOmonoia } from './omonoia.js';
import { dressSyntagma } from './syntagma.js';

/** famous: the buildings that the map has models of. What shines there and must be known to the street lights goes into city.dressing. */
export async function dress(scene, city, mats, famous) {
  addMonuments(scene, city, mats, famous);
  await breathe();
  city.dressing = await inSteps(dressSyntagma(scene, city, mats));
  await breathe();
  city.dressing.glows.push(...dressOmonoia(scene, city, mats));
}
