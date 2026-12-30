// Draws the pictures of receipts for lib/paper.tsx, one after the other, on a thread of its own: each takes a second or two, and the web answers everybody on its only other one.
import { readFileSync } from 'node:fs';
import { parentPort } from 'node:worker_threads';
import { ImageResponse } from 'next/dist/compiled/@vercel/og/index.node.js'; // what next/og is

const known = new Map();
const font = (path) => known.get(path) ?? known.set(path, readFileSync(path)).get(path);
let before = Promise.resolve();
parentPort.on('message', ({ id, page, width, height, fonts }) => void (before = before.then(async () => {
  try {
    const data = await new ImageResponse(page, { width, height, fonts: fonts.map(({ path, ...f }) => ({ ...f, data: font(path) })) }).arrayBuffer();
    parentPort.postMessage({ id, data }, [data]);
  } catch (e) {
    parentPort.postMessage({ id, error: String(e?.message || e) });
  }
})));
