// A cab of one's own: what may be asked for at all, and that none of its plates is on any other cab.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barred, common, figures, LONG, lettering, PLATE } from './deed.js';

test('a text is cleaned, and refused if it is too long, has other signs or could be a telephone', () => {
  assert.deepEqual(['  Μαρία \n Κ. ', '', '   ', 'Ο Μήτσος!', 'Γιώργος & Υιός'].map(lettering), ['Μαρία Κ.', '', '', 'Ο Μήτσος!', 'Γιώργος & Υιός']);
  assert.deepEqual(['α'.repeat(LONG + 1), '@maria', 'a_b', '69451', '6 9 4 5 1', '…', '!!', '😀', 'Иван'].map(lettering), Array(9).fill(null));
  assert.equal(lettering('α'.repeat(LONG)).length, LONG);
  assert.equal(lettering('Μα\u200bρία'), 'Μα ρία');
});
test('a plate looks like one', () => {
  assert.match('TAE-1821', PLATE);
  assert.doesNotMatch('TAA-0000', PLATE);
});
test('the figures that somebody chooses: four, as on a plate, and none of the numbers of the Nazis', () => {
  assert.deepEqual(['1821', ' 18 21 ', '', '  ', undefined].map(figures), ['1821', '1821', '', '', '']);
  assert.deepEqual(['0123', '123', '12345', 'abcd', '12.4', '١٢٣٤'].map(figures), Array(6).fill(null));
  assert.deepEqual(['1488', '8888', '8814', '1988', '8815', '1881', ''].map(barred), [true, true, true, true, false, false, false]);
});
test('those of the other cabs are the ones that the card draws', async () => {
  const { read } = await import('../actors/plates.js'), { CITIES } = await import('../cities/all.js');
  assert.deepEqual(common(CITIES.athens.plates.cabs), Array.from({ length: 1024 }, (_, i) => read(1024 + i)));
});
