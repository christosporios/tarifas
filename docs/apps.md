# What an app tells the game, and the game an app

For the shells on Mac, Windows, Linux, Android and iPhone. The code that does the work is the web's and comes with it.

## 1. Before the game's code is loaded

Put this object into the engine that runs the game's code (on the iPhone the one with `rules.js`, not the one that draws):

```js
globalThis.shell = {
  app: 'mac',            // mac, windows, linux, android, ios
  version: '0.2.0',      // x.y.z, the same as in the package
  build: '1',            // the same as in the package
  open: (url) => { … },  // opens an https address in the system's browser or store, never inside the app. May be left out, see 3
};
```

A browser has no `shell`, and nothing of what follows happens there.

## 2. Version and build

They stand in one file for each app, `native/versions/<app>.json`, and nowhere else:

```json
{ "version": "0.2.0", "build": 1, "made": 0 }
```

- `version`: three numbers, what players see. Desktop and Android begin with 0.2.0, the iPhone with 1.0.0. They are compared number by number: 1.10.0 is newer than 1.9.0. Anything else (`trial`, `1.0`, `1.0.0-beta`) counts as no version, and such an app never hears of a newer one. That is right for a build of your own and wrong for one that goes out.
- `build`: a whole number that only grows, by one for each package, also when `version` stays.
- `made`: the last build of which there is a package. Only the script writes it.

```sh
node tools/version.mjs mac          # prints: 0.2.0 1
node tools/version.mjs mac new      # the same, before a package that goes out. Fails if this build was made already
node tools/version.mjs mac made     # right after it was made. Commit the file
node tools/version.mjs mac raise    # before the next one: 0.2.1 2. Or raise minor, raise major, raise build
```

A script that packs begins with `out=$(node tools/version.mjs mac new) || exit 1; read -r version build <<< "$out"`, and ends with `made`. The numbers go

| | version | build |
|---|---|---|
| Mac, `Info.plist` | `CFBundleShortVersionString` | `CFBundleVersion` |
| iPhone, `project.yml` | `MARKETING_VERSION` | `CURRENT_PROJECT_VERSION` |
| Windows, installer | `AppVersion`, and `VersionInfoVersion` as `x.y.z.build` | |
| Linux, `.deb` and AppImage | `Version: x.y.z-build` | |
| Android | `versionName` | `versionCode` |

and into `shell`. The version in `Cargo.toml` is not the app's: do not take it from there. Raise `version` for every package that players are told of. With the same version and only another build they hear nothing.

## 3. A newer version

The web's code (`src/game/newer.js`) asks `GET /app/newest` when the game opens, once an hour after that, and when somebody comes back to the app after a minute or more. Without an answer it asks again after about 30 seconds, then 1, 2 and 5 minutes:

```json
{ "mac": { "version": "0.3.0", "url": "https://…", "news": "Μία ή δύο γραμμές.", "lowest": null } }
```

An app that is not out has no entry. There may be more fields one day. If the app is older than `version`, the page says so by itself, with «Κατεβάστε τη νέα έκδοση» and «Αργότερα»: on the first page when nothing else is open, or in the street when a ride is over, the receipt is gone, nobody waves, the dispatcher has not called and the cab has not driven off yet. Once in 24 hours at most. If it is older than `lowest`, a page without «Αργότερα» stands in place of the game. Whoever is driving when an admin raises it finishes the ride and is paid, nobody else gets in, and then the page comes, also while the cab moves. It comes again after a reload, in the other cities and in the queue. No network, an answer that makes no sense, or an address that is not https: nothing happens and one plays on.

The city server refuses such an app too: `join` over the WebSocket carries `app: { app, version }` out of `shell`, and the answer is `{ t: 'out', why: 'old' }`, after which it hangs up. Who is in a ride and has only lost the line is let back. An app that lies about its version, or says none, is not found out, and whoever is in the city already is not sent away by the server.

What an app has to do:

- `fetch('/app/newest')` has to reach the server, as `fetch('/updates')` does. Send nothing along.
- `document.hidden` and the event `visibilitychange` have to be right: hidden when the app goes to the background or its window is minimised, and not hidden when it is back. The line to the city needs them as well.
- `localStorage` has to last from one start to the next (`tarifas-newer`), or it is said at every start.
- The button is a link, `<a target="_blank">`. With `shell.open` the page calls that and stops the link. Without it the link is followed as any other, so leave `open` out only if links to other hosts, and to `tarifas.cab` too, open outside of the app already.
- Mac, Windows, Linux, Android: nothing more, the notice is part of the page that you show.
- iPhone: the engine with the rules has no page. There make a `Newer` as `src/main.js` does, keep it as `game.newer` (`fares.js` and `licence.js` ask it), with the same `where` (`lull`, `quiet` and `free`) and with `show: (what) => tell('newer', what)`. In the engine that draws call `hud.newer(what)`, and send `hud.onNewer`, which is given `open` or `later`, back to the method of that name. `shell.open` is needed in the engine that draws.

Try it with a server of your own: name a version above yours in `/admin/updates/apps`, and open the app. Then set the lowest above yours as well.

**The first package that anybody gets has to have this in it.** One without it can never be told of an update.
