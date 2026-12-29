// The version and the build of each of our own apps, in native/versions/<app>.json, so that no two packages ever have the same ones: the panel could not tell them apart, and a store refuses the second.
//   node tools/version.mjs mac          0.2.0 1
//   node tools/version.mjs mac new      the same for a package that goes out. Fails if one was made with this build already
//   node tools/version.mjs mac made     right after it was made. Commit the file
//   node tools/version.mjs mac raise    before the next one: 0.2.1 2. Or raise minor (0.3.0), major (1.0.0), build (only that, for a store that has refused the last one)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { APPS, VERSION } from '../src/apps.js';

/** The file after that step. */
export function step(is, what, part = 'patch') {
  const { version, build, made } = is, numbers = VERSION.exec(version)?.slice(1).map(Number);
  if (!numbers || !Number.isInteger(build) || build < 1 || !Number.isInteger(made) || made < 0 || made > build) throw new Error('this file makes no sense: version x.y.z, build from 1, made up to build');
  if (!what) return is;
  if (what === 'new') {
    if (made === build) throw new Error(`${version} (${build}) was made already. First: raise`);
    return is;
  }
  if (what === 'made') return { version, build, made: build };
  const k = ['major', 'minor', 'patch', 'build'].indexOf(part);
  if (what !== 'raise' || k < 0) throw new Error('new, made, or raise with patch, minor, major or build');
  return { version: k === 3 ? version : numbers.map((n, i) => (i < k ? n : i === k ? n + 1 : 0)).join('.'), build: build + 1, made };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [app, what, part] = process.argv.slice(2), at = fileURLToPath(new URL(`../native/versions/${app}.json`, import.meta.url));
  try {
    if (!APPS.includes(app)) throw new Error(`which app: ${APPS.join(', ')}`);
    const was = JSON.parse(readFileSync(at, 'utf8')), is = step(was, what, part);
    if (is !== was) writeFileSync(at, `{ "version": "${is.version}", "build": ${is.build}, "made": ${is.made} }\n`);
    console.log(is.version, is.build);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
