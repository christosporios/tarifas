// thin.js, off the main thread.
import { free } from './free.js';
import { pack, ready, thinner } from './thin.js';

self.onmessage = async ({ data: { id, all, index, errors, near, apart } }) => {
  try {
    await ready;
    const out = thinner(all, index, errors, near), left = apart && pack(all, out);
    self.postMessage({ id, out, left }, [...out, ...Object.values(left || {}).map((a) => a.array)].map((a) => a.buffer));
  } catch (e) {
    self.postMessage({ id, error: String(e?.message || e) });
  }
  free(index, ...Object.values(all).map((a) => a.array)); // one model comes right after the other
};
