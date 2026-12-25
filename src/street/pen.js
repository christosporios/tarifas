// For the pictures on the flags of a march: src/cities/<id>/march.js. Each is drawn 100 high around the middle, light on its ground unless it says otherwise.
/** A line as wide as w through some places. */
export const line = (g, w, ...at) => { g.lineWidth = w, g.beginPath(); for (const p of at) g.lineTo(...p); g.stroke(); };
export const disc = (g, x, y, r) => (g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
/** Struck out. */
export const no = (g) => (g.strokeStyle = '#f4efe2', line(g, 9, [-42, 36], [42, -36]));
