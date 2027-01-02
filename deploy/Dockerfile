# syntax=docker/dockerfile:1
# One image for the web and the city: they share lib/ and node_modules.
FROM node:24-slim AS node
WORKDIR /app

# The map is compressed for minutes, and most versions change little of it or nothing. So each folder is by itself: what has not changed GitHub takes from its last image, and the droplet does not fetch again.
# --link: a layer is the same one whatever lies beneath it
FROM node AS pack
COPY tools/pack.mjs tools/
FROM pack AS map
COPY public/map public/map
RUN node tools/pack.mjs
FROM pack AS levels
COPY public/levels public/levels
RUN node tools/pack.mjs levels
FROM pack AS south
COPY public/south public/south
RUN node tools/pack.mjs south
FROM pack AS dytika
COPY public/dytika public/dytika
RUN node tools/pack.mjs dytika
FROM pack AS attica
COPY public/attica public/attica
RUN node tools/pack.mjs attica
FROM pack AS cars
COPY public/cars public/cars
RUN node tools/pack.mjs cars
FROM pack AS thessaloniki
COPY public/thessaloniki/map public/thessaloniki/map
RUN node tools/pack.mjs thessaloniki/map
FROM pack AS patra
COPY public/patra/map public/patra/map
RUN node tools/pack.mjs patra/map
FROM pack AS larissa
COPY public/larissa/map public/larissa/map
RUN node tools/pack.mjs larissa/map

FROM pack AS volos
COPY public/volos/map public/volos/map
RUN node tools/pack.mjs volos/map

FROM pack AS london
COPY public/london/map public/london/map
RUN node tools/pack.mjs london/map

# The packages depend on what package.json says about them, and not on its scripts, which change more often
FROM node AS wanted
COPY package.json package-lock.json ./
RUN node -e "const fs = require('fs'), { scripts, ...rest } = JSON.parse(fs.readFileSync('package.json')); fs.mkdirSync('/wanted'); fs.writeFileSync('/wanted/package.json', JSON.stringify(rest)); fs.copyFileSync('package-lock.json', '/wanted/package-lock.json')"
FROM node AS packages
COPY --from=wanted /wanted ./
RUN npm ci --no-audit --no-fund

FROM node
COPY --link --from=packages /app/node_modules node_modules
COPY --link --from=map /app/public public
COPY --link --from=levels /app/public public
COPY --link --from=south /app/public public
COPY --link --from=dytika /app/public public
COPY --link --from=attica /app/public public
COPY --link --from=cars /app/public public
COPY --link --from=thessaloniki /app/public public
COPY --link --from=patra /app/public public
COPY --link --from=larissa /app/public public
COPY --link --from=volos /app/public public
COPY --link --from=london /app/public public
# and so does everything big. What the passengers say is by far the largest part of the rest, and seldom changes
COPY --link public/voices public/voices
COPY --link public/spoken public/spoken
COPY --link --exclude=map --exclude=levels --exclude=south --exclude=dytika --exclude=attica --exclude=cars --exclude=thessaloniki/map --exclude=patra/map --exclude=larissa/map --exclude=volos/map --exclude=london/map --exclude=voices --exclude=spoken public public
COPY --exclude=public . .
# the pieces of the map that a page loads. They depend on the code as well, so they are cut every time
# mapver: which map this is, for the city servers and the database. Beside the packing, which takes longer, and no release fails with it
RUN node tools/pieces.mjs all && { { node tools/mapver.mjs || rm -f public/maps.json; } & node tools/pack.mjs pieces && node tools/pack.mjs towns; ok=$?; wait; exit $ok; }
ARG SITE_URL BUILD_SHA
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# Next names the actions behind the buttons of /admin after this key. With a new one for each version, no button worked any more on a page that had been opened before.
# So all versions are built with the same one, which is no secret, and get another before anybody uses it: tools/keys.mjs
RUN NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= SITE_URL=$SITE_URL BUILD_SHA=$BUILD_SHA npx next build && node tools/pack.mjs code && node tools/keys.mjs && rm -rf .next/cache
# under another name, because next.config.ts goes by BUILD_SHA and must not find it a second time when the pages are served
ENV COMMIT=$BUILD_SHA
USER node
