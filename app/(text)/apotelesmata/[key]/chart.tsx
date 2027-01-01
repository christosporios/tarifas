import { DAILY, timeline } from '@/lib/figures';
import type { Results } from '@/lib/results';

const W = 600, H = 96, athens = { timeZone: 'Europe/Athens' } as const;
const say = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleString('el', { ...athens, ...o });
const hour = (t: number) => say(t, { hour: '2-digit', hour12: false }).slice(0, 2);
/** The top of the scale: the next round number, so that it does not move with every listener. */
const round = (n: number) => { const p = 10 ** Math.floor(Math.log10(Math.max(n, 1))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((k) => k >= n && k % 1 === 0)!; };

/** Over time: one small chart for each thing that is counted, since they are of very different size. The same numbers by day stand in the table below. */
export function Chart({ of: r, cols }: { of: Results; cols: (keyof typeof DAILY)[] }) {
  const { by, slots } = timeline(r), n = slots.length, step = W / n, bar = Math.max(1, Math.min(24, step - (step > 6 ? 2 : 1)));
  if (n < 2) return null;
  const when = (t: number) => say(t, { weekday: 'long', day: 'numeric', month: 'numeric' }) + (by === 'hour' ? `, ${hour(t)}:00 ως ${hour(t + 3600e3)}:00` : '');
  const every = Math.ceil(n / 5), ticks = slots.flatMap(({ at }, i) => (by === 'hour' ? i === 0 || hour(at) === '00' : i % every === 0) ? [{ i, name: say(at, { day: 'numeric', month: 'numeric' }) }] : []);
  return (
    <section>
      <h2>{by === 'hour' ? 'Ώρα με την ώρα' : 'Μέρα με τη μέρα'}</h2>
      <div className="charts">{cols.map((k) => {
        const most = Math.max(...slots.map((s) => s[k])), top = round(most), y = (v: number) => (v / top) * H;
        return (
          <figure className="chart" key={k}>
            <figcaption><b>{DAILY[k]}</b> <span>{most ? `Μέγιστο: ${most.toLocaleString('el')}, ${when(slots.find((s) => s[k] === most)!.at)}` : 'Τίποτα ακόμα'}</span></figcaption>
            <div>
              {most > 0 && <i>κλίμακα ως {top.toLocaleString('el')}</i>}
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${DAILY[k]}, στον χρόνο`}>
                <path className="grid" d={`M0 .5H${W}${ticks.slice(1).map(({ i }) => `M${i * step} 0V${H}`).join('')}`} />
                {slots.map((s, i) => <g key={s.at}><title>{`${when(s.at)}: ${s[k].toLocaleString('el')}`}</title><rect className="hit" x={i * step} width={step} height={H} />{s[k] > 0 && <rect x={i * step + (step - bar) / 2} y={H - Math.max(2, y(s[k]))} width={bar} height={Math.max(2, y(s[k]))} />}</g>)}
                <path className="base" d={`M0 ${H - 0.5}H${W}`} />
              </svg>
            </div>
            <p aria-hidden="true">{ticks.filter(({ i }, k) => i / n < 0.85 && !(k === 0 && ticks[1]?.i / n < 0.15)).map(({ i, name }) => <span key={i} style={{ left: `${(i / n) * 100}%` }}>{name}</span>)}</p>
          </figure>
        );
      })}</div>
    </section>
  );
}
