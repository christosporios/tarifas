// Is the microphone any good? A bar that moves while one speaks, and the other microphones to choose from.
const el = (html) => Object.assign(document.createElement('div'), { className: 'ears', innerHTML: html });
const FLOOR = -52, LOUD = -14; // decibels: where the bar begins and where it is full
const DEAF = 5000; // milliseconds without a voice, before we offer another one
const HEARD = 0.02, LONG = 3; // a voice, not the noise of the room, in so many tenths of a second

export class Ears {
  constructor(talk) {
    this.t = talk;
    this.e = el('<p role="status"></p><div class="bar"><i></i></div><label hidden>Μικρόφωνο <select></select></label>');
    [this.says, this.bar, this.label] = this.e.children;
    this.list = this.label.querySelector('select');
    this.list.onchange = async () => {
      this.list.disabled = true;
      const why = await this.t.change(this.list.value);
      this.list.disabled = false;
      this.reset(why);
      this.devices(); // the one that is open now
    };
  }
  /** into: where to put it, or null to take it away. good: called once somebody has been heard. */
  show(into, good) {
    this.good = good;
    if (!into) return clearTimeout(this.lostT), this.e.remove();
    if (this.e.parentNode === into) return;
    into.append(this.e);
    this.reset();
    this.devices();
  }
  get on() {
    return this.e.isConnected;
  }
  reset(why) {
    this.why = why;
    this.n = 0;
    this.top = 0;
    this.e.classList.remove('ok');
    this.says.textContent = why || 'Πείτε κάτι, να δούμε αν ακούγεστε.';
    this.e.classList.remove('lost');
    clearTimeout(this.lostT);
    this.lostT = setTimeout(() => this.lost(), why ? 0 : DEAF);
    this.hear(0);
  }
  /** Nothing for a while: now it is time for the list. */
  lost() {
    this.e.classList.add('lost');
    if (!this.label.hidden) this.says.textContent = 'Δεν σας ακούμε. Δοκιμάστε άλλο μικρόφωνο.';
  }
  /** level: how loud the last tenth of a second was, from 0 to 1. */
  hear(level) {
    const part = Math.min(1, Math.max(0, (20 * Math.log10(level + 1e-6) - FLOOR) / (LOUD - FLOOR)));
    this.top = Math.max(part, this.top * 0.72); // falls slower than it rises
    this.bar.firstChild.style.scale = `${this.top.toFixed(3)} 1`;
    if (level < HEARD || this.n >= LONG || ++this.n < LONG) return;
    this.e.classList.add('ok');
    clearTimeout(this.lostT);
    this.says.textContent = this.why || 'Ωραία, ακούγεστε.'; // heard, but by another one than they chose
    this.good?.();
  }
  /** Only where there is something to choose. Browsers give the names away once the microphone has been allowed. */
  async devices() {
    const all = (await navigator.mediaDevices?.enumerateDevices?.().catch(() => [])) || [], mics = all.filter((d) => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'communications'), now = this.t.device;
    this.label.hidden = mics.length < 2;
    this.list.replaceChildren(...mics.map((d, i) => Object.assign(document.createElement('option'), { value: d.deviceId, textContent: d.label || `${i + 1}ο`, selected: d.deviceId === now })));
  }
}
