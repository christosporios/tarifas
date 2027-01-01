// The names on the map that are not for a board over a shop. OpenStreetMap calls most pharmacies of Volos by the first name and the surname of whoever has them, and so some practices and shops: in the game those are pharmacies and nothing
// else, and the rest go. So do the places that it has a name for but that have no board at all: chargers for cars, stops, churches, schools, offices. One of the `sites` in ground.js.
const PHARMACY = 1;
const GONE = /^(chargespot|ev loader|blink|joltie|nrg|d[eε][iι] blue|κεν\. αφετ)|charge&go|refill station|αφετ|τερμα|→|->|αγι(οσ|α|οι|ων)(?![α-ω])|ιεροσ ναοσ|κοιμηση τησ|ι\. μονη|βασιλειασ του|νηπιαγωγ|σχολει|λυκει|γυμνασ|πανεπιστ|(?<!γ)ιατρ|κλινικη|rehabilitation|αθανασακειο|δικηγορ|πυροσβεστ|αστυνομικ|ξενωνασ αστεγων|κοινωνικο κεντρο|δημαρχειο|κεντρο δημιουργικ|θεοδουλα|^γεωργιοσ χαριτοσ|^αντρια ευσταθιου|systegasmena/;
const bare = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ');
/** Whether a name of the map is one for a board. */
export const shown = (name) => !GONE.test(bare(name || ''));

/** Changes a piece of the map as it comes in. The rows themselves, since the piece keeps them in more than one list. */
export function tend(c) {
  if (!c.shops) return;
  for (const s of c.shops) if (s[5] === PHARMACY && !s[6]) s[4] = 'ΦΑΡΜΑΚΕΙΟ';
  c.shops = c.shops.filter((s) => s[6] || shown(s[4]));
}
export const walls = () => [];
export const build = () => ({ glows: [], spots: [] });
