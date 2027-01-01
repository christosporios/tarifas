// The game's own apps, in the order in which they came out, and which of two of their versions is the older one. For the page, the server and tools/version.mjs.
export const APPS = ['mac', 'windows', 'linux', 'android', 'ios'];
export const NAMES = { mac: 'Mac', windows: 'Windows', linux: 'Linux', android: 'Android', ios: 'iPhone' };
export const VERSION = /^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})$/;
export const NEWS = 200; // letters

/** Number by number: 1.9.0 is older than 1.10.0. What is no version is neither older nor newer than anything, so nobody is sent for a download because of it. */
export function older(a, b) {
  const [x, y] = [a, b].map((v) => VERSION.exec(v)?.slice(1).map(Number));
  if (!x || !y) return false;
  const k = x.findIndex((n, i) => n !== y[i]);
  return k >= 0 && x[k] < y[k];
}
/** An address to download from. Only https: it is opened outside of the game, by whoever trusts us. */
export function secure(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && !u.username && !u.password && !/\s/.test(url);
  } catch {
    return false;
  }
}
