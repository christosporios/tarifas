// Where the link of a receipt leads. Whoever was sent one came to read it: it is here at once, and the game loads only when they want to drive. Apps read the title and the picture from here.
import type { Metadata, Viewport } from 'next';
import { redirect } from 'next/navigation';
import { behind } from '@/lib/friends';
import { Paper, bare, colours, euro, starry } from '@/lib/paper';
import { slip } from '@/lib/share';
import { shared } from '@/app/shared';
import { SIGNS } from '@/src/cities/signs.js';

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params, s = await slip(code).catch(() => null);
  if (!s) return { robots: { index: false } };
  const said = s.title ? `«${s.title}»` : s.remark;
  return {
    ...shared(`Απόδειξη ταξί: ${s.to ? `${bare(s.to)}, ` : ''}${euro(s.total)}, ${starry(s.stars)}`, `${said}${/[.;!]$/.test(said) ? '' : '.'} Οδηγείτε κι εσείς ταξί στην αληθινή ${SIGNS[s.city].is}, χωρίς GPS.`, `/r/${code}`,
      { url: `/r/${code}/picture`, width: 1200, height: 630, alt: 'Απόδειξη από κούρσα στο Ταρίφας' }),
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
  const friend = await behind(code).catch(() => null), { is, path } = SIGNS[s.city], { cab, ink, red } = colours(s);
  return (
    <main>
      <style>{`:root { --cab: ${cab}; --ink: ${ink}; --red: ${red}; }`}</style>
      <header>
        <h1>ΤΑΡΙΦΑΣ</h1>
        <p>Παιχνίδι στον browser: οδηγείτε ταξί στην αληθινή {is}, χωρίς GPS. Αυτή την κούρσα την έκανε κάποιος παίκτης.</p>
      </header>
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
