// The price between the airport and the centre, and what the meter says on every other ride to or from there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AIR } from '../cities/athens/air.js';
import { DOORS } from '../cities/athens/doors.js';
import { Nav } from './nav.js';
import { field, flat, inner, rule } from './air.js';
import { whole } from '../../tools/whole.mjs';
import { DAY, FLAT, AIRPORT } from '../../app/(text)/tarifes/fares.ts';

const TERMINAL = { x: 18582, z: 4339 }, SYNTAGMA = { x: 0, z: 0 }, PORT = { x: -7700, z: 3300 };

test('the prices are those of the page about what a cab costs, and the hour of arrival says which', () => {
  assert.deepEqual([AIR.day, AIR.night, AIR.extra], [FLAT.day, FLAT.night, AIRPORT]);
  assert.deepEqual([0, 4.99, 5, 12, 23.99].map((h) => flat(h, AIR)), [65, 65, 50, 50, 50]);
});
test('one price between the terminal and the centre, both ways, and nowhere else', () => {
  assert.deepEqual([rule(TERMINAL, SYNTAGMA, AIR), rule(SYNTAGMA, TERMINAL, AIR)], ['flat', 'flat']);
  assert.deepEqual([rule(TERMINAL, PORT, AIR), rule(PORT, TERMINAL, AIR), rule({ x: 5300, z: -8200 }, TERMINAL, AIR)], ['extra', 'extra', 'extra']);
  assert.deepEqual([rule(SYNTAGMA, PORT, AIR), rule(TERMINAL, { x: 18601, z: 4321 }, AIR), rule(TERMINAL, SYNTAGMA, null)], [null, null, null]);
});
test('the centre is what lies inside the ring of the law', () => {
  const at = (x, z) => inner({ x, z }, AIR);
  for (const [name, x, z] of [['Ομόνοια', -610, -984], ['Καλλιμάρμαρο', 450, 629], ['Εξάρχεια', -21, -1233], ['Μουσείο Ακρόπολης', -631, 756], ['Κολωνάκι', 650, -350]]) assert.ok(at(x, z), name);
  for (const [name, x, z] of [['Βικτώρια', -366, -1944], ['Γκύζη', 1000, -1750], ['Καλλιθέα', -2700, 2400], ['Νέα Σμύρνη', -1700, 3400], ['Ζωγράφου', 3200, -50]]) assert.ok(!at(x, z), name);
});
test('both ends of the terminal are places that somebody wants to go to', () => {
  const { graph, places } = whole(), nav = new Nav().read(graph, places);
  assert.equal(nav.places.famous.filter((f) => field({ x: f[2] / 10, z: f[3] / 10 }, AIR) && /airport/.test(f[1])).length, 2);
  assert.ok(DOORS.length && DAY);
});
