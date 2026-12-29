import assert from 'node:assert/strict';
import test from 'node:test';
import { measured, tend } from './portraits/sold.js';

const board = (...lines) => [100, 50, (g) => lines.forEach((s) => g.fillText(s, 0, 0))];
const shop = (x, z, name) => [x * 50, z * 50, 0, 0, name, 0];
const left = (...shops) => { const c = { ox: 1000, oz: 2000, shops, portraits: { 7: { at: [1000, 2000], ring: [[10, 0, 1], [0, 0, 0], [0, 10, 2], [10, 10, 0]], pictures: { a: board('KATE', 'LONDON'), b: board('Γρήγορης') } }, street: [] } }; return tend(c), c.shops.map((s) => s[4]); };

test('a shop of the map in a measured house does not move next door', () => {
  assert.deepEqual(left(shop(5, 0.2, 'Atelier'), shop(10.4, 0, 'Vicko')), []);
  assert.deepEqual(left(shop(14, 0, 'Vicko'), shop(5, 9.5, 'Atelier')), ['Vicko', 'Atelier'], 'one of another house stays');
});
test('a shop that a board of a portrait names is there once', () => {
  assert.deepEqual(left(shop(14, 0, 'Kate London'), shop(-6, 0, 'Γρηγόρης')), []);
  assert.deepEqual(left(shop(40, 0, 'Kate London')), ['Kate London'], 'further on it is another branch');
});
test('a piece without measured houses keeps its shops', () => {
  const c = { ox: 0, oz: 0, shops: [shop(1, 1, 'Vicko')], portraits: null };
  tend(c), assert.equal(c.shops.length, 1);
});
test('it is known where a measured house has its front, until the piece comes without it', () => {
  left();
  assert.ok(measured(1005, 2000.3)), assert.ok(!measured(1005, 2010)), assert.ok(!measured(1014, 2000));
  tend({ ox: 1000, oz: 2000, shops: [], portraits: null }), assert.ok(!measured(1005, 2000.3));
});
test('a front that ends on the next piece is known there too', () => {
  const c = { ox: 1250, oz: 2000, shops: [shop(-20, 0.2, 'Vicko'), shop(14, 0, 'Atelier')], portraits: { beside: [{ at: [1200, 2000], ring: [[60, 0, 1], [0, 0, 0], [0, 10, 0], [60, 10, 0]] }] } };
  tend(c), assert.deepEqual(c.shops.map((s) => s[4]), ['Atelier']), assert.ok(measured(1255, 2000.2));
  tend({ ox: 1250, oz: 2000, shops: [], portraits: null });
});
