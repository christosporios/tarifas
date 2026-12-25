/** n: null where nobody has counted yet. over: how much of n is of the second kind, which stands on the first. more: what else there is to say about it, in the tooltip and in the table. */
export type Bar = { at: string; n: number | null; over?: number; more?: string };
const plain = (v: number) => v.toLocaleString('el');

/** Columns over time, with a tooltip each and the same numbers as a table. What is below zero hangs from the line. No script needed.
    unit: one and many, or how to say a number. last: the number of the last one stands on it. kinds: the names of the two that stand on each other. */
export function Columns({ title, sub, data, unit, ends, last, kinds }: { title?: string; sub?: string; data: Bar[]; unit: [string, string] | ((n: number) => string); ends: string[]; last?: boolean; kinds?: [string, string] }) {
  const all = data.map((d) => d.n || 0), step = nice(Math.max(...all, ...all.map((n) => -n), 1) / 2), top = Math.ceil(Math.max(...all, 1e-9) / step) * step, low = Math.floor(Math.min(...all, 0) / step) * step, tall = top - low;
  const short = typeof unit === 'function' ? unit : plain, say = (n: number | null) => (n === null ? 'Δεν μετρούσαμε ακόμα' : typeof unit === 'function' ? unit(n) : `${plain(n)} ${n === 1 ? unit[0] : unit[1]}`);
  const lines = Array.from({ length: Math.round(tall / step) + 1 }, (_, i) => low + i * step), up = (v: number) => `${((v - low) / tall) * 100}%`;
  return (
    <figure>
      <figcaption>{title && <h3>{title}</h3>}{sub && <span className="soft small">{sub}</span>}{kinds && <ul className="kinds">{kinds.map((k) => <li key={k}><i />{k}</li>)}</ul>}</figcaption>
      <div className="plot">
        <div className="scale" aria-hidden>{lines.map((v) => <span key={v} style={{ bottom: up(v) }}>{short(v)}</span>)}</div>
        <div className="cols">
          {lines.map((v) => <div key={v} className={v ? 'grid' : 'grid zero'} style={{ bottom: up(v) }} />)}
          {data.map((d, i) => (
            <div key={d.at} className={'col' + ((i + 0.5) / data.length < 1 / 3 ? ' early' : (i + 0.5) / data.length > 2 / 3 ? ' late' : '')} tabIndex={0} aria-label={`${d.at}: ${say(d.n)}${d.more ? `, ${d.more}` : ''}`}>
              {!!d.n && d.n !== d.over && <i className={d.n < 0 ? 'minus' : d.over ? 'under' : undefined} style={{ height: `max(2px, ${(Math.abs(d.n - (d.over || 0)) / tall) * 100}%)`, ...(d.n < 0 ? { top: `${(top / tall) * 100}%` } : { bottom: up(0) }) }} />}
              {!!d.n && !!d.over && <i className="over" style={{ height: `max(2px, ${(d.over / tall) * 100}% - 2px)`, bottom: `calc(${up(d.n - d.over)} + 2px)` }} />}
              {last && i === data.length - 1 && d.n !== null && <b style={{ bottom: `calc(${up(Math.max(d.n, 0))} + 3px)` }}>{short(d.n)}</b>}
              <span className="tip"><b>{say(d.n)}</b>{d.more && <>{d.more}<br /></>}{d.at}</span>
            </div>
          ))}
        </div>
        <div className={ends.length === data.length ? 'ticks each' : 'ticks'}>{ends.map((e) => <span key={e}>{e}</span>)}</div>
      </div>
      <details><summary>Πίνακας</summary><div><table><tbody>{data.map((d) => <tr key={d.at}><td>{d.at}{d.more && <span className="soft">, {d.more}</span>}</td><td className="n">{d.n === null ? '–' : short(d.n)}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
/** The next round whole number. */
function nice(n: number) {
  const e = 10 ** Math.floor(Math.log10(n));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * e).find((v) => v >= n && Number.isInteger(v)) || Math.ceil(n);
}
/** How far people get, from one step to the next. */
export function Steps({ data }: { data: [string, number][] }) {
  const most = Math.max(...data.map(([, n]) => n), 1), first = data[0][1];
  return (
    <ol className="steps">
      {data.map(([name, n]) => (
        <li key={name}><span>{name}</span><i style={{ width: `${(n / most) * 100}%` }} /><span><b>{n.toLocaleString('el')}</b>{first > 0 && n !== first && <span className="soft"> {Math.round((n / first) * 100)}%</span>}</span></li>
      ))}
    </ol>
  );
}
