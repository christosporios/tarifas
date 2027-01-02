// The charts of /admin, drawn with boxes and a few lines: each as wide as its place, and no script needed. A mark says what it is to a mouse over it, to the tab key and to a screen reader.
import type { CSSProperties, ReactNode } from 'react';

const plain = (v: number) => v.toLocaleString('el', { maximumFractionDigits: 1 });
/** The next round whole number. */
function nice(n: number) {
  const e = 10 ** Math.floor(Math.log10(n));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((k) => k * e).find((v) => v >= n && Number.isInteger(v)) || Math.ceil(n);
}
/** From the lowest of them, or nothing, to the highest: the lines, and where a number lies between the foot and the top. */
function scale(all: number[], lines = 3) {
  const step = nice(Math.max(...all, ...all.map((n) => -n), 1) / lines), top = Math.ceil(Math.max(...all, 1e-9) / step) * step, low = Math.floor(Math.min(...all, 0) / step) * step, tall = top - low;
  return { top, tall, ticks: Array.from({ length: Math.round(tall / step) + 1 }, (_, i) => low + i * step), up: (v: number) => `${((v - low) / tall) * 100}%`, part: (v: number) => `${(Math.abs(v) / tall) * 100}%` };
}
type Scale = ReturnType<typeof scale>;
/** The paper: the scale at the left, a line for each number on it, and under it what stands along the foot. each: one for every column. */
function Plot({ s, say = plain, tall, kind, ends, each, label, children }: { s: Scale; say?: (v: number) => string; tall: number; kind?: string; ends?: ReactNode[]; each?: boolean; label?: string; children: ReactNode }) {
  return (
    <div className={kind ? `chart ${kind}` : 'chart'} style={{ '--tall': `${tall}px` } as CSSProperties} role={label ? 'img' : undefined} aria-label={label}>
      <div className="plot">{s.ticks.map((v) => <i key={v} className={v ? 'rule' : 'rule zero'} style={{ bottom: s.up(v) }}><span>{say(v)}</span></i>)}{children}</div>
      {ends && <div className={each ? (ends.length > 8 ? 'ends each many' : 'ends each') : 'ends'}>{ends.map((e, i) => <span key={i}>{e}</span>)}</div>}
    </div>
  );
}
/** What the colours of a chart mean. A line, a dashed line, a band or a mark instead of a box: by its look. */
export const Key = ({ of }: { of: [name: string, color: string, look?: 'line' | 'dash' | 'band' | 'when'][] }) => <ul className="kinds">{of.map(([name, color, look]) => <li key={name}><i className={look} style={{ [look === 'line' || look === 'dash' ? 'borderColor' : 'background']: color }} />{name}</li>)}</ul>;

/** n: one number, or several that stand on each other, or beside each other with `side`. Null where nobody has counted yet. more: what else there is to say about it, under the number in the tooltip. */
export type Bar = { at: string; n: number | null | (number | null)[]; more?: string };
/** Columns over time. What is below zero hangs from the line. unit: one and many, or how to say a number. colors: of each of the numbers of a column. tops: the columns whose number stands on them. top: how to say a number that stands on a column, where it has to be shorter. limit: a dashed line across at that height. still: a small one that only shows, and says in `still` what. marks: the columns in which something else happened, as lines from top to foot. line: another number of each column, on the same scale, as a line over them. */
export function Columns({ data, unit, ends, colors = ['var(--data)', 'var(--queue)'], side, tops = [], tall = 190, wide = 22, lines, limit, kind, still, top, marks, line }: { data: Bar[]; unit: [string, string] | ((n: number) => string); ends: ReactNode[]; colors?: string[]; side?: boolean; tops?: number[]; tall?: number; wide?: number; lines?: number; limit?: number; kind?: string; still?: string; top?: (n: number) => string; marks?: Set<number>; line?: { n: number[]; color: string } }) {
  const parts = (d: Bar) => [d.n].flat().map((v) => v || 0), sum = (d: Bar) => parts(d).reduce((a, b) => a + b, 0), s = scale([...(side ? data.flatMap(parts) : data.map(sum)), ...(line?.n || []), limit || 0], lines);
  const short = typeof unit === 'function' ? unit : plain, say = (d: Bar) => ([d.n].flat().every((v) => v === null) ? 'Δεν μετρούσαμε ακόμα' : typeof unit === 'function' ? unit(side ? parts(d)[0] : sum(d)) : `${plain(sum(d))} ${sum(d) === 1 ? unit[0] : unit[1]}`);
  return (
    <Plot s={s} say={short} tall={tall} kind={still ? `${kind || ''} still`.trim() : kind} label={still} ends={ends} each={ends.length === data.length}>
      {!!limit && <u className="limit" style={{ bottom: s.up(limit) }} />}
      {data.map((d, i) => (
        <div key={i} className={'col' + (side ? ' twin' : '') + ((i + 0.5) / data.length < 1 / 3 ? ' early' : (i + 0.5) / data.length > 2 / 3 ? ' late' : '')} style={{ '--wide': `${wide}px` } as CSSProperties} {...(!still && { tabIndex: 0, 'aria-label': `${d.at}: ${say(d)}${d.more ? `, ${d.more}` : ''}` })}>
          {marks?.has(i) && <u className="when" />}
          {(side ? parts(d).map((v) => [v]) : [parts(d)]).map((pile, k) => {
            const all = pile.reduce((a, b) => a + b, 0);
            return (
              <span key={k} className="slot">
                {!!all && <span className={all < 0 ? 'pile minus' : 'pile'} style={{ height: `max(2px, ${s.part(all)})`, ...(all < 0 ? { top: `${(s.top / s.tall) * 100}%` } : { bottom: s.up(0) }) }}>{pile.map((v, j) => !!v && <i key={j} style={{ flex: Math.abs(v), background: colors[side ? k : j] }} />)}</span>}
                {tops.includes(i) && <b style={{ bottom: `calc(${s.up(Math.max(all, 0))} + 4px)` }}>{(top || short)(all)}</b>}
              </span>
            );
          })}
          {!still && <span className="tip"><b>{say(d)}</b>{d.more && <>{d.more}<br /></>}{d.at}</span>}
        </div>
      ))}
      {line && <Lines wide={data.length} s={s}>{['edge', 'over'].map((k) => <path key={k} className={k} style={k === 'over' ? { stroke: line.color } : undefined} d={path(line.n.map((v, i) => [i + 0.5, v]))} />)}</Lines>}
    </Plot>
  );
}

const path = (points: [x: number, y: number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');
/** Lines over a plot, in its own numbers: 0 to `wide` across and 0 to the top of the scale upwards. They stay as thick as they are however wide the chart is. */
const Lines = ({ wide, s, children }: { wide: number; s: Scale; children: ReactNode }) => <svg className="lines" viewBox={`0 0 ${wide} ${s.top}`} preserveAspectRatio="none" aria-hidden="true"><g transform={`translate(0 ${s.top}) scale(1 -1)`}>{children}</g></svg>;

/** The day so far as a line that climbs, over yesterday's whole day. came: how many drove for the first time that day in each hour, today and yesterday. at: the hour it is. now, then: how many that makes today, and yesterday until the same time. */
export function Sofar({ at, came, now, then, hour }: { at: number; came: [now: number[], then: number[]]; now: number; then: number; hour: string }) {
  const run = (hours: number[]) => hours.reduce((all, n) => [...all, all.at(-1)! + n], [0]), [is, was] = came.map(run), s = scale([...was, now]), x = `${(at / 24) * 100}%`;
  const mine: [number, number][] = [...is.slice(0, Math.floor(at) + 1).map((n, h): [number, number] => [h, n]), [at, now]];
  return (
    <Plot s={s} tall={214} kind="sofar" ends={[0, 6, 12, 18, 24].map((h) => `${String(h).padStart(2, '0')}:00`)}>
      <Lines wide={24} s={s}>
        <path className="was" d={path(was.map((n, h) => [h, n]))} />
        <path className="under" d={`${path(mine)}L${at},0L0,0z`} />
        <path className="is" d={path(mine)} />
      </Lines>
      <i className="drop" style={{ left: x, height: s.up(now) }} />
      <i className="spot was" style={{ left: x, bottom: s.up(then) }} /><i className="spot" style={{ left: x, bottom: s.up(now) }} />
      <b className="say" style={{ right: `calc(${100 - (at / 24) * 100}% + 9px)`, bottom: `calc(${s.up(now)} + 6px)` }}>{plain(now)}</b>
      <span className={at > 17 ? 'say left' : 'say'} style={at > 17 ? { right: `calc(${100 - (at / 24) * 100}% + 9px)`, bottom: `calc(${s.up(then)} - 20px)` } : { left: `calc(${x} + 9px)`, bottom: `calc(${s.up(then)} - 20px)` }}>χθες ως τις {hour}: {plain(then)}</span>
    </Plot>
  );
}

/** What came in, what is taken off it one step after the other, and what is left: each step begins where the one before ended. steps: the first is what came in, the rest what was taken, as it is. */
export function Flow({ steps, say }: { steps: [name: string, n: number][]; say: (v: number) => string }) {
  const [[, paid], ...costs] = steps, ends = costs.reduce((all, [, n]) => [...all, all.at(-1)! - n], [paid]), left = ends.at(-1)!, s = scale([paid, ...ends]);
  const bars: { name: string; from: number; to: number; look: string; n: number }[] = [{ name: steps[0][0], from: 0, to: paid, look: 'in', n: paid }, ...costs.map(([name, n], i) => ({ name, from: ends[i + 1], to: ends[i], look: 'cost', n: -n })), { name: left < 0 ? 'Ζημιά' : 'Κέρδος', from: Math.min(left, 0), to: Math.max(left, 0), look: left < 0 ? 'loss' : 'left', n: left }];
  return (
    <Plot s={s} say={say} tall={280} kind="flow" each ends={bars.map((b) => (b.look === 'cost' ? b.name : <b key={b.name}>{b.name}</b>))}>
      {bars.map((b, i) => (
        <div key={b.name} className="col" tabIndex={0} aria-label={`${b.name}: ${say(b.n)}`}>
          <i className={b.look} style={{ bottom: s.up(b.from), height: `max(2px, ${s.part(b.to - b.from)})` }} />
          <b style={{ bottom: `calc(${s.up(b.to)} + 5px)` }}>{plain(Math.round(b.n * 100) / 100)}</b>
          {i < bars.length - 1 && <u style={{ bottom: s.up(i ? b.from : b.to) }} />}
        </div>
      ))}
    </Plot>
  );
}

/** What comes in at the left, runs through one place and goes out at the right, each stream as wide as its sum. Both sides come to the same. What is small gets as much room as its name needs, with a thin stream. */
export type Stream = { name: string; n: number; color: string };
const DEEP = 440, LEAST = 28, APART = 5, MIDDLE = 40; // pixels: all of it, the least for a name, between two of them. Where the one place is, in percent of the way
export function Streams({ from, to, name, say }: { from: Stream[]; to: Stream[]; name: string; say: (v: number) => string }) {
  const sum = (list: Stream[]) => list.reduce((n, s) => n + s.n, 0), all = sum(from), percent = (n: number) => { const p = (n / all) * 100; return `${plain(p < 1 ? Math.round(p * 10) / 10 : Math.round(p))}%`; };
  const room = (list: Stream[], small: Stream[] = []): number => { // how many pixels one of them is wide
    const wide = (DEEP - APART * (list.length - 1) - LEAST * small.length) / sum(list.filter((s) => !small.includes(s))), more = list.filter((s) => s.n * wide < LEAST);
    return more.length > small.length ? room(list, more) : wide;
  };
  const k = Math.min(room(from), room(to)), tall = (s: Stream) => Math.max(s.n * k, LEAST), top = (DEEP - all * k) / 2;
  const lay = (list: Stream[]) => { let y = (DEEP - list.reduce((n, s) => n + tall(s), 0) - APART * (list.length - 1)) / 2, m = top; return list.map((s) => { const at = { ...s, y: y + (tall(s) - s.n * k) / 2, m, wide: s.n * k }; (y += tall(s) + APART), (m += s.n * k); return at; }); };
  const run = (x0: number, a: number, x1: number, b: number, wide: number) => { const w = Math.max(wide, 1.2), c = (x0 + x1) / 2; return `M${x0},${a}C${c},${a} ${c},${b} ${x1},${b}V${b + w}C${c},${b + w} ${c},${a + w} ${x0},${a + w}z`; };
  const Names = ({ of }: { of: Stream[] }) => <ul>{of.map((s) => <li key={s.name} style={{ height: tall(s) }}><span>{s.name}</span> <b>{say(s.n)}</b> <small>{percent(s.n)}</small></li>)}</ul>;
  const left = lay(from), right = lay(to);
  return (
    <div className="streams" style={{ '--deep': `${DEEP}px` } as CSSProperties}>
      <Names of={from} />
      <div>
        <svg viewBox={`0 0 100 ${DEEP}`} preserveAspectRatio="none" aria-hidden="true">
          {left.map((s) => <path key={s.name} d={run(0, s.y, MIDDLE, s.m, s.wide)} style={{ fill: s.color }}><title>{`${s.name}: ${say(s.n)}`}</title></path>)}
          {right.map((s) => <path key={s.name} d={run(MIDDLE, s.m, 100, s.y, s.wide)} style={{ fill: s.color }}><title>{`${s.name}: ${say(s.n)}`}</title></path>)}
        </svg>
        {left.map((s) => <i key={s.name} style={{ left: 0, top: s.y, height: Math.max(s.wide, 2), background: s.color }} />)}
        {right.map((s) => <i key={s.name} style={{ right: 0, top: s.y, height: Math.max(s.wide, 2), background: s.color }} />)}
        <i className="mid" style={{ left: `${MIDDLE}%`, top, height: all * k }} />
        <p style={{ left: `${MIDDLE}%`, bottom: DEEP - top + 7 }}>{name}<b>{say(all)}</b></p>
      </div>
      <Names of={to} />
    </div>
  );
}

/** Every payment as a mark at its time of day, one row for each day, over the hours in which somebody waited in a queue. A mark that would lie on the one before it moves up or down. */
export type Mark = { t: number; kind: string; say: string };
const NEAR = 0.45, LANES = [0, -10, 10]; // hours between two marks of a lane, and how far from the middle each lane is
export function Strip({ rows }: { rows: { name: string; today?: boolean; bands: [from: number, to: number][]; marks: Mark[] }[] }) {
  return (
    <div className="chart strip">
      {rows.map((r) => {
        const last = LANES.map(() => -24);
        return (
          <div key={r.name} className="row">
            <span className={r.today ? 'today' : undefined}>{r.name}</span>
            <div>
              {r.bands.map(([from, to]) => <i key={from} className="band" style={{ left: `${(from / 24) * 100}%`, width: `${((to - from) / 24) * 100}%` }} />)}
              {[...r.marks].sort((a, b) => a.t - b.t).map((m, i) => {
                const free = last.findIndex((t) => m.t - t >= NEAR), lane = free < 0 ? last.indexOf(Math.min(...last)) : free;
                last[lane] = m.t;
                return <i key={i} className={`mark ${m.kind}`} title={m.say} style={{ left: `${(m.t / 24) * 100}%`, marginTop: LANES[lane] }} />;
              })}
            </div>
          </div>
        );
      })}
      <div className="row ends"><span /><div>{[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, '0')}:00</span>)}</div></div>
    </div>
  );
}

/** What is left of something that runs out, and where that leads: the line so far, from here on dashed as far as it will go, and the day that new ones come. points: when (in days, from any day) and how many were left, now last. to: where the dashed line ends; at nothing before `until`, and the time between is marked. */
export function Rest({ points, to, until, say, notes }: { points: [at: number, left: number][]; to: [at: number, left: number] | null; until: number; say: (v: number) => string; notes: { now: string; dry?: [string, string]; fresh: string; days: [at: number, name: string][] } }) {
  const from = points[0][0], [at, left] = points.at(-1)!, wide = until - from, s = scale(points.map(([, n]) => n)), x = (t: number) => `${((t - from) / wide) * 100}%`, gone = to && to[1] <= 0 && to[0] < until ? to[0] : null;
  return (
    <Plot s={s} say={say} tall={210} kind="rest">
      {gone !== null && <i className="dry" style={{ left: x(gone), right: 0 }}>{notes.dry && <span><b>{notes.dry[0]}</b>{notes.dry[1]}</span>}</i>}
      <Lines wide={wide} s={s}>
        <path className="is" d={path(points.map(([t, n]) => [t - from, n]))} />
        {to && <path className="will" d={path([[at - from, left], [to[0] - from, Math.max(0, to[1])]])} />}
      </Lines>
      <i className="fresh" style={{ left: x(until) }}><span>{notes.fresh}</span></i>
      <i className="spot" style={{ left: x(at), bottom: s.up(left) }} />
      <b className="say" style={{ left: `calc(${x(at)} + 10px)`, bottom: `calc(${s.up(left)} + 4px)` }}>{notes.now}</b>
      <div className="days">{notes.days.map(([t, name]) => <span key={t} style={{ left: x(t) }}>{name}</span>)}</div>
    </Plot>
  );
}

/** Something that goes up and down between two numbers and never comes near nothing, such as a price: the scale begins at the lowest that it can be. ticks: the numbers at the left, the lowest first. usual: a dashed line across. label: all of it in a sentence, for a screen reader. */
export function Swing({ points, ticks, usual, say, ends, label }: { points: { at: string; n: number }[]; ticks: number[]; usual: number; say: (v: number) => string; ends: ReactNode[]; label: string }) {
  const low = ticks[0], top = ticks.at(-1)!, tall = top - low, s: Scale = { top, tall, ticks, up: (v) => `${((v - low) / tall) * 100}%`, part: (v) => `${(v / tall) * 100}%` }, last = points.at(-1)!, count = points.length;
  return (
    <Plot s={s} say={say} tall={130} kind="swing" ends={ends} label={label}>
      <u className="limit" style={{ bottom: s.up(usual) }} />
      <svg className="lines" viewBox={`0 0 ${count} ${tall}`} preserveAspectRatio="none" aria-hidden="true"><path className="is" d={path(points.map((p, i) => [i + 0.5, top - p.n]))} /></svg>
      {points.map((p, i) => <div key={i} className={`col${i < count / 3 ? ' early' : i > (count * 2) / 3 ? ' late' : ''}`}><i style={{ bottom: s.up(p.n) }} /><span className="tip"><b>{say(p.n)}</b>{p.at}</span></div>)}
      <i className="spot" style={{ left: `${((count - 0.5) / count) * 100}%`, bottom: s.up(last.n) }} />
    </Plot>
  );
}

/** How far people get, from one step to the next, each as wide as those who got there, and between two of them how many did not go on. worst: where the most are lost. */
export function Steps({ data }: { data: [name: string, n: number][] }) {
  const first = data[0][1], lost = data.map(([, n], i) => (i && data[i - 1][1] ? 1 - n / data[i - 1][1] : 0)), worst = lost.indexOf(Math.max(...lost));
  return (
    <ol className="steps">
      {data.map(([name, n], i) => (
        <li key={name}>
          {i > 0 && data[i - 1][1] > 0 && <small className={i === worst ? 'worst' : undefined}>{i === worst && 'Εδώ χάνονται οι πιο πολλοί: '}{Math.round(lost[i] * 100)}% δεν συνεχίζουν</small>}
          <span>{name}</span><i style={{ width: `${first ? (n / first) * 100 : 0}%` }} /><span><b>{n.toLocaleString('el')}</b>{first > 0 && i > 0 && <span className="soft"> {Math.round((n / first) * 100)}%</span>}</span>
        </li>
      ))}
    </ol>
  );
}
/** Parts of a whole, a thin bar each. */
export function Parts({ of, data }: { of: number; data: [name: string, n: number][] }) {
  return <ol className="steps of">{data.map(([name, n]) => <li key={name}><span>{name}</span><i style={{ '--part': `${of ? (n / of) * 100 : 0}%` } as CSSProperties} /><span><b>{n.toLocaleString('el')}</b><span className="soft"> {of ? plain((n / of) * 100) : 0}%</span></span></li>)}</ol>;
}
/** The darker, the more: from almost paper to the blue of the data, with white letters from where black ones could not be read. */
export const shade = (part: number): CSSProperties => {
  const k = Math.max(0, Math.min(1, part)), mix = (from: number, to: number) => Math.round(from + (to - from) * k);
  return { background: `rgb(${mix(238, 31)} ${mix(243, 87)} ${mix(252, 195)})`, color: k > 0.55 ? '#fff' : undefined };
};
/** How full something is. warn: it is running short. */
export const Gauge = ({ part, warn }: { part: number; warn?: boolean }) => <div className={warn ? 'gauge warn' : 'gauge'} role="img" aria-label={`${Math.round(part * 100)}%`}><i style={{ width: `${Math.max(0, Math.min(1, part)) * 100}%` }} /></div>;
/** More or less than before, in percent. Nothing where there is nothing to compare with. */
export function Change({ now, was }: { now: number; was: number }) {
  if (!was || !Number.isFinite(now / was)) return null;
  const by = Math.round((now / was - 1) * 100);
  return <i className={by > 0 ? 'up' : by < 0 ? 'down' : 'same'}>{by > 0 ? '▲' : by < 0 ? '▼' : '='} {Math.abs(by)}%</i>;
}
