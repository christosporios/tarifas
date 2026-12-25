# Multiplayer: the plan

20 free cab licences in one shared Athens, and up to 50 if an admin says so. Every player holds one. When they run out, people wait in a queue. Drivers see each other, drive in the same traffic and, if an admin turns it on, talk over a radio.

This is the game from then on: there is no other mode and no switch for it. The only thing an admin switches on and off is the radio.

## What we measured first

**Cabs only meet if we keep them close.** The map is about 10.5 by 10.5 km. A simulation put cabs at random on its main roads:

| 20 cabs within | nearest other cab | others within 300 m |
|---|---|---|
| the whole map | 1.1 km | 0.1 |
| 2 km of Syntagma | 415 m | 0.4 |
| 1.2 km | 223 m | 1.2 |
| 700 m | 115 m | 3.6 |

With 5 cabs within 1.2 km the nearest is 500 m away. So:

- all starting points are within 1.2 km of Syntagma
- fares keep people in the centre. Today a good driver is sent up to 6.5 km away. In the shared city a ride goes at most 2.5 km, and from outside the centre the next one leads back in
- the paper map shows the other cabs, so that people can look for each other

**The wait can be predicted, as a range.** Simulated with 20 drivers and long-tailed shifts, in minutes (8 times out of 10):

| | place 1 | place 5 | place 10 | place 20 |
|---|---|---|---|---|
| half the shifts over 15 min | 0–3 | 3–11 | 8–19 | 19–36 |
| half over 30 min | 0–6 | 7–21 | 17–39 | 39–72 |

These shift lengths are assumptions. The real one is in `/admin`, "Λεπτά ανά βάρδια".

## Where it runs

One droplet, Docker Compose, four containers, and twice as many of `web` and `city` while a new version takes over (see «Zero downtime»). Vercel cannot keep the connections open that `city` needs.

    www.tarifas.cab ── caddy ─┬─ /city ── city   Node + ws: licences, queue, positions, radio
                              └─ rest ─── web    Next.js as today: the page, /talk, /play, /admin
                                           └──── db     Postgres

- **`web` and `city` are two processes**, so that putting a new page online does not throw anybody out of the city.
- **`city` keeps everything in memory.** It reads three things from Postgres: the settings, how long past shifts lasted, and the radio's adverts. What drivers say, while it is checked, it writes there.
- **Next.js stays.** It builds the game and runs `/admin` well. Replacing it would be a rewrite that brings players nothing.
- **At home** Postgres runs in Docker too. PGlite allows one process only, and now there are two, so `lib/db.ts` loses its second driver.
- **Size:** `s-2vcpu-4gb` in `fra1`, $24 a month with 4 TB of traffic. Positions for 20 cabs, full day and night, are about 0.3 TB; the cars around them add about as much again, and twice that with 40.

## The city server

`server/city.ts`, one WebSocket per player at `/city`. JSON for everything except voice and traffic: those are binary, and their first byte says which (`src/game/wire.js`).

| from the player | from the city |
|---|---|
| `join`, `leave` | `wait {place, eta}` |
| `at [x, z, heading, speed, flags, when, gaze]`, 10 a second | `seat {licence, spawn}` |
| `alive` when somebody touches something | `cabs [[licence, x, z, heading, speed, flags], …]`, 10 a second; once a second to those who wait. With `trams [[number, seconds of its trip, how fast they pass, seconds it has stood], …]` for those that are late |
| `bump {licence, way, force}` | `bump`, to the one who was hit |
| `hit car`, `walk [[x, z, heading, speed], …]`, `tail` | the cars around, 10 a second; `tail` |
| `talk`, `over`, voice | `air {licence}`, voice |
| `radio on/off`, `mute licence` | `out {why}`, `settings` |
| `dial on/off`, `heard at` | `ad {at, in, hash, secs, gain}` |

- **Who is who:** the signed `tarifas` cookie we already have. `/play/join` gives one to new players before the socket opens. The server checks `Origin`, the size of messages and how many arrive.
- **One licence per player.** A second tab takes over from the first.
- **The page decides where its cab is.** The server only drops impossible jumps. There is nothing to win by cheating.
- **Names:** drivers are known by licence number, on the roof and on the radio. No nicknames, so there is only the radio to moderate.

## Licences and the queue

    menu ─ join ─┬─ licence free ─────────────── explainer ─ driving ─ out ─ menu
                 └─ none free ── waiting room ──────┘

- A licence offered to somebody is held for 45 seconds. The page plays a sound and changes its title. No answer: it goes to the next in line.
- Connection lost: the licence, or the place in the queue, is kept for 60 seconds. A reload costs nothing.
- **Somebody waiting and a driver idle for 3 minutes:** a warning, 30 seconds, then the licence moves on. A hidden tab counts as idle.
- **No limit on a shift.** Whoever is driving drives for as long as they like, however many are waiting. A licence comes free only when its driver stops, goes idle or loses the connection.
- A new version of the city server takes everything over from the old one (see «Zero downtime»). If it crashes instead, everybody comes back with a signed ticket saying what they had, and for the first 20 seconds only those are let in.
- **If it does not answer**, whoever is driving goes on, with the other cabs gone, and the page keeps trying. Whoever wants to start sees «Η πόλη δεν απαντάει, ξαναδοκιμάζουμε…». Nobody starts without a licence, not even then.
- The queue is sorted by time. Only whoever has paid and found no room comes before the others.
- Players with their own keys need a licence as well: it is about room in the city, not money.

**ETA.** For each driver we know how long they have been playing. From the shifts of the last 30 days we know how much longer somebody who has played that long usually goes on. The evening is played out 400 times from there, with those who come in from the queue stopping again as well, and we show the middle 60% as a range:

- fewer than 200 past shifts, or a top more than 2.5 times the bottom: only the place in the queue
- top under 5 or 10 minutes: «σε λιγότερο από 5 λεπτά»
- otherwise «σε 10 με 20 λεπτά», in steps of 5, updated every 15 seconds

It is a pure function, `server/eta.ts`. In simulated evenings it is right 7 to 9 times out of 10, because the range is rounded outwards. What was promised and what happened goes into the table `waits`, and `/admin/city` shows how often it was right.

Every minute the city also notes in the table `crowd` how many drive, with a code and without, and how many wait. `/admin/players` draws it (`lib/crowd.ts`). For the time before that table it goes by the shifts and by `waits`, so there the queue is only those who got in.

## Paying to be in at once

The rules:

- Whoever has a code that is still good can always play, however many wait.
- A code can be bought at any time, for 4 hours (€1.20) or for 48 (€2.70). `lib/passes.ts` holds the prices and the hours. The menu shows one ticket, «από 1,20 €», and the page behind it has a button for each length. The queue has both buttons. In both places the ticket of the finer one stands under them (`src/ui/finer.js`): in the queue it goes to the payment, in the menu to its own page. On the road the same pages open over the street (`src/game/shop.js`), and nothing opens by itself: whoever drives without a pass sees «Απαντήστε, με πάσο, από 1,20 €» where the button to talk would be, for a few seconds after the passenger has brought something up or when they press the talk key (not on their first ride), and a line in small print on the first receipt of a shift. While one of the pages is open the cab stands and the ride waits; whoever pays goes on with the same passenger, who hears them from then on.
- There is a second, dearer one for seven days, with a better cab: see below.
- Everybody else drives for nothing at any hour, and their passengers only say what was recorded: nothing is transcribed, written or spoken for them.
- 20 play for nothing at the same time. In `/admin/city` that can be anything from 1 to 50. Whoever has a code does not count, bought or given.

Nothing on the page mentions it unless both keys of Stripe are there.

**Whoever pays gets a code**, like `AEHK-3479`, and so does whoever an admin gives one to in `/admin/codes`, for nothing: friends, journalists, presents, tests. All codes are alike for the city. They are in the table `passes`, with their kind, and `lib/codes.ts` makes and reads them. A free one can be good for up to a year, from when it is first typed in, and works without Stripe. «Έχω κωδικό» is in the menu and in the queue.

- **The finer pass:** `src/game/fine.js` holds its name, its price, its hours, what comes with it and the picture on the packet, and nothing else does. It gives what the other one gives, and for its own seven days a faster cab with golden beads at the mirror and a packet on the dash (`src/cab/fine.js`, which only those who have it load). `passes.fine` says which kind a pass is. At Stripe `metadata.pass` says it, next to `metadata.what`, which is the same for both, and `metadata.hours`, which says for how long: a payment without it is from before one could choose, and is good for 24 hours, or 48 with the finer cab. Bought on top of a plain one the extras begin at once, and last also for what was left of it; a plain one bought on top of it leaves them until its own hours are over. A code that was given waits until the extras are over, and loses nothing. `/admin/city` takes it out of sale (`fine` in `lib/settings.ts`, on when not set) and `/admin/codes` gives it away, also then.
- **More than one pass:** the passes of one player stand one after the other, and `passes.until` says when each is over. Its own hours begin where those of the one before it end (`lib/hours.ts`), so no hour is good twice. A new one goes to the end, but the finer one goes before what somebody was given for nothing. A refund, a code that is taken back and a code that is typed in somewhere else take their own hours along, and what stood behind them begins that much sooner. The code in the menu, that of the last one that was paid for, brings everything to another browser; any other code brings only its own hours. Each pass has answers of its own, and they are used up in the same order. Whatever changes a pass does it inside `alone()`, one after the other for everybody: two payments may arrive in the same second, and a refund before its payment. The city asks the books every three seconds, and at once when something has changed (`books()` in `server/past.ts`): whoever has other hours left drives on with those, and whoever has none, because the pass is good in another browser or the money went back, is out. When the books do not answer, nobody loses anything.
- **Nobody in the queue loses by it.** What counts is who has a code, not the number on the roof: the free ones are those without one. So whoever types in a code while driving leaves a free place to the queue, and whoever's hours end while driving takes one. There is room for 99 with a code (`EXTRA`), and for fewer when there are more than 20 free licences, as there are 119 numbers, because of the machine and of the numbers on the roofs. Beyond that `/pay/start` sells nothing, and they are first in the queue.
- **Uninterrupted:** they are never idle, a lost connection keeps its place for ten minutes, and after that the pass lets them in again at once. Their conversations are their own, up to 1500 answers for all of a pass (`PAYING`), or a day for a code that was given: more than ten hours of talking without a break, so only a program or a code that is passed around gets there.
- **When nobody can answer them** because our account at ElevenLabs or Anthropic is empty, every pass that is good gets that time on top (`ranDry` in `lib/guard.ts`), and nothing is sold. The web asks every eight minutes or so whether there is something in it again (`lib/dry.ts`), and once the pause is over the city tells the pages of those who drive with a pass.
- **The money is Stripe's business.** With `STRIPE_PUBLISHABLE_KEY` set, Stripe's form stands on a page of ours, over the menu, the queue or the street (`src/ui/till.js`), and what is typed there only Stripe sees. It loads from `js.stripe.com` when somebody presses the price, and not before. Without that key, or if Stripe or the browser refuses, they go to Stripe's own page, and there is a link to it under the form. Apple Pay and Google Pay show in the form only on addresses registered at Stripe (Payment method domains): `www.tarifas.cab` is. Stripe tells `/pay/hook`, signed, and the way back to the game asks Stripe as well, so one of the two may fail. The table `passes` holds which browser has a pass and until when, and nothing about the buyer.
- **Stripe is also the seller** («Sold through Link», its Managed Payments): it charges and pays the VAT, sends the receipt, and may give money back by itself. That costs 3.5% on top of the usual fee. The price has the VAT in it. Stripe accepts no words of ours next to the button there, so what one agrees to is in the description of the product and in `/oroi`. Its page has our name, picture and colours (`LOOKS` in `lib/pay.ts`); if Stripe ever refuses them, it opens without.
- **There are no accounts**, so a pass belongs to a browser. Its code, or the link with it (`/?code=…`), takes it to another one, and it is in one cab at a time. Only a prize (`prize`), whose code many see on a poster or on Instagram, stays with the first who types it in. That player gets another code (`passes.mine`), and with it the prize moves like any other pass.
- **The code also goes out by email** (`lib/mail.ts`), once, to the address they gave Stripe, with `RESEND_API_KEY` set. The pass never waits for it: Resend is asked up to four times within eleven minutes, and `mail:…` among the counts says how it went. We keep no address. The link in it (`/#code=…`) only opens «Έχω κωδικό» with the code in the field. It must not take the pass by itself, as `/?code=…` does: mail filters open links before people do, in a browser of their own, and whoever has just paid would be out of their cab. Leave the counting of clicks off at Resend, which would send the link through a page of theirs.
- Whoever goes to pay from the queue keeps their place for ten minutes.
- Money back is given on Stripe's page. The pass then ends by itself, and one that was bought on top of it begins that much sooner. A free code is taken back in `/admin/codes`, and whoever drives with it loses the licence at once.

## Seeing each other

- **Drawing costs next to nothing.** Other cabs go into the instanced pools that already draw traffic, as taxis, with brake lights, indicators and the number. The roof light is on when they are free.
- **Smooth movement:** every position comes with the moment it was taken, and they are drawn about 0.1 s in the past: more when the connection is uneven, less when it is not. Without news they roll on for half a second. Height comes from the terrain everybody has.
- **Collisions:** each page pushes its own cab out of the others. Whoever hits stops at the other cab, so the other page would see nothing: it is told about the blow (`bump`), and takes its half. After 3 seconds of contact, in the first 5 seconds after starting, or when the other is idle, cabs pass through each other, so nobody can block a street.
- **One clock and one weather for all**, from the server. A day lasts 20 minutes: ten of light and ten of night. The weather is not that of the real Athens: it is worked out from the city's clock, by two slow waves of 17 and 7 minutes that never meet the same way twice, so every page has the same rain without being told. Over a simulated month it rains 22% of the time, in showers of 2 to 4 minutes with 4 to 17 dry minutes between them, at any hour of the day alike. Choosing the hour and the weather goes from the menu, and a shift that is picked up again (`last.js`) takes the city's.
- **Traffic lights** depend only on the time (`lightState` in `nav.js`), and the time is the city's.
- **Trams** and the trains of line 1 do the same (`src/game/tram.js`, `src/game/train.js`): where each one is follows from the time, so nothing is sent. While a tram crosses a street, its light is red (`closed`), also for the city's cars. These also know from their way where the tracks are (`across`, and `sweep` for the long ones, whose corners leave it in a bend) and when a tram is due there: they cross only if there is room for them behind the tracks and time to get off them, even if the light after them turns red once more.
- **A tram brakes for whoever is on its tracks all the same** (`drive`), as early as it has to: it needs 40 m from full speed. From then on it is late and goes by a clock of its own, which runs a little faster until it has caught up. Only then the city sends something: `trams` in the `cabs` message says how late. A page that does not know this, or has an old city, shows the timetable. One that stands for somebody lets the cars that cross before it go first every half a minute (`lets`), or they would wait for each other. A cab that has not moved for twenty seconds is pushed off the tracks, slowly. Two trams never meet where the tracks are too close together (`narrow`).
- **Starting points:** Σύνταγμα, Ζάππειο, Προπύλαια, Κλαυθμώνος, Ομόνοια, Βαρβάκειος, Κολωνάκι, Μουσείο Μπενάκη, Καλλιμάρμαρο, Ευαγγελισμός, Μουσείο Ακρόπολης. Each has a main road right there (checked against the map). A new driver gets the free one closest to somebody else, but at least 40 m away. The shift begins with the map open and the place named. Later the map no longer shows where the driver is.

## The same traffic for everybody

At first every page had its own traffic, and other cabs crashed into cars that only they could see. Now the city drives it.

- **One simulation, two places.** `src/game/flow.js` is the traffic without the drawing, for any number of drivers. The city runs it ten times a second (`server/traffic.ts`). A page runs the same code for itself in the menu, and when the city has not answered for 2.5 seconds: then it takes over the cars it can see and they drive on.
- **Cars exist only near drivers.** Each driver is worth about 190 cars at a busy hour, 90 before midnight and 45 at three in the morning, and drivers who are close share them. None appears or goes where any of the drivers could see it. Where many have waited for longer than one red light, fewer come after them until it moves again.
- **Whoever drives fast needs them ahead** (`ahead` and `rim` in `src/game/flow.js`). Nobody sees a car appear beyond 300 m, so that is where the street in front of a cab gets its cars. At 90 km/h the cab is through a strip of 70 m in three seconds, and before, a few cars came into it by chance: hardly any on an avenue. Now, every 15 m, the strip from 300 to 372 m ahead gets as many as such a street has anywhere else, even when the cars left behind still count. No others are born behind somebody fast.
- **A page hears about the cars within 400 m**, ten bytes for each that has moved: every tenth of a second when it is near, every fourth of these further away. That is 3 to 8 KB a second. It draws the nearest 36 to 170 of those that can be seen, as many as the computer can take.
- **Whoever runs into a car tells the city**, and it stops for everybody. The city only believes it from less than 14 m away.
- **What drives there** (`flow.kind`): cars, motorcycles, some of them with a box for deliveries, white vans and lorries by day, the refuse lorry at night, now and then the police or a coach. No taxis: every one in town is a player's. City buses go where they fit and can go on for ever (`reach`), trolleys only under their wires, and both use the bus lanes, also those against the traffic. The map knows both for each street (`bus` and `wire` in `tools/build-map.mjs`). Motorcycles ride between the lanes to the front of a queue.
- **Buses and trolleys call at the stops** they come past, for 8 to 20 seconds (`call`, `nears` and `quays` in `src/game/flow.js`). Where the stops are is in `public/map/stops.json`, which the city reads as well, and each lane works out its own places from it: by the kerb only, with both ends of the bus out of junctions, crossings and tracks. A bus in another lane drives past, and so does a coach. They blink right to get in and left to get out, on the wire the same `blink` as for a turn. A second bus stands behind the first, a third drives on. One that has blinked for six seconds and is not let out goes as soon as nobody is beside it. The others wait behind it or go round it, and honking does not help.
- **«Ένα λεπτό μόνο»** (`halting` in `src/game/flow.js`): every two to four minutes somebody ahead of a driver stops at the kerb with the hazard lights on, half in the lane. Never by a junction, a crossing or a bus stop, never beside a bus lane, and never within 250 m of another one. The others go round it. Whoever finds no room to do that honks after twenty seconds. It goes when it hears three honks within eight seconds from less than 25 m behind, no matter whose, and otherwise after 40 to 90 seconds. On the wire, both indicators at once are the hazard lights, and `wheels()` in `server/city.ts` says who is honking. However long the horn is held down, that is one honk.
- **An old page and a new city** get on during a deploy: a kind that a page does not know is a van to it (`src/game/wire.js`).
- **The more there is to do, the thinner the traffic.** When a tick takes more than 38 ms on average, everybody gets fewer cars, a little at a time, down to a third (`spare` in `server/traffic.ts`). A late tick would be worse.
- **The scrap collector and the black saloon** are ordinary cars of the city (`src/game/errands.js`), so others see them too.
- **Closed streets** (`src/game/shut.js`): every day a street market, in another street each time, and on two days out of three a march. Which one and when follows from the city's clock, so nothing is sent. From `shut` on nobody drives in and those inside leave, at `set` it is empty and fills with people. Buses whose way goes through turn off before it, their stops in there are left out, and side streets that lead nowhere else are closed as well (`detour` in `flow.js`). Rides, new passengers and starting points keep away from it, and the map shows it with the reason. The streets are real ones and none has tram tracks in it.
- **Alcohol checks** (`src/game/check.js`): from 20:00 to 05:00 the police stand at seven of 25 places in the centre, at other ones every three hours. Which ones follows from the city's clock, so nothing is sent here either. The cars queue at the line and are let go one by one (`before` and `pass` in `flow.js`), faster when many wait. They wait behind a cab as well, unless it has not moved for 25 seconds, and buses are waved through. What the police say and do at a cab is drawn by its own page (`src/street/check.js`). There is no fine and nothing to press: whoever stops is let go within a few seconds, and whoever drives on hears a whistle.
- **Pedestrians and passengers stay with each page.** But a page tells the city who is on a crossing, and cars stop for them. So another driver may see a car stop at an empty crossing.

Measured between two browsers on one computer: the same cars at both, within 5 cm of each other 99% of the time while the computer keeps up, and back together a few tenths of a second after it stutters. With 20 drivers far apart there are up to 2,400 cars, and they need about a quarter of one processor: 15 to 20 ms for a tick, and up to 48 ms for the slowest in a hundred. With 40, half of them within 1.5 km of Syntagma, there are 3,600 cars, and it is about 40%, 30 to 38 ms and 55 to 80 ms.

## The radio

In Greek it is **ο ασύρματος**. «Ραδιόφωνο» is already the one with the music.

- **Off by default. While off, nothing mentions it:** not the explainer, the help, the keys, or the privacy page. Its code, texts and looks are one separate file (`src/game/wireless.js`) that is not even downloaded. `CITY_RADIO=1 npm run city` has it on at home.
- Hold `C`, or a button on a phone; `X` closes and opens it. **One speaks at a time**, for at most 15 seconds, like a real one. The server gives out the channel.
- **Sound goes over the same WebSocket.** The microphone code already delivers 16 kHz in pieces of 100 ms. `src/game/adpcm.js` brings it down to 8 kHz and 4 bits (ADPCM): 4 KB a second for each listener, the same in every browser, and it sounds like a cab radio. No WebRTC, no extra server. Delay about half a second. On an uneven line, the speaker's or the listener's, it grows to at most 1.3, so that nobody breaks up in the middle of a word (`Queue` in `src/game/adpcm.js`). The notes of a shift say how each one got through: `air` and `rough` in `lib/log.ts`.
- While somebody transmits, the game's own voices are silent, as they already are when talking to a passenger.
- **From the menu one can listen too** (`Ear` in `src/game/wireless.js`): a button, only there while the radio is on. It cannot speak, needs no microphone and takes no place in the queue: `listen` instead of `join`, at most 500 at a time (`EARS` in `server/index.ts`). Who then starts playing goes on listening in the queue. The page before the first shift and the privacy page say so. An admin hears it in the same way, on every page of `/admin` (`app/admin/(in)/listen.tsx`): who speaks, with a link to that driver on `/admin/city`, where they can be taken off the air.
- **Three ways to be rid of it:** choose «Χωρίς ασύρματο» before starting, switch it off at any time (the server then stops sending), or mute one driver.
- **No sound is ever kept.** Nor are the words, unless an admin has them checked (below). If three drivers mute the same one, that one is off the air for 10 minutes without anybody having to watch. An admin can take somebody off the air for a day, or switch the whole thing off, which works at once.
- **AI can check what is said** (`moderate` in `lib/settings.ts`, off by default, the switch is in `/admin/wireless`). It is not about swear words: only attacks on another player, hatred and extreme obscenity are a strike. When somebody lets go of the key the city hands their words to `lib/moderate.ts`:
  1. ElevenLabs writes them down (`scribe_v3`, $0.25 an hour), told that it is Greek, and with a list of what drivers often say (`OFTEN` in `lib/talk/referee.ts`), or a word or two in bad sound comes out as English.
  2. Jev says how likely each of the three is. Below 0.15 that is the end of it, and nearly everything is.
  3. Otherwise Claude Haiku decides, in doubt for the driver, with what others said just before. Its reason is for the admin.
  4. A sign covers most of the driver's screen until they put it away: which strike it was, and for what. Their cab stands at once and stays where it is meanwhile, so nobody crashes because of it. The third within 7 days takes them off the air for 7 days: they still hear it. What they say in the minute after a strike brings no second one. All these numbers are at the top of `lib/moderate.ts`, and what the two are asked is in `lib/talk/referee.ts`.

  It goes on behind the conversation, some seconds later: nothing that is said is ever held back. If one of them does not answer, nobody gets a strike, and the transcript says why.
- **The transcript is deleted after 48 hours** (`talks`), whether the check is on or not. Of a strike only who, when and what kind stay, until it no longer counts. It is in no copy of the database, in no export and in no log. An admin reads it in `/admin/wireless`, a line each: looks for words (accents and capitals do not matter, `lib/find.ts`), goes to a time, or opens what was said before and after a line or a strike. They take a strike back, or let somebody speak again. Claude does the same with `read_wireless`, `search_wireless`, `forgive_strike` and `silence_driver`, and tries out made-up lines with `try_moderation`.
- **Drivers know.** While it is on the page before the first word says so, and so does the privacy page. Whoever chose the radio before that reads it once, when they press the key, instead of speaking.

## Adverts on the car's radio

The one with the music. An admin uploads a recording in `/admin/radio`, says how often it plays and switches it on, or plays it at once by hand.

- **Everybody hears the same one at the same moment.** The page says when its radio is on (`dial`); one turned down to nothing is off, so nothing is played to it or counted. `server/adverts.ts` picks the advert and tells those pages 6 seconds before its first word, so that they can fetch it. Who turns the radio on in the middle hears the rest.
- **The page does the rest** (`src/game/onair.js`): the station goes down within a second, the advert plays, and the station comes back.
- **Between two that the clock starts are at least 3 minutes,** and nothing starts before some radio has been on for 20 seconds. If nobody listens nothing goes out, and nothing is counted.
- **Counted as heard** is what a page has played from the first word to the last, with nobody talking over it for more than a fifth of the time. `airings` has every time one went out, `hearings` who heard it whole. A new city server reads from there when each was last on.

## The black screen

Whoever plays for nothing and does not have to wait sees it only for as long as their street loads: «Πάμε στο ταξί σας…». One press leads from the menu to the street. There used to be two pages to read on the way, and about one in ten new players left there.

There is a page to read, with the licence and a button, for whoever comes out of the queue, and for whoever has a pass, the first time: it has their code and a look at the microphone.

The wireless has a page of its own. Nobody is on the air without having read it. A button next to the steering opens it, once the first passenger has paid:

> **ΣΤΟΝ ΑΕΡΑ**
>
> **Στον ασύρματο σας ακούνε αληθινοί άνθρωποι.**
>
> Όσο κρατάτε το C, **η φωνή σας μεταδίδεται ζωντανά** σε όλους τους οδηγούς της πόλης, σε όσους περιμένουν στην ουρά και σε όποιον τον ανοίξει από την αρχική σελίδα.
>
> Μην πείτε ονόματα, τηλέφωνα ή διευθύνσεις. Δεν ηχογραφούμε, αλλά δεν ξέρουμε ποιος ακούει. *While it is checked:* Όσα λέτε γράφονται σε κείμενο, τα ελέγχει AI για επιθέσεις και χυδαιότητες, και σβήνονται σε 48 ώρες.
>
> Όποιον δεν θέλετε να ακούτε τον βάζετε σε σίγαση. Τον ασύρματο τον κλείνετε εντελώς όποτε θέλετε, με το X.
>
> [ Με ασύρματο ]  [ Χωρίς ασύρματο ]

The answer is kept in the browser until the radio is switched on anew.

The waiting room is the same screen with the place, the ETA and a live map of the cabs. The radio can be listened to there, off until pressed. The 3D picture is not drawn behind it, to spare batteries, but it finishes loading.

## Admin

A tab «Πόλη»: licences (1 to 50; fewer than are driving throws nobody out), how many drive and wait, and who is driving, with a button that takes the licence away. The web asks the city for that with signed requests (`lib/city.ts`), which do not get in from outside. The same way «Ραδιόφωνο» asks how many radios are on, and has an advert played at once. With the radio come its switch, off by default, and a button that takes it from one driver, and «Ασύρματος», a page with the switch of the check, the strikes, who may not speak and the transcript; with the ETA, how good it was.

Below them the map: the paper one of the game (`src/ui/overview.js`) with every cab, its number, which way it drives, how fast and whether it has a passenger, and with the markets, the marches and the trams. Only the cabs are asked for, every two seconds while somebody looks (`/admin/cabs`): the city has them at hand, and the rest follows from its clock. A click anywhere lets an admin start a shift there, in another tab (`src/game/sent.js`). The place goes through the browser's storage and not in a link, which would soon be everybody's. For the city it is a driver like any other, with a licence or a code.

Whether the drivers talk to each other is on the first page (`talk` in `lib/events.ts`): how many different ones spoke, by day and by hour, how many of them on more than one day, and how many minutes had two or more in them. Nobody writes down what they say.

One new table, `settings (key, value)`. A change reaches the city server at once through Postgres `LISTEN`.

## Off Vercel

On 23 December 2026 `www.tarifas.cab` and `tarifas.cab` moved to the droplet. Vercel keeps only the DNS, with two A records. It deploys nothing that is pushed any more (`git.deploymentEnabled` in `vercel.json`), so its last copy of the game stays as it was on the 22nd.

- **The address stays www.tarifas.cab.** Money, stars and rank live in the browser, tied to the exact address, so nobody lost any. The bare name leads to www. `new.tarifas.cab` is out of use.
- **Not moved yet: the database at Neon,** with the shifts and stories of the first days, the friends' links and the questions as they were edited there. The droplet began with its own. `SESSION_SECRET` is another one too, so a player's old cookie is not known here, and old friends' links do not open.
- **Going back** means deleting the two A records: Vercel then answers again, with the game of the 22nd. What was played on the droplet in between would be missing there.
- **Still to do:** `tarifas-theta.vercel.app` still runs the old game.
- **Deploying** is "push": every minute the droplet asks GitHub for the newest commit of the branch in `/srv/branch`, which is `main`, and puts it online (`deploy/first-boot.sh`). It reads the repository with a key of its own that cannot write. Nobody outside holds a key to the server.

## Zero downtime

Web and city have two places each, blue and green (`deploy/compose.yaml`). `deploy/up.sh` starts the new version in the place that is free, next to the one that is online, and sends people there once it is healthy. A version that does not build, does not migrate or never gets healthy is not seen by anybody: `journalctl -u follow` says what was wrong, and the old one goes on.

- **Who is online stands in one line,** `/srv/game/deploy/caddy/now`: `import online <web> <the web before> <city>`. Caddy reads it as part of its configuration, and reading that again cuts nobody off.
- **The old web stays for an hour.** A page that was opened before the change still asks for its own code and its own map. The new web does not have them, says 404, and Caddy asks the old one.
- **Some of its files stay for a day.** On a busy evening the second version comes long before the hour is over, and takes the place of the old web. So `keep` in `deploy/up.sh` puts aside what an open page asks for late: the pieces of the map (`public/pieces`) and the code that comes when it is needed, like the page for paying. The names of these files say what is in them, so what did not change is there once: about 15 MB when all of the map changes, and next to nothing otherwise. They are in `/srv/game/deploy/caddy/kept`, and with less than 10 GB free nothing is kept.
- **The city is touched only when its files or `/srv/env` changed.** There is never more than one that hands out licences. The new one gets a copy first, to know the streets and to see whether everything fits. Then it asks for the real thing: from that moment the old one does nothing any more and tells every page to call again, and the new one goes on from there, with who drives, the queue in its order, and every car where it was. Lights follow from the time alone, and so does a tram that is not late. For four seconds nothing is handed out, so that the quickest page does not get what belongs to the first in line. Who only listens to the radio, from the menu, is called over as well. Who is speaking on it at that moment has to press again.
- **If the two do not understand each other** (`HAND` in `server/index.ts`, a field that is missing, a crash) people come back with their tickets, as after a restart, and the cars are new ones. A car whose street has changed on the map stays behind.

**The database changes while the old version is online,** and `up.sh back` leads to that version as well. So a migration may only add: a table, an index, a column that may be empty or has a default. What is no longer needed goes one deploy after the last version that used it, in a migration with the line `-- unused since: <commit>`. To rename something: add the new one, write both, read the new one, and drop the old one a deploy later. `npm test` looks out for it (`lib/migrations.test.ts`). A migration that has to wait for a table for more than five seconds gives up, and so does the deploy.

On the droplet, as root:

- `/srv/game/deploy/up.sh back` returns to the version before, in seconds and without building. Once more, and it is forward again. The next push goes online as usual, so put the mistake right there too. The database stays as it is.
- `rm /srv/tried && systemctl start follow` tries the newest commit once more: after a failure, or when `/srv/env` changed.
- `/srv/game/deploy/up.sh tidy` stops the old web before its hour is over.

`npm run watch -- --url https://www.tarifas.cab --drivers 0 --waiting 0 --secs 600` shows what visitors notice meanwhile: it asks for the page and its files all the time. Without the two zeros it also holds the lines of 20 people who drive and 8 who wait. That is for a copy on another machine: on the real site it would take everybody's licences.

**A rush of new visitors** costs more than those who drive: 50 drivers take a quarter of one processor, and every first visit from a phone 9 MB. The map is therefore compressed once, when the site is built (`tools/pack.mjs`), and not again for every visitor. That took a visit from 0.6 to 0.15 seconds of a processor, and with the pieces of the city and smaller photographs (`tools/photo-small.py`) from 13 to 9 MB. Since the streets, the famous buildings and the houses far away come in pieces as well (`tools/pieces.mjs`), only as somebody drives near, it is 7 MB.

**What can still interrupt somebody:** a new version of Caddy or Postgres, and a new `SITE_HOST`, restart those two. A crash is a crash: the city comes back within seconds, by tickets. A page that was opened two versions ago gets the big pieces of the city (`public/map/c`) as they are today, and after a day it no longer finds its code. And should the droplet have to build a version itself (see «Tests»), that takes both processors for a while. What is online goes before it (`--cpu-shares` in `deploy/up.sh`), but some pages then load slower, or stand still. Whoever connects in the very few milliseconds in which Caddy reads its configuration again may have to try twice.

## Tests

`.github/workflows/tests.yml` runs all of `npm test` and a full build for every pull request, and once more for what came out of the merge. It takes about two minutes, and `passed` sums it up. The droplet waits for it (`tested` in `deploy/up.sh`): one whose tests failed does not go online, and the version before goes on. If GitHub does not say anything for ten minutes it goes online without.

- **Building** takes both processors of the droplet for some minutes, and whoever was loading the game then often waited. So GitHub does it, in the same file (`image`), and the droplet fetches what has changed: mostly 20 MB. Whatever is in the image is public, like the repository, so the droplet first replaces the keys that `next build` made (`tools/keys.mjs`). If it does not come, the droplet builds it itself, as it did before.
- The next commit goes online as usual, so repair it there. When the commit was not to blame, run its failed tests again on GitHub: the droplet asks every few minutes, and puts it online once they have passed.
- Now and then Node itself dies on WebAssembly («Fatal error in», [nodejs/node#67556](https://github.com/nodejs/node/issues/67556)), and so do the tests that have a database. Then everything runs once more by itself. A test that fails gets no second chance.
- `UNTESTED=1 /srv/game/deploy/up.sh` puts a version online that fails them.
- The repository and its logs are public: no secrets there, and nothing from the real database.

## Copies of the database

Every night from 5:20 on `deploy/backup.sh` sends a copy to a bucket at DigitalOcean Spaces, in another city than the droplet. It then fetches it back, puts it into an empty Postgres and counts the rows of every table: only then it counts. One that failed is tried again every hour. The last 30 stay. `get_server` says when the last good one was, and both it and `get_city` speak up when that is more than 36 hours ago.

- **Without** the diary of every visit (`logs`), the recordings of the passengers (`spoken`, which are made again by themselves, for some credits at ElevenLabs), `box`, and what drivers said on the radio (`talks`), which is deleted after 48 hours. What is left is a few MB.
- **The key to the bucket** is in `/srv/backup/env`, which only `backup.sh` reads. Web and city know nothing of it.
- **Back to an earlier day:** `/srv/game/deploy/backup.sh restore 2026-12-25`, or without a day for the last one. It fetches the copy, puts it next to the database, stops web and city for a few seconds and changes one for the other. What was there before is then `tarifas_before`.
- **If the droplet is gone:** a new one with `deploy/first-boot.sh` as its user data, its key for reading the repository at GitHub, `/srv/env` and `/srv/backup/env` as they were, and the A records to the new address. Once the game is online: `backup.sh restore`. `/srv/env` is in none of the copies, because it has all the passwords. Keep it in a safe place: with another `SESSION_SECRET` nobody's cookie is known any more, and whoever has a pass has to type in the code again.

Tried on 24 December 2026 with a pretend bucket and a database of 1,200 players: a copy from before the last migration came back whole, and the migration ran on top of it. So did a wrong key, a copy that lacks rows and a day that does not exist: each says so, and changes nothing.

## Order of work

`main` and the droplet's branch are the same since the switch.

1. **The old address** sends people on. Goes to `main` at once.
2. **City server and robots. Done.** `npm run city`, and `npm run robots -- --n 120`: pretend drivers who follow the roads, so that one person can test a full city. With 20 driving and 100 waiting, a restart lost nobody and moved nobody back in the queue; the server used 4% of one processor and 90 MB. Without a `DATABASE_URL` the city runs with 20 licences and no radio.
3. **The droplet**, with `new.tarifas.cab`. Early, because nothing can go online without it. `deploy/` is ready and was tried in full on another machine: a new page leaves the city alone, and restarting the city lost none of 40 robots. Since then neither of them stops for a new version. *Done when today's game runs there with voice.*
4. **Seeing each other. Done.** Shared clock, starting points, cabs in the traffic pools, collisions, the paper map. Between two real browsers on one computer the other cab is drawn 0.1 s late and within 5 cm of an even movement 95% of the time. When the city is restarted a shift goes on without the others, and has them back after a few seconds.
   - *Not tried yet:* real phones, a slow mobile connection, two cars that ram each other at speed.
5. **Licences, queue, black screen, admin tab. Done.** *Done when the 21st player waits, gets in, and an idle one is replaced.*
6. **The switch** to the droplet. Everything above has to be right first; what follows does not.
7. **ETA. Done**, but silent until there are 200 past shifts: until then people see their place in the queue. *Done when it is right 6 times out of 10 in the simulation, with shifts drawn from our own data.*
8. **The radio. Done**, and off. With it off, a search of everything the browser receives finds its name nowhere. Not tried yet: real microphones, phones, and more than two people.

9. **The same traffic for everybody. Done.** Not tried yet: a slow mobile connection, and more than two real pages at once.

**Not now:** shared pedestrians, notifications when it is your turn, nicknames and a leaderboard.

## What could go wrong

- **There is no way back to playing alone.** If multiplayer has a bad evening, so has the game. That is why robots fill the city before people do.
- **An empty city is sadder than no city.** With 3 players nobody meets. The menu keeps quiet about the others below 3, as now, and new drivers start near somebody.
- **A full evening can mean a long wait.** With no limit on shifts, 20 people who play for an hour hold the city for an hour. The ETA says so honestly. If it happens often, raise the licences.
- **Money.** 20 cabs at one answer a minute use up the 5000 answers of the day in four hours, and 50 in less than two. Look at the real rate after the first evening and set the licences by it.
- **Strangers talking live**, some of them children. That is why the radio is off, unrecorded and easy to leave, and why AI can check it. The privacy page has its part about it, shown only while it is on.
- **We look after the server now.** Updates install themselves, and something outside checks every minute that the game answers. How full memory and disk are, and how busy the processors, the city server notes every minute: `get_server`, one of the tools for Claude, tells it, and says so when something runs short. It also notes how it copes itself: its memory, how much of the time it is at work, and the longest moment in which the other cars stood still. The same goes for the credits at ElevenLabs, which it asks for every quarter of an hour (`lib/credits.ts`): with none left nobody gets an answer and nothing can be bought.
