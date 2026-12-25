import type { NextConfig } from 'next';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

const FOLDERS = ['map', 'levels', 'pieces', 'photo', 'voices'], PACKED = ['map', 'levels', 'pieces']; // these as tools/pack.mjs has compressed them, where it has been
/** Changes whenever anything in one of the big folders of public/ does. */
function version(folder: string) {
  const hash = createHash('sha1'), dir = `${import.meta.dirname}/public/${folder}`;
  if (!existsSync(dir)) throw new Error(`public/${folder} is missing: the game cannot run without it${folder === 'pieces' ? '. node tools/pieces.mjs makes it' : ''}`);
  for (const f of readdirSync(dir, { recursive: true, encoding: 'utf8' }).sort()) if (statSync(`${dir}/${f}`).isFile()) hash.update(f).update(readFileSync(`${dir}/${f}`));
  return hash.digest('hex').slice(0, 10);
}

/** What a browser has to ask for to get the map like that: the version of today, and in Brotli. Nothing at home. */
function packed(versions: Record<string, string>) {
  return PACKED.filter((f) => existsSync(`${import.meta.dirname}/public/packed/${f}`)).map((f) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v', value: versions[f] }, { type: 'header' as const, key: 'accept-encoding', value: '.*\\bbr\\b.*' }] }));
}

export default function config(phase: string): NextConfig {
  // the build loads this more than once
  if (phase === PHASE_PRODUCTION_BUILD) process.env.FILE_VERSIONS ||= JSON.stringify(Object.fromEntries(FOLDERS.map((f) => [f, version(f)])));
  const files: Record<string, string> = JSON.parse(process.env.FILE_VERSIONS || '{}');
  const small = packed(files);
  return {
    poweredByHeader: false,
    distDir: process.env.NEXT_DIST || '.next', // tests build next to the running game
    agentRules: false,
    experimental: { agentUpgrade: false, serverActions: { bodySizeLimit: '2.2mb' } }, // an advert for the radio (LIMIT in src/game/onair.js), and the form around it
    htmlLimitedBots: /./, // the title and the picture of a page always stand in its head: Viber and others look nowhere else, and are not on the list that Next has
    reactStrictMode: true,
    devIndicators: false,
    turbopack: { root: import.meta.dirname },
    env: { FILE_VERSIONS: process.env.FILE_VERSIONS || '', BUILD: (process.env.BUILD_SHA || process.env.VERCEL_GIT_COMMIT_SHA || 'home').slice(0, 7) },
    serverExternalPackages: ['@electric-sql/pglite', 'mpg123-decoder'], // the database at home; on Vercel it is a real Postgres. And what opens an MP3 (lib/files.ts)
    outputFileTracingExcludes: { '/*': ['node_modules/@electric-sql/**', 'public/**', 'data/**', '.data/**', '.env*', 'tools/**'] },
    // On our own server the web before this one runs on for an hour (deploy/). A page from before asks for its own map: this web does not have it, and says so, and Caddy asks the other one, and then looks among the files that were kept.
    rewrites: async () => ({ beforeFiles: [
      ...(process.env.BUILD_SHA ? Object.entries(files).map(([f, value]) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v' }], missing: [{ type: 'query' as const, key: 'v', value }], destination: '/not-here' })) : []),
      ...small.map((ask) => ({ ...ask, destination: `/packed${ask.source}.br` })),
    ] }),
    redirects: async () => [['map', 'city'], ['news', 'questions']].map(([was, is]) => ({ source: `/admin/${was}`, destination: `/admin/${is}`, permanent: false })), // pages of the panel that others have taken in
    headers: async () => [
      ...FOLDERS.map((f) => ({ source: `/${f}/:file*`, has: [{ type: 'query' as const, key: 'v' }], headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] })),
      ...small.map((ask) => ({ ...ask, headers: [{ key: 'Content-Encoding', value: 'br' }] })),
      ...small.map(({ source }) => ({ source, headers: [{ key: 'Vary', value: 'Accept-Encoding' }] })),
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'DENY' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
      { source: '/admin/:path*', headers: [{ key: 'Content-Security-Policy', value: "frame-ancestors 'none'" }] },
    ],
  };
}
