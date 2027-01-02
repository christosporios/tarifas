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

## 4. The game inside follows the site

For apps that run the web's own code: today Mac, and Windows, Linux and Android as they take it over. The iPhone has code of its own and stays with its store.

**No release waits for any of this**, and it changes nothing about how the site is built:

- When the tests of a merge have ended well and its image is there, the workflow `for apps` makes a list of all files of the game with the SHA-256 of each (`native/tools/site.sh`, in that image), signs it and puts all of it into the image `tarifas-apps:<commit>`. It ends by itself when there is a newer release, and does not begin while others wait for a machine.
- On the droplet `deploy/apps.sh` fetches that after the release, looks whether it is of the commit that is online, and puts it into `deploy/caddy/apps`, the list last. It has a lock of its own, one runs at a time, and the newest release wins. Only where there is a file `/srv/apps`: without it nothing happens, and Caddy has nothing about the apps in it. So the apps hear of a release some minutes after the web.
- Caddy's part for this is `deploy/apps.caddy`. Before `deploy/apps.sh` puts it where Caddy reads it, Caddy has to find no fault in a copy of everything with it in it. To switch all of this off: `rm /srv/apps`, then `deploy/apps.sh`.
- If anything of this fails, the apps play on with the version they have, as an open page does, and /admin/updates/apps says which one that is. The workflow `apps` says earlier, at each pull request, whether the app can still be made.

The package of the app has the same list, of what it came with.

When the app starts it fetches `/native.json`, for five seconds at most, and takes from the site what differs: `native/src/follow.rs`. While it is open it asks again every 45 to 90 minutes, each app at times of its own, and only between two rides.

- Code and map are one version. `src/world/chunk.worker.js` reads the squares of the map and changes with them, so neither goes online without the other, and a running game stays with the one it began with.
- Before a version is played all of its code is here and every hash is right. Squares, pieces, cars and recordings come as somebody drives to them, or not at all if the hash is wrong.
- Without the site, with a full disk or on a phone's connection it plays what it has. After two starts that did not come as far as the street or the queue it goes back to the version before.
- The list says by name which functions of the program the web's code uses, taken from `native/web/`. A program that lacks one stays with the version before and tells the player that there is a newer app. Only when a function that exists is to do something else does somebody have to raise `native/needs.json`.
- What nothing checks: a release that takes something out of the city's messages or the site's answers. An app that cannot follow still needs it, for days rather than the hours of an open tab. Leave it in for a while, or raise the lowest version once a newer app is online (3).
- `maps` in the list is a copy of `public/maps.json`, the versions of the cities' maps, if the site has that file.
- A city that the version played here does not have is not offered, and a link to it opens in the browser.
- These apps note nothing about how somebody plays and on what (`src/allow.js`): the switch for that is on `/aporrito`, which opens in the browser and does not reach them. `native/web/browser.js` therefore starts them with it off.
- `shell.follows.on` is the switch that the settings show on the first page. The app's own log says which version is played and why.

### The signature

The app runs what it fetches, so it takes only a list that was signed with a key it knows (Ed25519), and only files whose SHA-256 is the one in that list. The public keys stand in `native/keys.txt` and are compiled into the app. **With no key in there the app follows nothing** and plays what it came with. The secret one is `APPS_KEY` in the environment `apps` at GitHub, and nowhere on the droplet: whoever breaks into the site can keep the apps from a new version, but cannot give them one of their own. Whoever can merge to main can, as with the web.

Once, by whoever owns the repository, with OpenSSL 3. The `openssl` that macOS brings along (LibreSSL) cannot make such a key: there `brew install openssl@3`, and in what follows `$(brew --prefix openssl@3)/bin/openssl` for `openssl`.

1. `openssl genpkey -algorithm ed25519 -out apps-key.pem`
2. Settings → Environments → `apps`, only for the branch `main`, with the whole file as the secret `APPS_KEY`. Keep a copy where only you can reach it: if it is lost, no app that is out there takes anything any more, and every player has to download a new one.
3. `openssl pkey -in apps-key.pem -pubout -outform DER | tail -c 32 | base64` says the public key: a line of its own in `native/keys.txt`, before the app is packed.

To change the key: the new line beside the old one, a new app, and once the lowest version is the one with both (3), the new secret, and the old line goes. If it was stolen: at once only the new line, the new secret, and the lowest version raised (3).

### Going back

The time of signing is in the list. An app never takes a list that is older than the newest it has seen, or than the one it came with: otherwise whoever has the site could bring back a fault that has been mended. So an old list and a way back on purpose are told apart by the signature: going back is signed anew, and is then the newest.

`deploy/up.sh back` alone therefore changes nothing for an app that already has the newer version: it plays that one, as an open page does. If the apps are to go back as well:

1. At GitHub, Actions → `for apps` → Run workflow, on `main`, with the whole name of the commit that is online again.
2. When that is through, on the droplet: `deploy/apps.sh anew`.

The next release is newer again, and nothing has to be undone.
