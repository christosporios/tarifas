// Pictures on things in a city that is turned round (side.js), for files that the web reads too: it is in no city, so nothing here asks which one it is. The pen knows (`write` in side.js).
/** Whether what this pen draws is seen in the mirror. */
export const turned = (g) => !!g.turned && !g.flat;
/** For a single picture, or a name that is drawn and not written, in a sheet that it shares with others: w wide, from 0 on. For whoever has just moved there, between save and restore. */
export const picture = (g, w) => (turned(g) && (g.translate(w, 0), g.scale(-1, 1)), g);
