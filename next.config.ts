import type { NextConfig } from 'next';
import { createHash, type Hash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { SIGNS } from './src/cities/signs.js';
import { DISCORD, INVITE } from './src/game/discord.js';
import { ALWAYS, group, MARKED } from './src/version.js';

const TOWNS = ['thessaloniki/map', 'thessaloniki/pieces', 'patra/map', 'patra/pieces', 'larissa/map', 'larissa/pieces', 'volos/map', 'volos/pieces', 'london/map', 'london/pieces'].filter((f) => existsSync(`${import.meta.dirname}/public/${f.split('/')[0]}/map/graph.json`)); // the other cities, once their map is there
const FOLDERS = ['map', 'levels', 'south', 'dytika', 'pieces', 'photo', 'voices', 'cars', ...TOWNS], PACKED = ['map', 'levels', 'south', 'dytika', 'pieces', 'cars', ...TOWNS]; // these as tools/pack.mjs has compressed them, where it has been
/** By group (src/version.js), what changes whenever anything in that group does. */
function versions(folder: string) {
  const all: Record<string, Hash> = {}, dir = `${import.meta.dirname}/public/${folder}`, own = folder.split('/').at(-1)!, town = folder.slice(0, -own.length); // the groups have the same names in every city
  if (!existsSync(dir)) throw new Error(`public/${folder} is missing: the game cannot run without it${own === 'pieces' ? '. node tools/pieces.mjs makes it' : ''}`);
  for (const f of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) {
    const of = group(`${own}/${f}`, town);
    if (!of.endsWith(MARKED) && statSync(`${dir}/${f}`).isFile()) (all[of] ??= createHash('sha1')).update(f).update(readFileSync(`${dir}/${f}`));
  }
  return Object.entries(all).map(([of, hash]) => [town + of, hash.digest('hex').slice(0, 8)]);
}
/** All versions of today in a folder, as a pattern. Which of them belongs to which file does not matter here: nobody asks for one with the version of another. */
const today = (files: Record<string, string>, folder: string) => [...new Set(Object.entries(files).filter(([of]) => of.startsWith(folder + '/')).map(([, v]) => v))].join('|');

/** What a browser has to ask for to get the map like that: a version of today, and in Brotli. Nothing at home. */
function packed(files: Record<string, string>) {
  return PACKED.filter((f) => existsSync(`${import.meta.dirname}/public/packed/${f}`)).map((f) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v', value: `(?:${today(files, f)})` }, { type: 'header' as const, key: 'accept-encoding', value: '.*\\bbr\\b.*' }] }));
}

export default function config(phase: string): NextConfig {
  // the build loads this more than once
  if (phase === PHASE_PRODUCTION_BUILD) process.env.FILE_VERSIONS ||= JSON.stringify(Object.fromEntries([...FOLDERS.flatMap(versions), ...FOLDERS.filter((f) => /pieces$|^cars$/.test(f)).map((f) => [f + MARKED, ALWAYS])]));
  const files: Record<string, string> = JSON.parse(process.env.FILE_VERSIONS || '{}');
  const small = packed(files);
  return {
    poweredByHeader: false,
    distDir: process.env.NEXT_DIST || '.next', // tests build next to the running game
    agentRules: false,
    experimental: { agentUpgrade: false, staleTimes: { dynamic: 30, static: 30 }, // a page of /admin that was open so many seconds ago, or that the mouse was on (app/admin/(in)/tabs.tsx), is there at once
      serverActions: { bodySizeLimit: '2.2mb' } }, // an advert for the radio (LIMIT in src/game/onair.js), and the form around it
    htmlLimitedBots: /./, // the title and the picture of a page always stand in its head: Viber and others look nowhere else, and are not on the list that Next has
    reactStrictMode: true,
    devIndicators: false,
    turbopack: { root: import.meta.dirname },
    env: { FILE_VERSIONS: process.env.FILE_VERSIONS || '', BUILD: (process.env.BUILD_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'home').slice(0, 7) },
    serverExternalPackages: ['@electric-sql/pglite', 'mpg123-decoder'], // the database at home; on Vercel it is a real Postgres. And what opens an MP3 (lib/files.ts)
    outputFileTracingExcludes: { '/*': ['node_modules/@electric-sql/**', 'public/**', 'data/**', '.data/**', '.env*', 'tools/**'] },
    // On our own server the web before this one runs on for an hour (deploy/). A page from before asks for its own map: this web does not have it, and says so, and Caddy asks the other one, and then looks among the files that were kept.
    rewrites: async () => ({ beforeFiles: [
      ...Object.entries(SIGNS).map(([id, { short }]) => ({ source: `/${short}`, destination: `/to/${id}` })),
      ...(process.env.BUILD_SHA ? FOLDERS.map((f) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v' }], missing: [{ type: 'query' as const, key: 'v', value: `(?:${today(files, f)})` }], destination: '/not-here' })) : []),
      ...small.map((ask) => ({ ...ask, destination: `/packed${ask.source}.br` })),
    ] }),
    redirects: async () => [
      ...[['map', 'city'], ['news', 'questions']].map(([was, is]) => ({ source: `/admin/${was}`, destination: `/admin/${is}`, permanent: false })), // pages of the panel that others have taken in
      ...(INVITE ? [{ source: DISCORD, destination: INVITE, permanent: false }] : []), // the players' own Discord
    ],
    headers: async () => [
      ...FOLDERS.map((f) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v' }], headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] })),
      { source: '/spoken/:id(\\w+).mp3', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }, // named after the voice and the words
      { source: '/songs/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      ...small.map((ask) => ({ ...ask, headers: [{ key: 'Content-Encoding', value: 'br' }] })),
      ...small.map(({ source }) => ({ source, headers: [{ key: 'Vary', value: 'Accept-Encoding' }] })),
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
      { source: '/admin/:path*', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }] },
    ],
  };
}
