import { load } from './files.js';

/** Once the game is built, import() in a worker is importScripts, and that stops the whole worker until the file is here: one file after another, no street is built meanwhile, and over a
    connection that has gone silent it waits for minutes, whatever limit whoever asked has set. There are two dozen measured corners round a start in Athens (src/cities/athens/portraits), and
    one of them that never came left the page without a street for good. So the file is fetched first, as all others are (files.js), and only run once it is here.
    names: what the bundler calls the files that it is about to run, the last one first; each takes its own name from there. Without that list this is another bundler, and all stays as it is. */
export function apace(worker, fetched = load) {
  const { importScripts: run, TURBOPACK_NEXT_CHUNK_URLS: names } = worker;
  if (!run || !names) return;
  worker.importScripts = (...urls) => {
    const [url] = urls;
    if (urls.length !== 1 || names.at(-1) !== url) return run.apply(worker, urls);
    names.pop(); // others may be run before it
    fetched(new URL(url, worker.location.origin), 'blob').then((file) => {
      const here = URL.createObjectURL(file);
      names.push(url);
      try {
        run.call(worker, here);
      } finally {
        URL.revokeObjectURL(here);
      }
    }).catch((e) => console.warn('[apace]', url, e.message)); // whoever asked has a limit of its own (`soon` in world/portraits/pieces.js)
  };
}
