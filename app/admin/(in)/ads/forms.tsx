'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { ALL, H, LIMIT, POSTERS, W, spread } from '@/src/world/posters.js';
import { advertise, hang, share, type Told } from '../../actions';
import { useEdits } from '../only';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'], HEAVY = 20e6;
const Says = ({ told }: { told: Told }) => <p className={'note' + (told?.error ? ' bad' : '')} role="status">{told?.error || told?.ok}</p>;

/** One of the game's own, by the code that draws it in the street. */
export function Drawn({ id, name }: { id: string; name: string }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => void POSTERS.find((p) => p.id === id)?.draw(c.current!.getContext('2d')!), [id]);
  return <canvas className="panel" ref={c} width={W} height={H} role="img" aria-label={name} />;
}
export function Switch({ id, name, on }: { id: string; name: string; on: boolean }) {
  const edits = useEdits(), [told, act, busy] = useActionState(hang, null);
  return (
    <form action={act}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="to" value={on ? 'off' : 'on'} />
      <div className="top"><h3>{name}</h3><button className="switch" role="switch" aria-checked={on} aria-label={`Παίζει: ${name}`} disabled={!edits || busy} /></div>
      {told?.error && <Says told={told} />}
    </form>
  );
}

/** Whole numbers in the proportion of these that together make exactly `whole`: what rounding leaves over goes to those who lost most by it. */
function round(at: [string, number][], whole: number): Record<string, number> {
  const all = at.reduce((n, [, x]) => n + x, 0) || 1, l = at.map(([id, x]) => ({ id, x: (x / all) * whole, n: Math.floor((x / all) * whole) }));
  let left = whole - l.reduce((n, a) => n + a.n, 0);
  for (const a of [...l].sort((a, b) => b.x - b.n - (a.x - a.n))) if (left-- > 0) a.n++;
  return Object.fromEntries(l.map((a) => [a.id, a.n]));
}
/** Who hangs at how many of the shelters. Every field says what is so: a number somebody has set, or what the others leave for this one. The numbers are counted here by the rule the street goes by, while one types. packs: the percentages of the packages that run now, which are set there. */
export function Shares({ ads, packs = [] }: { ads: { id: string; name: string; share: number | null }[]; packs?: { id: string; name: string; share: number }[] }) {
  const edits = useEdits(), [told, act, busy] = useActionState(share, null), [now, set] = useState<Record<string, string>>(Object.fromEntries(ads.flatMap((a) => (a.share ? [[a.id, String(a.share)]] : [])))); // only those that are set
  const parts = Object.fromEntries([...packs.map((p) => [p.id, p.share] as const), ...Object.entries(now).flatMap(([id, n]) => (+n > 0 ? [[id, +n] as const] : []))]), sum = Object.values(parts).reduce((a, b) => a + b, 0), free = ads.filter((a) => !(a.id in now)), much = sum > 100;
  const at: Record<string, number> = spread([...packs, ...ads].map((a) => a.id), parts), rest = round(free.map((a) => [a.id, at[a.id]]), much ? 0 : 100 - sum), stops = round(Object.entries(at), ALL);
  const loose = (id: string) => set(({ [id]: _, ...others }) => others);
  return (
    <form className="form shares" onSubmit={(e) => { e.preventDefault(); const f = new FormData(); for (const a of ads) f.set(`share ${a.id}`, now[a.id] || ''); startTransition(() => act(f)); }}>
      <h2>Μοιρασιά στάσεων</h2>
      <p className="soft">{edits && 'Γράψτε ποσοστό σε όποια θέλετε. '}Όσες είναι στο «αυτόματα» μοιράζονται ό,τι μένει, μία σε κάθε όψη της στάσης: δύο όψεις μετράνε εδώ για μία στάση.</p>
      <ul>
        {packs.map((p) => <li key={p.id}><span>Πακέτο «{p.name}»</span><span /><span className="pct">{p.share} %</span><span>{much ? '' : `${stops[p.id]} ${stops[p.id] === 1 ? 'στάση' : 'στάσεις'}`}</span></li>)}
        {ads.map((a) => {
          const own = a.id in now;
          return (
            <li key={a.id}>
              <label htmlFor={`share-${a.id}`}>{a.name}</label>
              <label className="auto"><input type="checkbox" checked={!own} disabled={!edits} onChange={() => (own ? loose(a.id) : set({ ...now, [a.id]: String(rest[a.id] || 1) }))} aria-label={`Αυτόματα: ${a.name}`} /> αυτόματα</label>
              <span className={own ? 'pct' : 'pct soft'}><input id={`share-${a.id}`} type="number" min={own ? 1 : 0} max={100} step={1} inputMode="numeric" disabled={!edits} value={own ? now[a.id] : rest[a.id]} onFocus={(e) => e.target.select()} onChange={(e) => set({ ...now, [a.id]: e.target.value })} onBlur={() => now[a.id] === '' && loose(a.id)} /> %</span>
              <span className={own ? '' : 'soft'}>{much ? '' : `${stops[a.id]} ${stops[a.id] === 1 ? 'στάση' : 'στάσεις'}`}</span>
            </li>
          );
        })}
      </ul>
      <p className={'total' + (much ? ' bad' : '')}>{much ? `Όσα έχετε γράψει κάνουν ${sum}%. Το πολύ 100%.`
        : free.length || sum === 100 ? `Σύνολο: 100%, ${ALL} στάσεις.${sum && free.length ? (sum < 100 ? ` Έχετε ορίσει ${sum}%, και ${100 - sum}% μένει για ${free.length === 1 ? 'τη μία' : `τις ${free.length}`} στο «αυτόματα».` : ' Για όσες είναι στο «αυτόματα» δεν μένει καμία.') : ''}`
        : `Έχετε ορίσει ${sum}% και καμία δεν είναι στο «αυτόματα», οπότε και οι ${ALL} στάσεις μοιράζονται με αυτή την αναλογία.`}</p>
      {edits && <button className="go" disabled={busy || much}>{busy ? 'Αποθηκεύεται…' : 'Αποθήκευση'}</button>}
      <Says told={told} />
    </form>
  );
}

/** JPEG, because Safari cannot write WebP, and a little worse until it is light enough. */
async function small(c: HTMLCanvasElement) {
  for (const q of [0.9, 0.8, 0.65, 0.5, 0.3]) {
    const b = await new Promise<Blob | null>((go) => c.toBlob(go, 'image/jpeg', q));
    if (b && b.size <= LIMIT) return b;
  }
  return null;
}
/** A new advert, or another picture and name for one that is there. What the preview shows is what gets sent. pack: where a new one belongs. */
export function Upload({ ad, pack }: { ad?: { id: string; name: string }; pack?: string }) {
  const [told, act, busy] = useActionState(async (was: Told, f: FormData) => {
    const r = await advertise(was, f).catch((): Told => ({ error: 'Δεν έφτασε στον διακομιστή. Δοκιμάστε ξανά.' }));
    if (r?.ok) set(null), (file.current!.value = '');
    if (r?.ok && !ad) setName('');
    return r;
  }, null);
  const [picture, set] = useState<ImageBitmap | null>(null), [bad, setBad] = useState(''), [opening, setOpening] = useState(false), [whole, setWhole] = useState(false), [back, setBack] = useState('#ffffff'), [name, setName] = useState(ad?.name || '');
  const c = useRef<HTMLCanvasElement>(null), file = useRef<HTMLInputElement>(null), latest = useRef(0);
  useEffect(() => {
    if (!picture) return;
    const g = c.current!.getContext('2d')!, k = Math[whole ? 'min' : 'max'](W / picture.width, H / picture.height), w = picture.width * k, h = picture.height * k;
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    g.imageSmoothingQuality = 'high';
    g.drawImage(picture, (W - w) / 2, (H - h) / 2, w, h);
  }, [picture, whole, back]);
  async function pick(f?: File) {
    const n = ++latest.current; // a large file takes a while to open, and by then another one may have been chosen
    setBad(''), set(null), setOpening(false);
    if (!f) return;
    if (!TYPES.includes(f.type)) return setBad('Μόνο εικόνες PNG, JPEG ή WebP.');
    if (f.size > HEAVY) return setBad(`Το αρχείο είναι πολύ βαρύ: ως ${HEAVY / 1e6} MB.`);
    setOpening(true);
    const b = await createImageBitmap(f).catch(() => null);
    if (n !== latest.current) return b?.close();
    setOpening(false);
    b ? set(b) : setBad('Το αρχείο δεν ανοίγει σαν εικόνα.');
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('name', name);
    if (ad) f.set('id', ad.id);
    if (pack) f.set('pack', pack);
    if (picture) {
      const b = await small(c.current!);
      if (!b) return setBad('Η εικόνα δεν γίνεται αρκετά ελαφριά.');
      f.set('picture', b, 'picture.jpg');
    }
    startTransition(() => act(f));
  }
  return (
    <form className={'form' + (ad && !picture ? '' : ' upload')} onSubmit={send}>
      {!ad && !pack && <h2>Ανεβάστε μία</h2>}
      <div className="form">
        <label>{ad ? 'Άλλη εικόνα' : 'Εικόνα'} <span>PNG, JPEG ή WebP, όρθια, από {W} × {H} και πάνω.</span><input ref={file} type="file" accept={TYPES.join()} required={!ad} onChange={(e) => pick(e.target.files?.[0])} /></label>
        {picture && (
          <fieldset>
            <label className="check"><input type="radio" checked={!whole} onChange={() => setWhole(false)} />Να γεμίζει, κι ας κόβεται</label>
            <label className="check"><input type="radio" checked={whole} onChange={() => setWhole(true)} />Ολόκληρη, με φόντο</label>
            {whole && <label className="check"><input type="color" value={back} onChange={(e) => setBack(e.target.value)} />Χρώμα</label>}
          </fieldset>
        )}
        <label>Όνομα<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required /></label>
        <button className="go" disabled={busy || opening || !!bad}>{busy ? 'Ανεβαίνει…' : opening ? 'Ανοίγει…' : ad ? 'Αποθηκεύστε' : pack ? 'Προσθέστε την αφίσα' : 'Βάλτε την στις στάσεις'}</button>
        <Says told={bad ? { error: bad } : told} />
      </div>
      {picture && <canvas className="panel" ref={c} width={W} height={H} role="img" aria-label="Έτσι θα φαίνεται" />}
    </form>
  );
}
