// The first ride of somebody new. One line at a time on the blue sign, the next thing to do and nothing else: how to drive off, whom to look for, where to stop.
// After that the passenger says where to go, and there is nothing left to explain.
import { arrows, keyFor } from '../ui/keys.js';

const MOVED = 6; // metres. One new player in four needed more than 20 seconds to drive off

export class First {
  constructor(game) {
    this.g = game;
  }
  /** Until the first passenger has paid. */
  get on() {
    return !this.g.fares.done;
  }
  /** Still at the kerb. */
  get still() {
    return this.on && this.g.car.travel < MOVED;
  }
  /** What the sign says while the cab is empty. at: '' as long as nobody is in sight, 'here' where they come over to a cab that stops, otherwise their side of the road. */
  line(at) {
    const { touch, pad } = this.g, { rt, lt } = pad?.on ? pad.names : {};
    if (this.still) return rt ? `Γκάζι με το ${rt}, τιμόνι με τον αριστερό μοχλό` : touch ? 'Γκάζι δεξιά, τιμόνι αριστερά' : `Γκάζι με το ${keyFor('W')}, τιμόνι με ${keyFor('A')} και ${keyFor('D')}${arrows() ? ', ή με τα βελάκια' : ''}`;
    if (at === 'here') return `Σταματήστε εδώ${lt ? `, με το ${lt}` : touch ? '' : `, με το ${keyFor('S')}`}. Θα έρθει ο πελάτης`;
    return at ? `Κάποιος κάνει νόημα ${at}. Σταματήστε κοντά του` : 'Ψάξτε κάποιον που σηκώνει το χέρι';
  }
  /** And what it says after the first fare, until the second passenger is there (`second` in fares.js). at: as above. where: to the nearest one, if nobody is in sight. */
  next(at, where) {
    return at ? `Ο επόμενος πελάτης κάνει νόημα ${at}. Σταματήστε κοντά του` : where ? `Επόμενος πελάτης: ${where}` : 'Ψάξτε τον επόμενο πελάτη. Σηκώνει το χέρι';
  }
}
