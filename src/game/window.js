import { turn } from '../side.js';

// Shut, the street sounds as it always did in this cab. Even a small gap lets in
// high frequencies, while wind builds as more of the pane goes down.
export function transmission(open) {
  const gap = Math.sqrt(open);
  return {
    cutoff: 5200 * 2.7 ** gap,
    level: 1 + .6 * gap,
    pan: -.32 * gap,
    engine: .38 * gap,
    town: 190 + 1050 * gap,
    wind: 300 + 1800 * open,
  };
}

export class DriverWindow {
  constructor(ctx, out, engine) {
    this.input = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 5200 });
    this.level = this.input.connect(new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' }));
    // two channels: the panner would take three decibels from one
    this.pan = this.level.connect(new StereoPannerNode(ctx));
    this.pan.connect(out);
    // Keep the low structural engine sound inside. Only the brighter
    // harmonics come through the opening from the driver's side.
    this.engine = engine.connect(new BiquadFilterNode(ctx, { type: 'highpass', frequency: 320 }))
      .connect(new GainNode(ctx, { gain: 0 }));
    this.engine.connect(this.input);
  }

  update(open, town, wind, t) {
    if (open === this.open) return;
    this.open = open;
    const p = transmission(open);
    const set = (param, value) => param.setTargetAtTime(value, t, .045);
    set(this.input.frequency, Math.min(this.input.context.sampleRate * .48, p.cutoff));
    set(this.level.gain, p.level);
    set(this.pan.pan, turn() * p.pan);
    set(this.engine.gain, p.engine);
    set(town.filter.frequency, p.town);
    set(wind.filter.frequency, p.wind);
  }
}
