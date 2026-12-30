// The files of the measured corners (src/cities/<id>/portraits) as the built game loads them: pieces/corners/<name>.<mark>.js, made with the other pieces (tools/pieces.mjs).
// What a bundler loads with import() it keeps for good. Whoever drives through the centre passes hundreds of corners, each of them code that draws its signs, and two workers kept them all:
// 40 MB in each after nine places, and iPhones closed the page twice as often in Athens as before (28 Dec 2026). These are run and forgotten: `run` in src/world/portraits/brought.js.
import { build } from 'esbuild';
import { reads } from './unchanged.mjs';
import { inCity } from './whole.mjs';
import { SHARED } from '../src/world/portraits/brought.js';

/** All of them, by name: what `run` takes. */
export async function corners(names, dir = inCity('portraits')) {
  const files = names.map((n) => `${dir}/${n}.js`); // and nothing else: whoever imports more is an error, below
  const { outputFiles, metafile } = await reads(files, () => build({
    entryPoints: files, outdir: '/', write: false, metafile: true, bundle: true, external: Object.keys(SHARED), format: 'cjs', minify: true, charset: 'utf8', target: 'safari15', logLevel: 'error',
  }));
  for (const [f, { inputs }] of Object.entries(metafile.outputs)) if (Object.keys(inputs).length > 1) throw new Error(`${f}: a corner may only import what is in SHARED (src/world/portraits/brought.js), not ${Object.keys(inputs).slice(0, -1)}`);
  return new Map(outputFiles.map((f) => [f.path.split(/[\\/]/).pop(), f.contents]));
}
