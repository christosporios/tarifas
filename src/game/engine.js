// The engine as heard inside the cab: a boring diesel, which hums low and evenly however hard it is driven.
const FIRES = 1000 / 30; // rpm is in thousands: so often a second one of the four cylinders fires
const HUM = [0, 1, 0.5, 0.2, 0.07]; // the firing and its first few harmonics. More of them, anything between them, or a distortion, and it is a motorbike
/** The speaker of a phone plays next to nothing below 400 Hz, and there the hum above ends: on 2 Jan 2027 a driver wrote that the car of an iPhone makes no sound, and what was left of it there was 70 dB under the loudest. So a phone gets what follows as well, the 5th to the 24th harmonic, from which the ear makes up the low ones.
    Each begins at another point of its turn: together they would be a row of clicks, and that is the motorbike. */
const SMALL = Array.from({ length: 20 }, (_, i) => ({ n: i + 5, loud: 0.3 / (i + 5) ** 0.5, turn: (i * i * Math.PI) / 20 }));
const EVENED = 0.74; // what a browser makes of HUM by itself, so that its highest point is 1: with the rest in it that would be less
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
    const cos = new Float32Array(25), sin = Float32Array.from({ length: 25 }, (_, n) => (HUM[n] || 0) * (phone ? EVENED : 1));
    if (phone) for (const { n, loud, turn } of SMALL) (cos[n] = loud * Math.sin(turn)), (sin[n] = loud * Math.cos(turn));
    this.o.setPeriodicWave(A.createPeriodicWave(cos, sin, { disableNormalization: phone }));
    this.o.frequency.value = FIRES; // or it comes down from 440 Hz when somebody starts it
    this.loud = A.createGain();
    this.loud.gain.value = 0;
    this.low = filter('lowpass', 700, 0.5);
    this.o.connect(this.low).connect(filter('highpass', 50, 1)).connect(filter('peaking', 200, 0.6, 6)).connect(this.loud).connect(out); // what a laptop or a phone plays begins at about 200 Hz
    this.o.start();
  }
  /** set: how a value gets where it should be, and how slowly. gas: 0 to 1. Of the cab it needs: rpm, in thousands; manual: whether the driver changes gears; dry, stalled: without petrol, or when it has died, it is silent; and of its tune how much of it comes in. */
  update(set, { rpm, manual, dry, stalled, tune: { noise } }, gas) {
    set(this.o.frequency, heard(rpm, manual) * FIRES, manual ? BY_HAND.slowly : SLOWLY);
    set(this.loud.gain, dry || stalled ? 0 : (0.42 + 0.14 * gas + 0.06 * rpm) * 0.07 * noise);
    set(this.low.frequency, (650 + rpm * 60 + gas * 150) * noise);
  }
}
