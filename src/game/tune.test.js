import assert from 'node:assert/strict';
import test from 'node:test';

test('the tune stops while the page is hidden, and for good when they leave the garage', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const did = [], heard = {}, gain = { setTargetAtTime: (to) => did.push(to ? 'up' : 'down'), cancelScheduledValues() {} };
  Object.assign(globalThis, {
    Audio: class { play() { return did.push('play'), Promise.resolve(); } pause() { did.push('pause'); } load() {} removeAttribute() {} },
    GainNode: class { gain = gain; connect(to) { return to; } disconnect() { did.push('gone'); } },
    document: { hidden: false, addEventListener: (what, f) => (heard[what] = f), removeEventListener: (what) => delete heard[what] },
  });
  const { Tune } = await import('./tune.js'), tune = new Tune({ currentTime: 0, destination: {}, createMediaElementSource: () => ({ connect: (to) => to }) });
  tune.start();
  document.hidden = true, heard.visibilitychange(), (document.hidden = false), heard.visibilitychange();
  assert.deepEqual(did.splice(0), ['play', 'up', 'pause', 'play']);
  tune.stop(), t.mock.timers.tick(1000);
  assert.deepEqual([did, heard.visibilitychange], [['down', 'pause', 'gone'], undefined]);
});
