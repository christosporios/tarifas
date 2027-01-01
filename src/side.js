// Which side of the road they drive on (CITY.left, src/cities/<id>/city.js). London does on the left, and Cyprus would.
//
// Everything in the game that moves keeps to the right: lanes, junctions, roundabouts, parked cars, the driver's seat, who waits at the kerb. A city where they keep to the left is therefore laid out as in a mirror, x = metres WEST
// (tools/geo.mjs), and nothing on the streets has to know. It is turned round once more where the game meets a person, and only there:
//   what they see      the finished picture (picture/quad.js), and in it all writing, which is drawn turned round beforehand (`write` below, switched on by src/turned.js)
//   maps               `turn` and `way` in ui/hud.js, ui/overview.js, ui/atlas.js, ui/cabs.js, clip/
//   what they do       steering, looking, indicators, a finger on the picture: main.js
//   what they hear     every panner (street/sounds.js, game/window.js, game/audio.js, cab/gps-voice.js)
//   what they are told `right` for every «δεξιά» and «αριστερά», spoken or written, and for the arrow of the next turn
// So `side`, `h` and `dz` mean the same in every city. Whoever adds a word, a key or a sound with a left and a right to it asks here.
import { hand } from './here/hand.js';

/** 1, or -1 where the game is turned round. A function, as the web reads some of these files and is in no city. */
export const turn = () => (hand.of.left ? -1 : 1);
/** Whether something that is to the right on the map is to the right for whoever sits in the cab. v: how far to the right, or 1 and -1. */
export const right = (v) => v * turn() > 0;
/** A direction on the map, as an angle on paper with north at the top. */
export const way = (h) => (hand.of.left ? Math.PI - h : h);

/** Paper: a canvas that is looked at as it is, and not through the windscreen. Its words stay as they are. */
export const flat = (g) => ((g.flat = true), g);
/** Every word that is drawn for a picture on a thing, turned round where it stands: seen in the mirror it can be read. Pictures with an order from left to right (icon and word) keep their own, as nobody misses it. */
export function write(...kinds) {
  for (const kind of kinds) {
    const proto = kind?.prototype;
    if (!proto || proto.turned) continue;
    proto.turned = true;
    for (const name of ['fillText', 'strokeText']) {
      const draw = proto[name];
      proto[name] = function (text, x, y, most) {
        const more = most === undefined ? [] : [most];
        if (this.flat) return draw.call(this, text, x, y, ...more);
        const w = Math.min(this.measureText(text).width, most ?? Infinity), { textAlign: at } = this, mid = at === 'center' ? x : at === 'right' || at === 'end' ? x - w / 2 : x + w / 2;
        this.save();
        this.translate(mid, 0), this.scale(-1, 1), (this.textAlign = 'center');
        draw.call(this, text, 0, y, ...more);
        this.restore();
      };
    }
  }
}

/** A picture of its own on a thing in the cab, w dots wide: the dials, the taximeter, the card with the driver's name. All of it is laid the other way round before anything is drawn, so that one sees it as it was drawn, words, figures and what stands left and right. */
export const sheet = (g, w) => (turn() < 0 && (flat(g), g.translate(w, 0), g.scale(-1, 1)), g);
