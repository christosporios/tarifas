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
# and so does everything big: what has not changed the droplet does not fetch again
COPY public public
COPY --exclude=public . .
# the pieces of the map that a page loads. They depend on the code as well, so they are cut every time
RUN node tools/pieces.mjs && node tools/pack.mjs pieces
ARG SITE_URL BUILD_SHA
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN SITE_URL=$SITE_URL BUILD_SHA=$BUILD_SHA npx next build && rm -rf .next/cache
USER node
