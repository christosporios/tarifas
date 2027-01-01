// An address whose end looks mistyped. Until 30 December 2026, 34 of 1,055 letters with the code of a pass did not arrive, and some of those had gone to gmail.con, gmail.come, gmail.comn or gmai.com. One went to gmailm.com, which is somebody else's.
const MAIL = ['gmail.com', 'icloud.com', 'yahoo.com', 'yahoo.gr', 'hotmail.com', 'hotmail.gr', 'outlook.com', 'outlook.com.gr', 'windowslive.com', 'googlemail.com', 'protonmail.com'];
const REAL = /^(ymail|mail|email|gmx|live|me|mac|msn|aol|proton)\.|^(yahoo|hotmail|outlook|live)\.(?!co$|cm$|om$|gt$|gf$|ge$)[a-z]{2}$|\.(edu|gov|co|com)\.[a-z]{2}$/; // these look like one of them, and are not
/** Whether one slip makes the one out of the other: a letter too many, too few or wrong, or two that have changed places. */
function slip(a, b) {
  if (a.length > b.length) [a, b] = [b, a];
  if (b.length - a.length > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
/** What they probably meant, or null. It is only good for a question: anybody may have a domain of their own. */
export function meant(address) {
  const at = address.lastIndexOf('@'), host = address.slice(at + 1).toLowerCase();
  if (at < 1 || MAIL.includes(host) || REAL.test(host)) return null;
  const [name] = host.split('.'), right = MAIL.find((m) => slip(host, m)) || (/^(gmail|icloud)$/.test(name) && `${name}.com`); // these two have no other end
  return right ? `${address.slice(0, at)}@${right}` : null;
}
