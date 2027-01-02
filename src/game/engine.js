// The engine as heard inside the cab: a boring diesel, which hums low and evenly however hard it is driven.
const FIRES = 1000 / 30; // rpm is in thousands: so often a second one of the four cylinders fires
const HUM = [0, 1, 0.5, 0.2, 0.07]; // the firing and its first few harmonics. More of them, anything between them, or a distortion, and it is a motorbike
/** The speaker of a phone plays next to nothing below 400 Hz, and there the hum above ends: on 2 Jan 2027 a driver wrote that the car of an iPhone makes no sound. So a phone can get the knock of a diesel on top: a rustle that swells with every firing.
    It has no pitch of its own, and it mustn't get one: the 5th to the 24th harmonic, which phones had for an hour and a half that day, sounded "like a UFO" to a driver. */
const KNOCK = { at: 750, wide: 0.6, loud: 3, sharp: 5 };
const USUAL = 1.56; // thousand turns
const SLOWLY = 0.3; // seconds: a heavy engine takes its time
const BY_HAND = { climbs: 0.6, slowly: 0.12 }; // whoever changes gears hears by the engine when it is time to

/** How fast it sounds: above the usual the pitch climbs far less than the engine does, or it whines like a turbo. */
export const heard = (rpm, manual) => (rpm < USUAL ? rpm : USUAL * (rpm / USUAL) ** (manual ? BY_HAND.climbs : 0.35));

export class Engine {
  /** phone: it is to be heard from a speaker that small. */
  constructor(A, out, phone = false) {
    const filter = (type, f, q, gain = 0) => { const b = A.createBiquadFilter(); (b.type = type), (b.frequency.value = f), (b.Q.value = q), (b.gain.value = gain); return b; };
    this.o = A.createOscillator();
    this.o.setPeriodicWave(A.createPeriodicWave(new Float32Array(HUM.length), Float32Array.from(HUM)));
    this.o.frequency.value = FIRES; // or it comes down from 440 Hz when somebody starts it
    this.loud = A.createGain();
    this.loud.gain.value = 0;
    this.low = filter('lowpass', 700, 0.5);
    this.o.connect(this.low).connect(filter('highpass', 50, 1)).connect(filter('peaking', 200, 0.6, 6)).connect(this.loud).connect(out); // what a laptop or a phone plays begins at about 200 Hz
    this.o.start();
    if (phone) this.knocks(A, filter('bandpass', KNOCK.at, KNOCK.wide));
  }
  /** The knock: a second of noise over and over, let through for a moment at every firing. */
  knocks(A, band) {
    const noise = A.createBufferSource(), d = (noise.buffer = A.createBuffer(1, A.sampleRate, A.sampleRate)).getChannelData(0), each = A.createGain(), beat = A.createOscillator();
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noise.loop = true;
    // e ** (sharp * (cos - 1)) as its harmonics, which is never below nothing
    const turns = 64, of = (n) => { let sum = 0; for (let i = 0; i < turns; i++) sum += Math.exp(KNOCK.sharp * (Math.cos((i / turns) * 2 * Math.PI) - 1)) * Math.cos((n * i * 2 * Math.PI) / turns); return (sum / turns) * (n ? 2 : 1) * KNOCK.loud; };
    beat.setPeriodicWave(A.createPeriodicWave(Float32Array.from({ length: 12 }, (_, n) => (n ? of(n) : 0)), new Float32Array(12), { disableNormalization: true }));
    each.gain.value = of(0);
    beat.connect(each.gain);
    this.beat = beat.frequency;
    this.beat.value = FIRES;
    noise.connect(band).connect(each).connect(this.loud);
    noise.start(), beat.start();
  }
  /** set: how a value gets where it should be, and how slowly. gas: 0 to 1. Of the cab it needs: rpm, in thousands; manual: whether the driver changes gears; dry, stalled: without petrol, or when it has died, it is silent; and of its tune how much of it comes in. */
  update(set, { rpm, manual, dry, stalled, tune: { noise } }, gas) {
    for (const f of [this.o.frequency, this.beat]) if (f) set(f, heard(rpm, manual) * FIRES, manual ? BY_HAND.slowly : SLOWLY);
    set(this.loud.gain, dry || stalled ? 0 : (0.42 + 0.14 * gas + 0.06 * rpm) * 0.07 * noise);
    set(this.low.frequency, (650 + rpm * 60 + gas * 150) * noise);
  }
}
