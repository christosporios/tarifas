// A live station, fetched by the page and handed to the player piece by piece.
// Edge on Windows since 159.0.4402.72, and the Chrome that comes with 161, read a megabyte of an MP3 before they play any of it. Of a station that is a minute of music, and nobody waits for so long:
// on 29 Dec 2026 half of those who switched on the radio in Edge heard none but the cassette (github.com/MicrosoftEdge/WebView2Feedback/issues/5858). What comes in pieces they play at once.
// Only with a station whose server lets other sites read it: fetch refuses the rest, and those stay with the player.
const MP3 = 'audio/mpeg';
const BEHIND = 30; // seconds of what has been heard that are kept: the player has room for some minutes

/** Whether this browser may need it, and can do it. Safari and Firefox do not have the fault. */
export const able = () => /Chrome\//.test(globalThis.navigator?.userAgent) && !!globalThis.MediaSource?.isTypeSupported(MP3);

/** Asks for a station. It comes back once there is sound from it, with into(player), or fails. signal: it is not wanted any more. */
export async function live(url, signal) {
  const r = await fetch(url, { signal, cache: 'no-store', credentials: 'omit' });
  if (!r.ok || !r.headers.get('content-type')?.startsWith(MP3)) throw (void r.body?.cancel(), new Error(`${r.status} ${r.headers.get('content-type')}`)); // AAC has not got the fault
  const reader = r.body.getReader(), first = await reader.read();
  if (first.done) throw new Error('empty');
  return { into(a) {
    const media = new MediaSource(), at = (a.src = URL.createObjectURL(media));
    media.addEventListener('sourceopen', () => (URL.revokeObjectURL(at), void pour(media, a, reader, first)), { once: true });
  } };
}
async function pour(media, a, reader, part) {
  try {
    const sound = media.addSourceBuffer(MP3), done = () => new Promise((ok) => sound.addEventListener('updateend', ok, { once: true }));
    for (; !part.done; part = await reader.read()) {
      sound.appendBuffer(part.value), await done();
      if (a.currentTime > 2 * BEHIND && sound.buffered.length && sound.buffered.start(0) < a.currentTime - 2 * BEHIND) sound.remove(0, a.currentTime - BEHIND), await done();
    }
    media.endOfStream();
  } catch {
    void reader.cancel().catch(() => {}); // another station is on, or the line was cut
    if (media.readyState === 'open') media.endOfStream();
  }
}
