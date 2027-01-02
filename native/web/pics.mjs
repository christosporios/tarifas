// The game's pictures as the app can read them: Skia as it comes ready made knows neither avif nor webp. For the site by itself, since they hardly ever change (deploy/Dockerfile): node native/web/pics.mjs <folder>
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const repo = fileURLToPath(new URL('../../', import.meta.url)).replaceAll('\\', '/');
export async function pictures(to) {
  const all = (d) => readdirSync(repo + d, { recursive: true }).map((f) => `${d}/${f}`.replaceAll('\\', '/')).filter((f) => /\.(avif|webp)$/.test(f) && statSync(repo + f).isFile()), list = ['src', 'public/photo', 'public/cab', 'public/cars'].filter((d) => existsSync(repo + d)).flatMap(all);
  await Promise.all(list.map(async (f) => (mkdirSync(dirname(`${to}/${f}`), { recursive: true }), writeFileSync(`${to}/${f}.png`, await sharp(repo + f).png({ compressionLevel: 1 }).toBuffer()))));
  console.log(list.length, 'pictures');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await pictures(resolve(process.argv[2]));
