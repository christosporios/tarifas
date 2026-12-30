// The receipt as a picture: 1200 × 630 for the preview of its link, 1080 × 1920 for a story. The game shows the driver the very same one before they send it.
import { readFileSync } from 'node:fs';
import { Worker } from 'node:worker_threads';
import { ImageResponse } from 'next/og';
import type { ReactElement, ReactNode } from 'react';
import { CITIES } from '../src/cities/all.js';
import { SIGNS } from '../src/cities/signs.js';
import type { Slip } from './share';

const font = (file: string) => `${process.cwd()}/lib/fonts/${file}.ttf`;
/** Two files of the same name do not add up here: whatever the first one lacks is looked for under the next name. */
const TEXT = 'Game euro, Greek, Latin'; // all money here is the game's, and its € is upside down (tools/game-euro.py)
const FONTS = [
  ...([600, 900] as const).flatMap((weight) => ['Greek', 'Latin'].map((name) => ({ name, path: font(`commissioner-${name.toLowerCase()}-${weight}`), weight }))),
  ...([600, 900] as const).map((weight) => ({ name: 'Game euro', path: font(`game-euro-${weight}`), weight })),
  { name: 'Oi', path: font('oi-greek'), weight: 900 as const },
];

const INK = '#1b1a17';
/** What is round the paper has the colours of the cabs of that city, as its first page has. */
export const colours = (s: Slip) => CITIES[s.city].poster ?? { cab: '#f2b008', ink: INK, red: '#d8301a' };
export const euro = (v: number) => v.toFixed(2).replace('.', ',') + ' €';
export const bare = (to: string) => to.replace(/^(στ[ηο]ν?|στους|στις|στα) /, '');
const upper = (s: string) => s.toLocaleUpperCase('el').normalize('NFD').replace(/\u0301/g, '').normalize('NFC');
/** ★★★½, for the title. */
export const starry = (n: number) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');

const STAR = 'M12 1.6l3.1 7 7.6.7-5.8 5 1.8 7.5L12 17.8l-6.7 4 1.8-7.5-5.8-5 7.6-.7Z', HALF = 'M12 1.6v16.2l-6.7 4 1.8-7.5-5.8-5 7.6-.7Z'; // drawn: the font has none
const Row = ({ a, b, bold }: { a: string; b: string; bold?: boolean }) => <div style={{ display: 'flex', justifyContent: 'space-between', ...(bold && { fontWeight: 900, fontSize: '1.28em' }) }}><span>{a}</span><span>{b}</span></div>;
const Line = () => <div style={{ display: 'flex', borderTop: `3px dashed #8b8879`, margin: '.5em 0' }} />;
/** Also on the page of the receipt (app/r), as HTML. */
export function Paper({ s, size }: { s: Slip; size: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: size * 15.5, padding: size * 1.25, background: '#fbfaf5', color: INK, fontSize: size, lineHeight: 1.5, boxShadow: '0 18px 50px rgba(0,0,0,.4)', transform: 'rotate(2.5deg)' }}>
      <div style={{ display: 'flex', justifyContent: 'center', fontWeight: 900, fontSize: '1.2em' }}>ΑΠΟΔΕΙΞΗ</div>
      {s.to ? <div style={{ display: 'flex', justifyContent: 'center', textAlign: 'center', lineHeight: 1.2, marginTop: '.2em' }}>{upper(bare(s.to))}</div> : null}
      <Line />
      <Row a="Κούρσα" b={euro(s.fare)} />
      {s.tip ? <Row a="Τιπ" b={euro(s.tip)} /> : null}
      {s.story ? <Row a={`Ιστορίες ×${s.times.toFixed(1).replace('.', ',')}`} b={euro(s.story)} /> : null}
      {s.cut ? <Row a={s.swap ?? 'Κρατήσεις'} b={`−${euro(s.cut)}`} /> : null}
      <Line />
      <Row a="ΣΥΝΟΛΟ" b={euro(s.total)} bold />
      <div role="img" aria-label={`${s.stars.toString().replace('.', ',')} στα 5 αστέρια`} style={{ display: 'flex', justifyContent: 'center', marginTop: size * 0.4 }}>
        {Array.from({ length: Math.ceil(s.stars) }, (_, i) => <svg key={i} viewBox="0 0 24 24" width={size * 1.7} height={size * 1.7} style={{ margin: `0 ${size * 0.08}px` }}><path fill="#a87400" fillOpacity={i + 1 > s.stars ? 0.22 : 1} d={STAR} /><path fill="#a87400" d={HALF} /></svg>)}
      </div>
    </div>
  );
}
/** What they say about it: the story that was told and what the passenger thinks of it, or only the remark. */
function Says({ s, size }: { s: Slip; size: number }) {
  const { ink } = colours(s);
  const big = s.title || s.remark;
  if (!big) return <div style={{ display: 'flex', fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: '-.02em', color: ink }}>Οδηγείτε ταξί στην αληθινή {SIGNS[s.city].is}</div>;
  const fit = size * (big.length > 60 ? 0.78 : big.length > 38 ? 0.9 : 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', color: ink }}>
      <div style={{ display: 'flex', fontWeight: 600, fontSize: size * 0.42 }}>{s.title ? 'Τι είπα στον πελάτη' : 'Τι έγραψε ο πελάτης'}</div>
      <div style={{ display: 'flex', fontWeight: 900, fontSize: fit, lineHeight: 1.1, letterSpacing: '-.02em', marginTop: size * 0.2 }}>{`«${big}»`}</div>
      {s.title && s.remark ? <div style={{ display: 'flex', fontWeight: 600, fontSize: size * 0.5, lineHeight: 1.3, marginTop: size * 0.35 }}>{s.remark}</div> : null}
    </div>
  );
}
const Name = ({ s, size }: { s: Slip; size: number }) => <div style={{ display: 'flex', fontFamily: 'Oi', color: colours(s).red, fontSize: size, lineHeight: 0.9 }}>ΤΑΡΙΦΑΣ</div>;

/** The page without any functions in it, as another thread can be sent it. */
function plain(node: ReactNode): unknown {
  if (Array.isArray(node)) return node.map(plain);
  if (!node || typeof node !== 'object') return node;
  const { type, props } = node as ReactElement<{ children?: ReactNode }>;
  return typeof type === 'function' ? plain((type as (p: object) => ReactNode)(props)) : { type, key: null, props: { ...props, children: plain(props.children) } };
}
type Job = { page: unknown; width: number; height: number };
/** Here, where everybody waits meanwhile: only if the thread does not work. */
const here = ({ page, ...size }: Job) => new ImageResponse(page as ReactElement, { ...size, fonts: FONTS.map(({ path, ...f }) => ({ ...f, data: readFileSync(path) })) }).arrayBuffer();

let thread: Worker | undefined, last = 0;
const waiting = new Map<number, { ok: (data: ArrayBuffer) => void; no: (e: Error) => void }>();
/** On a thread of its own (paper.thread.mjs). Until 29 December 2026 it was drawn here, and at each receipt that somebody shared nobody got an answer from the web for one to two and a half seconds. */
function apart(job: Job) {
  if (!thread) {
    const mine = (thread = new Worker(`${process.cwd()}/lib/paper.thread.mjs`));
    const over = (e: Error) => {
      if (thread !== mine) return;
      thread = undefined; // the next picture starts another
      for (const w of waiting.values()) w.no(e);
      waiting.clear();
    };
    mine.on('message', ({ id, data, error }: { id: number; data?: ArrayBuffer; error?: string }) => {
      const w = waiting.get(id);
      waiting.delete(id);
      if (data) w?.ok(data);
      else w?.no(new Error(error));
    }).on('error', over).on('exit', () => over(new Error('the thread has ended')));
    mine.unref(); // it keeps nobody from closing
  }
  return new Promise<ArrayBuffer>((ok, no) => {
    waiting.set(++last, { ok, no });
    thread!.postMessage({ id: last, ...job, fonts: FONTS });
  });
}

/** As a PNG. */
export async function picture(s: Slip, tall: boolean): Promise<ArrayBuffer> {
  const { cab, ink } = colours(s);
  const page = tall ? (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', padding: '230px 84px 300px', alignItems: 'center', justifyContent: 'space-between', background: cab, fontFamily: TEXT, fontWeight: 600 }}>
      <Name s={s} size={128} />
      <Paper s={s} size={40} />
      <div style={{ display: 'flex', width: '100%' }}><Says s={s} size={84} /></div>
      <div style={{ display: 'flex', width: '100%', fontWeight: 600, fontSize: 40, color: ink }}>www.tarifas.cab</div>
    </div>
  ) : (
    <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'space-between', padding: '0 58px 0 56px', background: `linear-gradient(100deg, ${cab} 69%, ${INK} 69.1%)`, fontFamily: TEXT, fontWeight: 600 }}>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 600, height: 520 }}>
        <Says s={s} size={62} />
        <div style={{ display: 'flex', flexDirection: 'column' }}><Name s={s} size={80} /><div style={{ display: 'flex', fontSize: 27, color: ink, marginTop: 14 }}>www.tarifas.cab</div></div>
      </div>
      <Paper s={s} size={27} />
    </div>
  );
  const job = { page: plain(page), ...(tall ? { width: 1080, height: 1920 } : { width: 1200, height: 630 }) };
  return apart(job).catch((e) => (console.warn('[paper] drawn without its thread:', (e as Error).message), here(job)));
}
