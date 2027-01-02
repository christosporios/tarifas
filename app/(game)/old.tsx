/** Runs before anything of ours, and in browsers that cannot read our code: so it is written as in 2009, and says why there is no button.
    Below Safari 16.4 (iPhone and iPad, in every browser there) and Chrome 94 the whole file of the game is refused for one letter in it, and nothing on the page says so: on 30 Dec 2026 somebody with an iPad saw the name, two links and nothing else.
    late: seconds after which it says something in any other browser, too. The menu takes the place of all this as soon as it is there. */
const LATE = 40, LOOKS = `(function () {
  var p = document.getElementById('old'), me = navigator.userAgent, old = false;
  function say(text) { if (p) { p.innerHTML = text; p.hidden = false; } }
  try { new RegExp('(?<=a)b'); new Function('class A { static { } }'); old = typeof OffscreenCanvas !== 'function'; } catch (e) { old = true; }
  var pad = /iPad/.test(me) || (/Macintosh/.test(me) && navigator.maxTouchPoints > 1), apple = pad || /iPhone|iPod/.test(me);
  if (old) say(apple ? '<b>Το παιχνίδι χρειάζεται ' + (pad ? 'iPadOS' : 'iOS') + ' 16.4 ή νεότερο.</b> Ενημερώστε τη συσκευή: Ρυθμίσεις, Γενικά, Ενημέρωση λογισμικού. Άλλος browser στην ίδια συσκευή δεν βοηθάει.' : '<b>Ο browser σας είναι παλιός για το παιχνίδι.</b> Ενημερώστε τον, ή ανοίξτε το tarifas.cab σε καινούριο Chrome.');
  else setTimeout(function () { say('<b>Το παιχνίδι αργεί να ανοίξει.</b> Αν δεν αλλάξει κάτι, φορτώστε ξανά τη σελίδα ή δοκιμάστε άλλον browser.'); }, ${LATE * 1000});
})()`;

export function Old() {
  return (
    <>
      <p id="old" role="status" hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
      <script dangerouslySetInnerHTML={{ __html: LOOKS }} />
    </>
  );
}
