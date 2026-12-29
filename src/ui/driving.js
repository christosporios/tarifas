// How many drive in each city, at the foot of the menu (options.js).
import { SIGNS } from '../cities/signs.js';

/** «Αθήνα 131 · Θεσσαλονίκη 139». n: how many drive, by city (app/live/driving). A city in which hardly anybody does is not spoken of. */
export const driving = (n) => Object.entries(SIGNS).flatMap(([id, { is }]) => (n?.[id] ? [`${is} <b>${n[id].toLocaleString('el-GR')}</b>`] : [])).join(' · ');
