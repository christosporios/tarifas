// Which keys are down now. Whoever holds A and lets it go where the page does not hear of it would drive on to the left by themselves, until they press it again: on 30 Dec 2026 a player saw that for two or three seconds at a time.
/** on: whoever hears of the keys, the window. page: hears of it when it is put away. */
export class Held extends Set {
  constructor(on = window, page = document) {
    super();
    // A text field keeps its keys to itself (ui/mates.js, ui/menu.js), also when the one that is let go there was pressed in the street: so we hear of it before the field does
    on.addEventListener('keyup', (e) => (e.key === 'Meta' ? this.clear() : this.delete(e.code)), true); // a Mac says nothing of what is let go while Cmd is down
    on.addEventListener('blur', (e) => e.target === on && this.clear()); // the window itself: that a button or a field in it is no longer the one in use lets go of nothing
    // While the menu of the right button is open it has the keys, and in Chrome the page does not even lose the focus
    on.addEventListener('contextmenu', () => this.clear(), true);
    page.addEventListener('visibilitychange', () => page.hidden && this.clear());
  }
  /** A key that goes on saying that it is down is down, also if we have let go of it above. */
  hear(e) {
    this.add(e.code);
  }
}
