# The airport of Athens, the motorways and the toll stations

What was built after what. The road to the airport is the fourth part of the map (`public/attica`, see README.md); these tools work on it once it is built.

## In which order

    node tools/motorway.mjs && node tools/motorway-signs.mjs && node tools/tolls.mjs
    node tools/cleared.mjs && node tools/forecourt.mjs && node tools/apron.mjs && node tools/swift.mjs
    node tools/more.mjs && node tools/poles.mjs && node tools/cleared.mjs
    node tools/avenues.mjs && node tools/turn-signs.mjs && node tools/pieces.mjs

`forecourt` works once on a map: for a second run take `public/attica` from before it. The others may run as often as one likes.

## The two roads before the terminal

`src/cities/athens/forecourt-plan.js` has every measure, along the front (u) and away from it (v). Drawn by `forecourt.js` beside it and by `tools/venizelos.mjs` (terminal, station, hotel, tower).

| Part | After |
| --- | --- |
| The front, doors, zebras, barriers, bus stops | OpenStreetMap |
| Departures: lanes, the cab lane with «ΤΑΞΙ», bays beside the island and bays with numbers, the path with a walking man, concrete cubes, planters with olive trees, lamps with two arms, blue boards with the number of the entrance | Photographs of 2018, 2020 and 2025 |
| Arrivals: two rows of cabs, one lane to pass, the outer road with two lanes, pillars, the light under the deck | Photographs of 2018 and 2020 |
| The porches of beige stone, the grey blocks over them, the tower's head | The same, and «New Athens International Airport (mars 2001)» for the roof |
| The mark over the second entrance | «Athens International Airport in 2020.03.jpg» |
| Station and footbridge to the hotel | «Athens airport Metro station.jpg», «Athens International Airport footbridge and hotel.jpg» |
| Car parks, apron, taxiways | OpenStreetMap; which stand has an aeroplane and how full a car park is, is made up |

The photographs are on Wikimedia Commons: «Athens International Airport in 2020.01.jpg», «.03» and «.05» (CC BY-SA 4.0), «20181017 athens airport» and others of July to October 2018 (CC0), «20140419 athens airport» (CC BY-SA 3.0), «Aéroport Athènes Elefthérios Venizélos - Spata-Artémis» of March 2022 (CC BY-SA 4.0). Along the motorways: Panoramax, 2020 to 2023 (CC BY-SA 4.0). Nothing of them is in the game, which only has shapes measured against them. The mark belongs to the airport.

**Not seen on any photograph:** the barriers themselves. Where they stand is OpenStreetMap's, what they look like is the usual kind.

## The barriers

Ten minutes are free, from the 11th to the 20th it is 5 €, then 1 € a minute: [the airport's page](https://www.aia.gr/en/traveller/transportation-airport/drop-off-pick-up). One stops for a moment at the machine on the way in and at the bar on the way out. `src/game/barriers.js` has the rules, `src/street/barriers.js` the bars. Other cars have their ticket before they come, so that no queue grows there. The game leaves out that only two stays a day are free.

## Fares

- Airport and centre (inside the Δακτύλιος), both ways: 50 € from 05:00 to 24:00, 65 € from 00:00 to 05:00, by the hour of arrival ([ΦΕΚ Β΄ 5674/18.9.2026](https://www.taxheaven.gr/circulars/55396/147620-16-09-2026), [the airport's page](https://www.aia.gr/el/traveller/prosvash-sto-aerodromio/idiotika-mesa-metaforas)).
- Anywhere else, Piraeus too: the meter and 4 €. There is no such price for Piraeus.
- `src/game/air.js`.

## The toll stations

- 2.60 € for a car since 1 January 2027, the same at every station, paid once on the way in.
- The passenger pays it on top of the fare: law 4070/2012, [article 105, 3](https://www.taxheaven.gr/law/4070/2012/arthro/105). The driver pays at the bar and gets it back with the receipt.
- In the one price of the airport it is included. That is our reading: the airport says that this price has every extra in it, and neither text names tolls there.
- Without a passenger, or with a friend, the driver pays.
- The left half of the lanes is for those with a transponder: below 43 km/h the bar opens by itself. In the others one stops for a moment.
