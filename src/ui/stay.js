// Before the page closes at the wheel, the browser asks whether they want that. On the night of 31 Dec 2026 drivers told others on the wireless to press Ctrl+W or Alt+F4 for money or a GPS.
// The words are the browser's own. No page may choose them, or do anything about the keys themselves.
import { MINE } from '../going.js';

/** drives(): whether somebody has a cab in the street now. asked(): the question is about to come up. stayed(): they have said no to it, and drive on. */
export function stay({ drives, asked, stayed }, on = window) {
  let mine = false;
  on.addEventListener(MINE, () => (mine = true)); // the page goes away by itself, or by a button of ours: nobody has to be asked
  on.addEventListener('pageshow', () => (mine = false)); // and the browser's way back has brought it again
  on.addEventListener('beforeunload', (e) => {
    if (mine || !drives()) return;
    e.preventDefault();
    e.returnValue = true; // for browsers from before 2023
    asked();
    setTimeout(stayed); // a page that closes never gets that far
  });
}
