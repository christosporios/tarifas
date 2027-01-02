// next build makes a few keys: for its preview mode, and for what a server action takes along. The image that GitHub builds is public, and so are the keys in it.
// Whoever fetches one gives it keys of its own before it goes online (deploy/up.sh): node tools/keys.mjs
import { createHmac, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const json = (file) => JSON.parse(readFileSync(`.next/${file}`, 'utf8'));
const { previewModeId, previewModeSigningKey, previewModeEncryptionKey } = json('prerender-manifest.json').preview, { encryptionKey } = json('server/server-reference-manifest.json');
// With SEED they are made of it, and of the key that was there: so two machines of ours that have the same seed give a version the same keys, and a page of one is understood by the other
// (the web on a machine of its own, deploy/web.yaml). Without it they are anybody's guess, as before.
const seed = process.env.SEED, bytes = (key, n) => (seed ? createHmac('sha256', seed).update(key).digest().subarray(0, n) : randomBytes(n));
const fresh = [previewModeId, previewModeSigningKey, previewModeEncryptionKey].map((key) => [key, bytes(key, key.length / 2).toString('hex')]).concat([[encryptionKey, bytes(encryptionKey, 32).toString('base64')]]);
for (const file of ['prerender-manifest.json', 'server/preview-props.json', 'server/server-reference-manifest.json', 'server/server-reference-manifest.js']) {
  const was = readFileSync(`.next/${file}`, 'utf8'), now = fresh.reduce((s, [old, key]) => s.replaceAll(old, key), was);
  if (now === was) throw new Error(`no key in ${file}`);
  writeFileSync(`.next/${file}`, now);
}
