/** Tells a phone's picture when the battery is under a fifth and not being charged, and when that is over. Only Chrome and its relatives on Android say so. iPhones and Firefox do not,
    but an iPhone that saves power shows its pages no more than 30 pictures a second by itself. What we hear stays on the phone: it is not in the notes. */
export async function battery(low, from = globalThis.navigator) {
  try {
    const b = await from.getBattery?.();
    if (!b) return;
    let was = false;
    const look = () => {
      const is = !b.charging && b.level < 0.2;
      if (is !== was) low((was = is));
    };
    for (const e of ['levelchange', 'chargingchange']) b.addEventListener(e, look);
    look();
  } catch {} // the browser would rather not say
}
