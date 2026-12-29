// Where the link of a receipt leads, and of the film of that ride if its driver has put it there (lib/films.ts). Whoever was sent one came to read it: it is here at once, and the game loads only when they want to drive. Apps read the title and the picture from here.
import type { Metadata, Viewport } from 'next';
import { redirect } from 'next/navigation';
import { film } from '@/lib/films';
import { behind } from '@/lib/friends';
import { Paper, bare, colours, euro, starry } from '@/lib/paper';
import { slip } from '@/lib/share';
import { MAIL, SITE } from '@/lib/site';
import { shared } from '@/app/shared';
import { SIGNS } from '@/src/cities/signs.js';

/** Its film, as long as there is one: without it, or if something is wrong with it, the page is that of the receipt. The mark after ? is another one for another film, because apps keep what they have seen under an address. */
async function moving(code: string) {
  const f = await film(code).catch((e) => void console.warn('[film]', (e as Error).message));
  return f && { ...f, src: `/r/${code}/film.mp4?${f.at.toString(36).split('.')[0]}`, poster: f.still ? `/r/${code}/film.jpg?${f.at.toString(36).split('.')[0]}` : undefined };
}

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params, s = await slip(code).catch(() => null);
  if (!s) return { robots: { index: false } };
  const f = await moving(code), said = s.title ? `«${s.title}»` : s.remark;
  const page = shared(`${f ? 'Κούρσα με ταξί, το βίντεο' : 'Απόδειξη ταξί'}: ${s.to ? `${bare(s.to)}, ` : ''}${euro(s.total)}, ${starry(s.stars)}`, `${said}${/[.;!]$/.test(said) ? '' : '.'} Οδηγείτε κι εσείς ταξί στην αληθινή ${SIGNS[s.city].is}, χωρίς GPS.`, `/r/${code}`,
    f?.poster ? { url: f.poster, width: Math.min(720, f.width), height: Math.round((Math.min(720, f.width) * f.height) / f.width), alt: 'Βίντεο από κούρσα στο Ταρίφας' } : { url: `/r/${code}/picture`, width: 1200, height: 630, alt: 'Απόδειξη από κούρσα στο Ταρίφας' });
  return {
    ...page,
    ...(f && { openGraph: { ...page.openGraph, videos: [{ url: SITE + f.src, secureUrl: SITE.startsWith('https:') ? SITE + f.src : undefined, type: 'video/mp4', width: f.width, height: f.height }] } }),
    robots: { index: false },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const s = await slip((await params).code).catch(() => null);
  return s ? { themeColor: colours(s).cab } : {};
}

/** For the game, if they go on to it: how many stars it had, and from which site they came here (src/ui/where.js). And one more receipt that was read, unless they are only back from the game. */
const note = (code: string, stars: number) => `try{var k='tarifas-sent',s=sessionStorage;if((JSON.parse(s.getItem(k))||{}).code!=='${code}'){s.setItem(k,JSON.stringify({code:'${code}',stars:${stars},from:document.referrer&&new URL(document.referrer).host}));fetch('/play/seen',{method:'POST',body:JSON.stringify({sent:'${code}'}),keepalive:true})}}catch(e){}`;

export default async function Page({ params }: Props) {
  const { code } = await params, s = await slip(code).catch(() => null);
  if (!s) redirect('/');
  const f = await moving(code);
  const friend = await behind(code).catch(() => null), { is, path } = SIGNS[s.city], { cab, ink, red } = colours(s);
  return (
    <main className={f ? 'filmed' : undefined}>
      <style>{`:root { --cab: ${cab}; --ink: ${ink}; --red: ${red}; }`}</style>
      <header>
        <h1>ΤΑΡΙΦΑΣ</h1>
        <p>Παιχνίδι στον browser: οδηγείτε ταξί στην αληθινή {is}, χωρίς GPS. Αυτή την κούρσα την έκανε κάποιος παίκτης.</p>
      </header>
      {f && (
        <figure>
          <video src={f.src} poster={f.poster} width={f.width} height={f.height} controls playsInline preload="metadata" />
          <figcaption>Δεν πρέπει να είναι εδώ; Στείλτε μας τον σύνδεσμο στο <a href={`mailto:${MAIL}?subject=${encodeURIComponent(`Βίντεο ${code}`)}`}>{MAIL}</a>.</figcaption>
        </figure>
      )}
      <div className="paper"><Paper s={s} size={19} /></div>
      {s.title || s.remark ? (
        <blockquote>
          <p>{s.title ? 'Τι είπε στον πελάτη' : 'Τι έγραψε ο πελάτης'}</p>
          <b>«{s.title || s.remark}»</b>
          {s.title && s.remark ? <p>{s.remark}</p> : null}
        </blockquote>
      ) : null}
      <div className="go"><a href={`${path}?sent=${code}${friend ? `&f=${friend}` : ''}`}>Οδηγήστε κι εσείς</a>Δωρεάν, χωρίς κατέβασμα και χωρίς λογαριασμό.</div>
      <script dangerouslySetInnerHTML={{ __html: note(code, s.stars) }} />
    </main>
  );
}
