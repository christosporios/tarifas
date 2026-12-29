import assert from 'node:assert/strict';
import test from 'node:test';
import { corners } from '../../../tools/corner-files.mjs';

test('a corner that imports what the built game does not give it is found when the pieces are made', async () => {
  await assert.rejects(corners(['index']), /may only import what is in SHARED/);
});
