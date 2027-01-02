import { Damage, dentBonnet } from '../cab/damage.js';
import { el } from './bits.js';

const panels = ['Μπροστά', 'Πίσω', 'Αριστερά', 'Δεξιά'];
const service = `<div class="cab-service">
  <div class="service-mode"><b>Ζημιές από συγκρούσεις</b>
    <div class="chips" role="group" aria-label="Ζημιές από συγκρούσεις"><button>Ναι</button><button>Όχι</button></div>
  </div>
  <div class="diagnosis">
    <svg viewBox="0 0 100 200" aria-hidden="true">
      <g fill="#4a4941" stroke="#dedaca" stroke-width="2">
        <path d="M12 27Q12 6 30 5L50 3 70 5Q88 6 88 27V175Q88 191 76 194Q50 200 24 194Q12 191 12 175Z"/>
        <path d="M13 68 3 74v5l10-2m74-9 10 6v5l-10-2"/>
        <path fill="#161613" d="M18 61Q50 49 82 61L72 88Q50 83 28 88ZM28 141Q50 146 72 141L80 162Q50 170 20 162Z"/>
      </g>
      <g class="panels">
        <path d="M16 28Q16 10 30 9L50 7 70 9Q84 10 84 28V56Q50 44 16 56Z"/>
        <path d="M16 167Q50 175 84 167V177Q84 190 70 191Q50 195 30 191Q16 190 16 177Z"/>
        <path d="M16 71L25 91V139L16 159Z"/>
        <path d="M84 71L75 91V139L84 159Z"/>
      </g>
      <path fill="var(--cab)" d="M33 104h34v12H33z"/><path fill="none" stroke="#fff9" stroke-width="3" d="M19 22l13-3m49 3-13-3"/>
    </svg>
    <div>${panels.map(name => `<div class="zone">${name}<b></b><div><i></i></div></div>`).join('')}</div>
  </div>
  <p class="assessment" role="status"></p>
  <button class="repair">Επισκευή ταξί <span>Δωρεάν</span></button>
  <p class="conditions">Οι ζημιές σβήνουν επίσης όταν τις απενεργοποιήσετε ή ξαναφορτώσετε τη σελίδα. Ο εξοπλισμός του ταξί παραμένει.</p>
</div>`;

function report(damage) {
  if (!damage.enabled) return 'Οι συγκρούσεις δεν προκαλούν ζημιές στο ταξί.';
  if (!damage.worst) return 'Το ταξί είναι σε άριστη κατάσταση.';
  const { power, pull, grip, brake } = damage;
  const effects = [];
  for (const [label, value] of [['Ισχύς', power], ['Πρόσφυση', grip], ['Φρένα', brake]]) {
    const loss = Math.round(100 * (1 - value));
    if (loss) effects.push(label + ' −' + loss + '%');
  }
  if (Math.abs(pull) > .002) effects.push('Το τιμόνι τραβά ' + (pull < 0 ? 'αριστερά' : 'δεξιά'));
  return effects.join(' · ') || 'Μικρό βαθούλωμα στο αμάξωμα.';
}

export function workshop(car, bonnet, hud) {
  const damage = car.damage = new Damage();
  dentBonnet(bonnet, damage);
  const indicator = el('div', 'damage-indicator');
  indicator.hidden = true;
  hud.root.append(indicator);
  damage.addEventListener('change', () => {
    indicator.hidden = !damage.worst;
    indicator.textContent = damage.worst ? 'Ζημιά ' + Math.round(100 * damage.worst) + '% · Συνεργείο στο μενού' : '';
  });

  function parts() {
    const root = el('div', '', service);
    const modes = root.querySelectorAll('.chips button'), zones = root.querySelectorAll('.zone');
    const areas = root.querySelectorAll('.panels path'), repair = root.querySelector('.repair');
    const paint = () => {
      modes.forEach((b, i) => b.setAttribute('aria-pressed', damage.enabled === (i === 0)));
      repair.disabled = !damage.worst;
      root.querySelector('.assessment').textContent = report(damage);
      zones.forEach((zone, i) => {
        const n = Math.round(damage.zones[i] * 100);
        areas[i].style.fill = !damage.enabled ? '#88857c' : n >= 50 ? '#de4325' : n ? 'var(--cab)' : '#90daba';
        zone.querySelector('b').textContent = n + '%';
        zone.querySelector('i').style.width = n + '%';
      });
    };
    modes.forEach((b, i) => b.onclick = () => {
      damage.enabled = i === 0;
      if (!damage.enabled) damage.repair();
      paint();
    });
    repair.onclick = () => {
      damage.repair();
      paint();
    };
    paint();
    return [root];
  }
  return { name: 'Συνεργείο', parts };
}
