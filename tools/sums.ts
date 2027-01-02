// How far the sums of the panel are (lib/sums.ts), and the switch for them. On the server, in the container of the web: npx tsx tools/sums.ts
// off, watch, on: what the panel shows, see `sums` in lib/settings.ts. compare: both ways side by side, now. again: throws the sums away and counts all of it anew.
import { compare } from '../lib/quick';
import { settle } from '../lib/settings';
import { type Mode, again, mode, state } from '../lib/sums';

const [what] = process.argv.slice(2), at = (t: number | null) => (t === null ? '–' : t === 0 ? 'the beginning' : new Date(t).toLocaleString('sv', { timeZone: 'Europe/Athens' }));
if (what && !['off', 'watch', 'on', 'compare', 'again'].includes(what)) throw new Error('off, watch, on, compare, again, or nothing');
if (what === 'again') await again();
else if (what === 'compare') await compare();
else if (what) await settle({ sums: what as Mode });
const is = await state();
console.log(`switch: ${await mode()}`);
if (!is) console.log('nothing is counted yet');
else {
  console.log(`counted: from ${at(is.from)} to ${at(is.to)}${is.full ? ', which is all there is' : ', and the past goes on'}\nlast looked: ${at(is.looked)}, changes waiting: ${is.marks}\nlast compared: ${at(is.compared)}, the same since: ${at(is.agreed)}`);
  for (const d of is.differs || []) console.log(`  ${d.what}: ${d.old} in the old way, ${d.now} in the new one`);
}
process.exit(0);
