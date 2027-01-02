import test from 'node:test';
import assert from 'node:assert/strict';
import { mirrored, metric } from '../tools/planet/left.mjs';

test('sides and lanes change places, names do not', () => {
  assert.deepEqual(mirrored({ 'parking:left': 'lane', 'cycleway:right': 'track', sidewalk: 'left', name: 'Left Bank|Right', 'turn:lanes:forward': 'left|through|through;right' }),
    { 'parking:right': 'lane', 'cycleway:left': 'track', sidewalk: 'right', name: 'Left Bank|Right', 'turn:lanes:forward': 'through;left|through|right' });
  assert.deepEqual(mirrored(mirrored({ 'turn:lanes': 'left||right', 'bus:lanes': 'designated|yes' })), { 'turn:lanes': 'left||right', 'bus:lanes': 'designated|yes' });
});
test('miles', () => assert.deepEqual(['20 mph', '30 mph', '40 mph', '50', 'signals'].map(metric), ['30', '50', '60', '50', 'signals']));
