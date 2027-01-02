# The airport of Athens, the motorways and the toll stations

What was built after what. The road to the airport is the fourth part of the map (`public/attica`, see README.md); these tools work on it once it is built.

## In which order

    node tools/evenly.mjs && node tools/merges.mjs && node tools/deeper.mjs && node tools/plazas.mjs && node tools/redeck.mjs
    node tools/motorway.mjs && node tools/motorway-signs.mjs && node tools/tolls.mjs && node tools/stones.mjs
    node tools/cleared.mjs && node tools/forecourt.mjs && node tools/fields.mjs && node tools/apron.mjs && node tools/bare.mjs && node tools/swift.mjs
    node tools/more.mjs && node tools/promenade.mjs && node tools/dividers.mjs && node tools/suburbs.mjs && node tools/aside.mjs && node tools/trimmed.mjs && node tools/poles.mjs && node tools/cleared.mjs && node tools/rehang.mjs && node tools/uplights.mjs && node tools/middles.mjs
    node tools/avenues.mjs && node tools/turn-signs.mjs && node tools/ballast.mjs && node tools/fastlines.mjs && node tools/hillside.mjs && node tools/roadside.mjs && node tools/pieces.mjs

`evenly`, `merges`, `deeper`, `plazas` and `forecourt` work once on a map: for a second run take `public/attica` from before them. The others may run as often as one likes.

## The two roads before the terminal

`src/cities/athens/forecourt-plan.js` has every measure, along the front (u) and away from it (v). Drawn by `forecourt.js` beside it and by `tools/venizelos.mjs` (terminal, station, hotel, tower).

| Part | After |
| --- | --- |
| The front, doors, zebras, barriers, bus stops | OpenStreetMap |
| Departures: lanes, the cab lane with «ΤΑΞΙ», bays beside the island and bays with numbers, the path with a walking man, concrete cubes, planters with olive trees, lamps with two arms, blue boards with the number of the entrance | Photographs of 2018, 2020 and 2025 |
| Arrivals: two rows of cabs, one lane to pass, the outer road with two lanes, pillars, the light under the deck | Photographs of 2018 and 2020 |
| The porches of beige stone, the grey blocks over them, the tower's head | The same, and «New Athens International Airport (mars 2001)» for the roof |
| The mark over the second entrance | «Athens International Airport in 2020.03.jpg» |
| The barriers, with their price boards, cabinets and ticket columns; the white ceiling and the round columns below | [The airport's own page](https://www.aia.gr/el/traveler/access-and-transportation/pickup-dropoff/), photographs of 2026: looked at, not copied |
| Station, with both tubes | OpenStreetMap for the platforms, the hall and the tubes; «Athens airport Metro station.jpg», «Athens airport control tower», «Athens International Airport footbridge and hotel.jpg» |
| Car parks, apron, taxiways | OpenStreetMap; which stand has an aeroplane is made up. Car parks are 93 % full, after photographs from the air of 2013 to 2022 |

The photographs are on Wikimedia Commons: «Athens International Airport in 2020.01.jpg», «.03» and «.05» (CC BY-SA 4.0), «20181017 athens airport» and others of July to October 2018 (CC0), «20140419 athens airport» (CC BY-SA 3.0), «Aéroport Athènes Elefthérios Venizélos - Spata-Artémis» of March 2022 (CC BY-SA 4.0). Along the motorways: Panoramax, 2020 to 2023 (CC BY-SA 4.0). Nothing of them is in the game, which only has shapes measured against them. The mark belongs to the airport.

## What is not there

`tools/bare.mjs` takes out the plane trees and the cars at the kerb that every street of the map gets. On the grounds and along the road from Κορωπί only the trees and hedges of OpenStreetMap stay, and cars only in car parks and in the bays before the terminal.

The map ends in the middle of runway 03R. `tools/fields.mjs` lays grass as far as the ground goes, and the runway on it; its last 1,200 m are not there.

## The aeroplanes

One lands and one takes off on 03R every 160 seconds, by the clock on the wall, so that all players see the same ones: src/game/flights.js says where each is, src/street/flights.js draws them. The place of the runway is that of [the chart](https://skyvector.com/airport/LGAV/Athens-Eleftherios-Venizelos-Airport). Two meshes and one batch of points, and nothing at all for whoever is more than 9 km away. The liveries are no company's.

## The rank

Arrivals have a road for cabs and buses alone, between two pavements. Players stand in the row by the kerb (`RANK` in forecourt-plan.js, a rank like any other; whoever is among the first five gets asked), the game's own cabs in the row beside it (`CABS`, src/street/ranks.js): the first leaves every half a minute, the others move up. Each floor has a bar for cabs alone, without a ticket.

## The barriers

Ten minutes are free, from the 11th to the 20th it is 5 €, then 1 € a minute: [the airport's page](https://www.aia.gr/en/traveller/transportation-airport/drop-off-pick-up). One stops for a moment at the machine on the way in and at the bar on the way out. `src/game/barriers.js` has the rules, `src/street/barriers.js` the bars. Other cars have their ticket before they come, so that no queue grows there. The game leaves out that only two stays a day are free.

## Fares

- Airport and centre (inside the Δακτύλιος), both ways: 50 € from 05:00 to 24:00, 65 € from 00:00 to 05:00, by the hour of arrival ([ΦΕΚ Β΄ 5674/18.9.2026](https://www.taxheaven.gr/circulars/55396/147620-16-09-2026), [the airport's page](https://www.aia.gr/el/traveller/prosvash-sto-aerodromio/idiotika-mesa-metaforas)).
- Anywhere else, Piraeus too: the meter and 4 €. There is no such price for Piraeus.
- `src/game/air.js`.

## The motorways

- **How steep:** `tools/evenly.mjs`. A motorway climbs 5.5 in a hundred at most and its slip roads 8, wherever crossings, rails and junctions leave room for it. Before, 3 km of them climbed more than 10, and up to 22.
- **Speed-up and slow-down lanes:** `tools/merges.mjs` bends the last metres of a slip road to where its lane goes on beside the motorway, and lets it leave the motorway as slowly as on the photographs from the air: after some 60 m it is 6.5 cm further away with every metre. The lanes lie in the middle of their road, and where a lane begins or ends the others go straight on.
- **Paint and lamps:** `tools/fastlines.mjs` paints every line of these roads again, on bridges and in tunnels too: chevrons between two roads that part or meet, short wide lines beside an extra lane, slanted bars behind the nose (`tools/gores.mjs` says where). It also places all lamps again. What stood on a lane moves or goes: `src/cities/athens/fastlanes.test.js`.
- **Measured from the air:** lanes, tapers and paint were compared with the aerial photographs of Esri World Imagery. We only looked at them; nothing of them is in the game.
- **Exits:** a green drum and a board «ΕΞΟΔΟΣ EXIT» behind the chevrons (`NOSES` of `tools/motorway-signs.mjs`), after night photographs of Αττική Οδός on Wikimedia Commons.
- **Petrol:** the service area at Μεσόγεια has our station on both sides (`PLACED` in `tools/cities/athens-fuel.mjs`).
- **Passengers:** nobody waits or wants to go to a place beside a motorway, and near the airport only at the cab rank.
- **Walls:** between Μεταμόρφωση and Γέρακας Αττική Οδός has concrete with glass on it on both sides (`TRENCH` in `tools/motorway.mjs`). In reality the road lies lower than the town there; ours is level with it. The ring road of Υμηττός has concrete between its two directions.
- **Slip roads** move over by 9 m at most and by 13 cm in each metre (`MOST` and `STEER` in `tools/merges.mjs`). Without that 47 of them ran in loops, at the ring of Κηφισίας too; `fastlanes.test.js` looks for that.
- **The slopes** within 170 m of the Hymettus ring road carry pines and dry scrub (`tools/hillside.mjs`, once for each new map).
- **The railway** in the middle lies on grey stones, without grass or bushes (`tools/ballast.mjs`).
- **Under Υμηττός** the road stays at least 6.3 m under the ground from one mouth of a tunnel to the other, and climbs 6 in a hundred at most (`tools/deeper.mjs`). Before, three tunnels came back to the surface halfway.
- **Roofs:** `tools/attica-tunnels.json` has the tunnels of OpenStreetMap, and whoever makes a deck again asks it (`tools/roofs.mjs`).
- **Tunnels:** no photograph from inside was found, so walls and lamps are those of the other tunnels of Athens.

## The toll stations

- 2.60 € for a car since 1 January 2027, the same at every station, paid once on the way in.
- The passenger pays it on top of the fare: law 4070/2012, [article 105, 3](https://www.taxheaven.gr/law/4070/2012/arthro/105). The driver pays at the bar and gets it back with the receipt.
- In the one price of the airport it is included. That is our reading: the airport says that this price has every extra in it, and neither text names tolls there.
- Without a passenger, or with a friend, the driver pays.
- The road opens up into as many lanes as OpenStreetMap has booths, up to 15 (`tools/plazas.mjs`). The operator counts 39 stations with 195 lanes (https://www.naodos.gr/en/diodia-e-pass/tolls/). The first third of the lanes, on the left, is for the e-PASS alone and always open. A driver buys one in the garage for 10 euros (`src/game/bought.js`), and nine in ten of the other cars have none (`WITH` in `src/game/tolls.js`). Which are open follows from the hour and changes every 50 seconds, with a green arrow or a red cross over each lane, so that there is a short queue and no long one (`src/game/tolls.js`).
- The left third of the lanes is for those with a transponder: below 43 km/h the bar opens by itself. In the others one stops for a moment.

`tools/roadside.mjs` takes away what stands at the edge of a motorway as if it were a street: bus stops, kiosks, benches, tubs, bins, scooters, cars. On its side roads one parked car in seven stays. It does the same along Κηφισός in the sheets of the centre and the south.

## Who rides there, and who sits at the tolls

- One passenger in 20 from the street and one in 15 from a rank goes to the airport (`FLYING` in `src/game/fares.js`), but nobody with a beginner. Each of them, and everybody who has just landed, has a journey that is settled as they get in: city, reason, time and luggage (`src/game/trips.js`). Claude reads it with the line about the ride. An hour of the city is 150 seconds, so a plane leaves many of its hours after the cab sets out.
- In each open booth where one pays by hand somebody sits, waves and says a line from `src/game/cashiers.js`, which also has the boards over the lanes. They are recorded by themselves after the first release that has them (`lib/prompts.ts`), and until then only read.
- Nobody waits near a motorway or where no houses are, and nobody waves at a cab on one: `src/game/motorways.js`.
