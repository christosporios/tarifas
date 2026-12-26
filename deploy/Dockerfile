# syntax=docker/dockerfile:1
# One image for the web and the city: they share lib/ and node_modules.
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
# the map changes less often than the rest: it is compressed anew only when it has
COPY tools/pack.mjs tools/
COPY public/map public/map
RUN node tools/pack.mjs
COPY public/levels public/levels
RUN node tools/pack.mjs levels
COPY public/south public/south
RUN node tools/pack.mjs south
COPY public/cars public/cars
RUN node tools/pack.mjs cars
COPY public/thessaloniki/map public/thessaloniki/map
RUN node tools/pack.mjs thessaloniki/map
COPY public/heraklion/map public/heraklion/map
RUN node tools/pack.mjs heraklion/map
# and so does everything big: what has not changed the droplet does not fetch again
COPY --exclude=thessaloniki/map --exclude=heraklion/map --exclude=cars public public
COPY --exclude=public . .
# the pieces of the map that a page loads. They depend on the code as well, so they are cut every time
RUN node tools/pieces.mjs all && node tools/pack.mjs pieces && node tools/pack.mjs towns
ARG SITE_URL BUILD_SHA
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# Next names the actions behind the buttons of /admin after this key. With a new one for each version, no button worked any more on a page that had been opened before.
# So all versions are built with the same one, which is no secret, and get another before anybody uses it: tools/keys.mjs
RUN NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= SITE_URL=$SITE_URL BUILD_SHA=$BUILD_SHA npx next build && node tools/keys.mjs && rm -rf .next/cache
USER node
