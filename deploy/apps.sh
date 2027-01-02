#!/bin/bash
# Puts online what our own apps on a computer fetch to play the game as the site has it: deploy/caddy/apps. Only where there is a file $SRV/apps.
# up.sh starts it after each release and nobody waits for it: GitHub makes this only when the release is through (.github/workflows/for-apps.yml). Without it, or if anything here fails, the apps play on with what they have.
# To switch it off: rm $SRV/apps and run this once. `anew` fetches once more what is there already: after `up.sh back`, when the apps are to go back as well (docs/apps.md)
set -euo pipefail
cd "$(dirname "$0")/.."
SRV=${SRV:-/srv} IMAGE=ghcr.io/christosporios/tarifas-apps AT=deploy/caddy/apps OURS=deploy/caddy/ours/apps
exec 8> "$SRV/.apps.lock" # one at a time, and never with the lock of a release: that would have to wait for GitHub
flock 8
again() { docker exec tarifas-caddy-1 caddy reload --config /etc/caddy/Caddyfile; }
# A fault in the part for the apps would be one in all of it, and Caddy could not start again. So first it reads a copy
reads() { docker exec -i tarifas-caddy-1 sh -c 'rm -rf /tmp/apps; mkdir -p /tmp/apps/ours && cd /etc/caddy && for f in Caddyfile now more far many; do [ ! -e "$f" ] || cp -r "$f" /tmp/apps/ || exit 1; done; cat > /tmp/apps/ours/apps && caddy validate --adapter caddyfile --config /tmp/apps/Caddyfile' < deploy/apps.caddy; }
if [ ! -e "$SRV/apps" ]; then
  [ ! -e "$OURS" ] || { rm "$OURS"; again; }
  rm -rf "$AT"
  exit 0
fi
online() { local web; read -r _ _ web _ < deploy/caddy/now; docker inspect -f '{{.Config.Image}}' "tarifas-$web-1" | cut -d: -f2; }
clean() { [ -z "${id:-}" ] || { docker rm "$id" > /dev/null; docker rmi "$IMAGE:$web" > /dev/null; rm -rf "$AT/new"; id=; }; }
newer() { [ "$(online)" = "$web" ] || { clean; exec deploy/apps.sh; }; } # the newest one counts
trap clean EXIT
web=$(online)
mkdir -p "$AT/lists" "$AT/native" "$AT/native-pics"
[ "${1:-}" != anew ] || rm -f "$AT/lists/$web"
if [ ! -f "$AT/lists/$web" ]; then
  [ "$(df --output=avail -m . | tail -n 1)" -ge "${ROOM:-10000}" ] || { echo "the disk is getting full: the apps stay with what they have"; exit 1; }
  docker images -q "$IMAGE" | xargs -r docker rmi -f > /dev/null # of one that was cut short
  n=0; until docker pull -q "$IMAGE:$web" > /dev/null 2>&1; do
    n=$((n + 1)); [ $n -lt "${TRIES:-40}" ] || { echo "nothing for the apps of $web"; exit 0; }
    sleep "${PAUSE:-30}"
    newer
  done
  id=$(docker create "$IMAGE:$web" none)
  rm -rf "$AT/new"; docker cp "$id:/apps" "$AT/new" > /dev/null
  grep -qF "\\\"web\\\":\\\"$web\\\"" "$AT/new/native.json" || { echo "what is called $web is of another release"; exit 1; } # the list stands in there as text
  find "$AT/new" -type f -exec touch {} +
  cp -alf "$AT/new/native/." "$AT/native/"; cp -alf "$AT/new/native-pics/." "$AT/native-pics/" # a new link in place of the old one, so nobody ever reads half a file
  mv "$AT/new/native.json" "$AT/lists/$web"
fi
newer
cp "$AT/lists/$web" "$AT/native.json.new"; mv "$AT/native.json.new" "$AT/native.json"
[ -z "${id:-}" ] || find "$AT/lists" "$AT/native" "$AT/native-pics" -type f -mmin +1440 -delete # an app may be in the middle of the version before, and `up.sh back` may want it: a day
if ! cmp -s deploy/apps.caddy "$OURS"; then
  reads > "$AT/said" 2>&1 || { echo "Caddy does not take the part for the apps, and nothing is changed: $(tail -n 1 "$AT/said")"; exit 1; }
  mkdir -p "${OURS%/*}"; cp deploy/apps.caddy "$OURS"
  again || { rm "$OURS"; again; exit 1; }
fi
echo "for the apps: $web"
