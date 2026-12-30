# What an app tells the game, and the game an app

For the shells on Mac, Windows, Linux, Android and iPhone. The code that does the work is the web's and comes with it.

## 1. Before the game's code is loaded

Put this object into the engine that runs the game's code (on the iPhone the one with `rules.js`, not the one that draws):

```js
globalThis.shell = {
  app: 'mac',            // mac, windows, linux, android, ios. Needed
  version: '0.2.0',      // x.y.z, the same as in the package. Needed
  build: '1',            // the same as in the package
  web: 'e313c7e0d',      // the commit of the web's code inside. Left out: process.env.BUILD of the bundle
  system: 'macOS 27.3',  // name and version, 40 at most, Latin letters, digits, space and . _ , ( ) + -
  model: 'Mac16,1',      // same letters
  crash: { … },          // only if the last run ended badly, see 7
  half: () => ({ … }),   // see 5
  open: (url) => { … },  // opens an https address in the system's browser or store, never inside the app. May be left out, see 3
};
```

A browser has no `shell`, and nothing of what follows happens there.

`web` has to change with every build that anybody gets, as `version` and `build` do (see 2). Today the bundles say `app` and `trial` for `process.env.BUILD`: put the commit there.

`model` is the kind of device: `hw.machine` on an iPhone, `hw.model` on a Mac, `Build.MODEL` on Android, maker and product name from the firmware on Windows and Linux (`/sys/class/dmi/id/product_name`). Never `UIDevice.name`, a computer's host name or anything else that its owner has typed.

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

## 4. What the app notes about itself

The game's own code already notes how a shift goes and sends it every half minute (`src/game/record.js`). An app adds a few things that only it knows. It hands them to that code and sends nothing itself: no request, no timer, no switch of its own.

The fields and their limits are in `src/native.js`. The page checks them before it sends and the server again before it writes. A field that is wrong, too long or unknown is dropped and the rest is kept, so an older or newer app breaks nothing.

## 5. Every half minute: `shell.half()`

The page calls it by itself while somebody drives, only if the notes are switched on. It gives back what has happened **since the last call** and begins to count anew. An object, or the same as JSON text. It must be quick: no waiting for the graphics card or the disk. All fields may be missing.

| field | what | limits |
|---|---|---|
| `fps` | pictures shown in a second, mean | 0–500 |
| `ms` | from one shown picture to the next, mean | 0–10000 |
| `end` | the same, slow end: 95 of 100 were faster | 0–60000 |
| `gpu` | ms of the graphics card for a picture, mean | 0–10000 |
| `memory` | MB of the whole program, as the system counts it against it (`phys_footprint`, PSS, private working set) | 1–1000000 |
| `heat` | 0 cool, 1 warm, 2 hot: the system slows things down, 3 critical | 0–3 |
| `saver` | battery saver is on | true, false |
| `battery` | it runs on battery | true, false |
| `scale` | how finely it draws, 1 is what the level says | 0.05–9 |
| `late` | squares of the city that came after they should have been seen | count |
| `missed` | squares that did not come at all | count |
| `sound` | gaps in the sound: times the sound thread had nothing to play | count |

Heat: iPhone and Mac `thermalState` as it is. Android `getCurrentThermalStatus`: 0 → 0, 1 → 1, 2 and 3 → 2, 4 and more → 3. Where the system does not say, leave it out.

Leave out what you do not know. Do not send 0 for it: 0 counts as a number.

Without `fps`, `ms` and `end` the page takes the steps of its own loop, and without `scale` its own. On Mac, Windows, Linux and Android that is right, so there these four can stay out. **On the iPhone the app has to give `fps`, `ms`, `end` and `scale` itself.** There the page gets a constant (`new Record({ ms: 16, … scale: 1 })` in `ios/shared/shift.js`), and until now every iPhone has therefore reported a smooth 16 ms, whatever it did. As soon as `ms` comes from `half()` the game's older figures (`speed`, `frame_ms`) are right too.

## 6. After each use of the wireless: `shell.air?.({ … })`

The page adds this function when the game starts. Call it once, when the button is let go:

```js
globalThis.shell.air?.({ ms: 180, route: 'bluetooth', gaps: 0 });
```

`ms` (needed): from the press until the first piece of sound was sent. `route`: `speaker`, `builtin` (the earpiece), `wired`, `bluetooth` or `other`: the class, never the name of the headset. `gaps`: times the microphone or the line had a hole while they spoke. Not what was said, not how loud, not where.

## 7. After a crash: `shell.crash`

The app keeps a small file while it runs, or asks the system (iPhone: MetricKit or its own handler. Android: `getHistoricalProcessExitReasons`). At the next start it puts this into `shell`, **only into the first engine of that start**, and deletes the file, so that no crash counts twice. The page sends it at once and not after half a minute: whoever crashes at every start would otherwise never tell. If the notes are switched off the page drops it. Delete the file all the same.

```js
crash: {
  kind: 'signal',        // signal, exception, panic, memory (the system closed it), hang, gpu (the card was lost), js, other. Needed
  name: 'SIGSEGV',       // its short name, 40 at most. Never the message: that may hold anything
  place: 'tarifas+0x1a2b3c',             // the top frame of ours, 120 at most
  frames: ['tarifas+0x1a2b3c', '…'],     // up to 8, the top one first
  ran: 812, ago: 95,     // seconds that it had run, and since then
  version: '1.1.0', build: '44', web: '…', // of the run that crashed: there may have been an update in between
}
```

A frame is `function file:line` where the names are there, and otherwise `image+0xoffset` from the start of the image, which can be looked up in the symbols of that build: **keep the symbols of every build that goes out.** Folders are cut off here and on the server, because a user's name is in them. Send file names without folders anyway.

A run that the player ended, or that the system closed while it was in the background, is no crash.

## 8. The switch

`tarifas-log` in `localStorage` is `no` once somebody has switched the notes off (`src/allow.js`). The page then asks for nothing, sends nothing, and the server deletes what it has.

- iPhone: «Τι κρατάμε» at the foot of the first page opens `/aporrito` inside the app with the app's own cookie, and the choice comes back. Nothing to do.
- Mac, Windows, Linux, Android: `/aporrito` opens in the browser, which is another player to us, so the button there does not reach the app. Whoever has `shell` therefore gets the same switch in «Ρυθμίσεις» on the first page of the game. Nothing to do, except that `fetch('/play/allow')` has to work.

## Not telemetry, but in the way of it

`navigator.sendBeacon` in `native/web/browser.js` (Mac, Windows, Linux, Android) answers `true` and sends nothing, so the last report of every run is lost: up to half a minute of notes and driven time, and a ride that was not finished. Send it before the program ends, or answer `false`: then the page uses `fetch`, and the program must wait for that a moment, a second at most.

## Never

Voice or anything the microphone hears, where somebody is, names, a number or name of the device, advertising numbers, names of headsets, IP addresses, folders. No field takes free text on purpose. Do not use one for it.

## To try it

With `SERVER` at a `npm run dev` of your own, never the live game: drive for a minute, then open `/admin/players/apps` there.
