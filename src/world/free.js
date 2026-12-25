/** Gives the memory of these back now, and not when the browser next cleans up: until then a phone counts it against the page, and the pictures that are made while the game
    loads come to hundreds of megabytes. For canvases (or what one draws on them with) and arrays that nobody reads again, and no other view of the same memory either. */
export function free(...all) {
  for (const a of all) {
    const c = a?.canvas ?? a;
    if (ArrayBuffer.isView(c)) try { c.buffer.transfer?.(0); } catch { /* lent to somebody: then the browser does it, in its own time */ }
    else if (c && 'width' in c) c.width = c.height = 0;
  }
}
/** What is on a worker's canvas, as a picture. The canvas would keep as much room again for the next one. */
export function lifted(canvas) {
  const image = canvas.transferToImageBitmap();
  free(canvas);
  return image;
}
/** For a texture whose dots are an array, as soon as the graphics card has them. */
export const once = (t) => Object.assign(t, { onUpdate: () => (free(t.image.data), (t.image.data = null), (t.onUpdate = null)) });
