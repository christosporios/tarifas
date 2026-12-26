// The engine as heard inside the cab: a boring diesel, which hums low and evenly however hard it is driven.
const FIRES = 1000 / 30; // rpm is in thousands: so often a second one of the four cylinders fires
const HUM = [0, 1, 0.5, 0.2, 0.07]; // the firing and its first few harmonics. More of them, anything between them, or a distortion, and it is a motorbike
const USUAL = 1.56; // thousand turns
const SLOWLY = 0.3; // seconds: a heavy engine takes its time

/** How fast it sounds: above the usual the pitch climbs far less than the engine does, or it whines like a turbo. */
export const heard = (rpm) => (rpm < USUAL ? rpm : USUAL * (rpm / USUAL) ** 0.35);

export class Engine {
  constructor(A, out) {
    const filter = (type, f, q, gain = 0) => { const b = A.createBiquadFilter(); (b.type = type), (b.frequency.value = f), (b.Q.value = q), (b.gain.value = gain); return b; };
    this.o = A.createOscillator();
    this.o.setPeriodicWave(A.createPeriodicWave(new Float32Array(HUM.length), Float32Array.from(HUM)));
    this.loud = A.createGain();
    this.loud.gain.value = 0;
    this.low = filter('lowpass', 700, 0.5);
    this.o.connect(this.low).connect(filter('highpass', 50, 1)).connect(filter('peaking', 200, 0.6, 6)).connect(this.loud).connect(out); // what a laptop or a phone plays begins at about 200 Hz
    this.o.start();
  }
  /** set: how a value gets where it should be, and how slowly. rpm: in thousands. gas: 0 to 1. noise: how much of it comes into this cab. */
  update(set, rpm, gas, noise) {
    set(this.o.frequency, heard(rpm) * FIRES, SLOWLY);
    set(this.loud.gain, (0.42 + 0.14 * gas + 0.06 * rpm) * 0.07 * noise);
    set(this.low.frequency, (650 + rpm * 60 + gas * 150) * noise);
  }
}
