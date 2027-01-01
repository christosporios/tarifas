/** How much the driver sees in a window of this shape, in degrees from top to bottom. In narrow ones more, so that the mirror and the pillar stay in sight. */
export const angle = (aspect) => Math.min(90, Math.max(54, (Math.atan(0.74 / aspect) * 360) / Math.PI));
/** The same for somebody who wants to see `times` as much from side to side. */
export const wider = (degrees, times) => (Math.atan(Math.tan((degrees * Math.PI) / 360) * times) * 360) / Math.PI;
