# Ταρίφας

A game about driving a cab in Athens, on the real map of the city. Half of it is driving, half is telling passengers stories that never happened.

    npm install
    npm run dev        # http://localhost:5180, and http://localhost:5180/admin
    npm run city       # in a second window: the city that all players share. Without it nobody gets past the menu

Keys go in `.env.keys` (see `.env.example`). Without them you can drive, but nobody talks. With them the game asks for the microphone. Whoever refuses can still drive, without talking. `/admin` opens once `ADMIN_PASSWORD` is set. At home the database is a folder, `.data/db`, and needs no setup.

`npm run phone`, next to those two, opens the game to phones on the same Wi-Fi.

The city (`server/`, `docs/multiplayer.md`) gives out the licences and tells everybody where the others are. `npm run robots -- --n 120` fills it with pretend drivers, `CITY_LICENCES=1 npm run city` lets one person with two browsers try the queue, and `http://localhost:5180/?alone` plays without it (only at home, for tests and screenshots). `npm test` runs the tests of the city and of how the other cabs move.

`deploy/` puts everything on a server of our own. `first-boot.sh` goes into the "user data" of a new droplet, which then puts every new commit of its branch online by itself (`up.sh`), next to the old one and without a gap; `up.sh back` returns to the one before. A change of the database may only add something: see «Zero downtime» in `docs/multiplayer.md`. The game is at www.tarifas.cab. Vercel has only its DNS. Keys and passwords are in `/srv/env` on the server (`ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `TYPESAFE_API_KEY`, `ADMIN_PASSWORD`); after changing them: `rm /srv/tried && systemctl start follow`. For payments put `STRIPE_SECRET_KEY` there (first a test key): `up.sh` then tells Stripe where to send word of them, and adds `STRIPE_WEBHOOK_SECRET` itself.

## Where things are

- `src/` the game itself, plain JavaScript and three.js. `src/main.js` starts it.
- `app/(game)` the page it runs in, `app/admin` the city's licences, questions, stories, statistics, keys for friends, the adverts in the bus shelters and on the cars' radios, and the button that connects Claude, `app/mcp`, `app/oauth` and `app/.well-known` where Claude comes in, `app/(text)/aporrito` what is kept and how to delete it, `app/(text)/oroi` what one gets for their money.
- `app/talk` speech, replies and verdicts. `app/play` what is written down about a shift. `app/prompts` what passengers may bring up, `app/spoken` the recordings of the new ones. `app/posters` which adverts hang, and the uploaded pictures. `app/onair` the recordings of the radio's adverts.
- `lib/` the server's side of all that: `play.ts` the record, `guard.ts` cookies and limits, `friends.ts` the keys for friends, `ads.ts` the adverts in the shelters and `radio.ts` those on the radio, `pay.ts` buying a code, `passes.ts` what there is to buy and for how much, `talk/` the voices and Claude, `news.ts` what passengers say about today's news, `spoken.ts` the recordings of that and of the questions from `/admin`, `share.ts` and `paper.tsx` the receipt that a player sends to a friend (the page is `app/(text)/r`, and `VIA` in `site.ts` counts the links that we put somewhere ourselves), `stats.ts` the numbers in `/admin`, `live.ts` who is driving now and where in the game (the front page shows it from three players up), `box.ts` how the server is doing: memory, processors, disk, `log.ts` notes on how the game goes for people, and the file with everything that `/admin` offers for download. `panel.ts` is what an admin can do, for the pages in `/admin` and for `mcp.ts`, the same as tools for Claude: whoever adds an action to `app/admin/actions.ts` adds it to a tool there, or a test fails. `connect.ts` decides who may use them.
- `db/schema.ts` the tables. After changing it: `npx drizzle-kit generate`, then `npm run db`.
- `public/map`, `public/photo`, `public/voices` and `public/icons/athens.svg` are made by the scripts in `tools/` and are part of the project: the site cannot be built without them.
- The passenger's face, in the mirror and for whoever looks round, is `src/cab/passenger.js`: one body from MakeHuman (CC0), made ready by `tools/passenger.py`, and a face, hair and clothes of their own for everybody.
- The people on the pavements come from the same MakeHuman body (CC0): `tools/people.py` stands it up, dresses it and cuts it down to `src/actors/figure.js`, close by, far away and on a scooter. `src/actors/people.js` gives everybody a build, clothes and a walk, all in one draw call.
- Scooters are our own, modelled by `tools/scooters.py` into `src/world/bikes.js`: a tall one with big wheels and a round Italian one. `src/world/scooters.js` puts the rider, the helmet and the delivery box on.
- Walls, roads and pavements are photographs from ambientCG and Poly Haven (CC0): `public/photo`, by `tools/photo-pack.py`. Strong computers also have houses faced with brick, mosaic, terrazzo and bare concrete: `src/world/walls`, by `tools/walls.py`.
- Shop signs are painted with eleven free fonts, cut down to the letters that signs need by `tools/sign-fonts.py` and all in one file, `src/world/fonts/signs.bin`. Their licences lie beside it. `src/world/letters.js` says which is which, `src/world/signs.js` which trade writes with which.
- The bus stops are the ones of OpenStreetMap (`data/raw/stops.json`, from `npm run fetch`). `tools/stops.mjs` finds each its place on the pavement, `src/world/stops.js` draws it, `src/world/posters.js` has the game's adverts and the rules for which hangs where.

## What it costs

Every conversation costs money, and anybody can play. So only those with a code talk to the passengers, and those with keys of their own. In `/admin/codes` are all access codes: those people get for paying, and those you make for friends, journalists or as a present. Whoever types one in needs no queue and can go on after that, up to 1500 answers (with a free one: a day), and you can take it back. Set spending limits at Anthropic and ElevenLabs as well.

One conversation in three opens with today's news. Every three hours the web server reads the headlines of nine Greek sites, and Claude writes a line about each of the major events, three at most: at least three of the sites have to write about it. They go into the game by themselves: `/admin/news` shows each one with its headlines, takes it out, or has new ones written at once.

Every such line, and every question that you write or change in `/admin/questions`, is recorded once, in each voice that may say it, and kept in the database: about half a dollar a day for the news. So nobody pays when it is heard, and those without conversations hear one on every ride too: they just cannot answer. Only a line that has no recording yet is read by a live voice, to those who talk to the passengers.

`/admin/claude` connects Claude to all of this, so that you can ask it for what you would otherwise click. The address `/mcp` alone opens nothing: every connection needs your password and your yes, is listed there with a button that ends it, and ends by itself after 30 days without use or with another `ADMIN_PASSWORD`.
