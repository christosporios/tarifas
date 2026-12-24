#!/bin/bash
# Puts this checkout online, next to what is there, and nobody notices. The droplet runs it for every new commit (`follow`, in deploy/first-boot.sh).
#   deploy/up.sh        builds it, starts it, and sends everybody there once it is healthy. Until then, and if it never is, the old one goes on
#   deploy/up.sh back   goes back to what was online before. Once more, and it is forward again
#   deploy/up.sh tidy   stops what is not online. Comes by itself an hour after a change: until then open pages still get their files from it
# How it went: http://<address>/ until the game has port 80, and always `journalctl -u follow`.
set -Eeuo pipefail
cd "$(dirname "$0")/.."
export SRV=${SRV:-/srv} COMPOSE_IGNORE_ORPHANS=1
say() { echo "$*"; echo "$(date -u +%H:%M:%S) $*" >> "$SRV/hello/index.html"; }
trap 'say "failed at line $LINENO, called from ${BASH_LINENO[*]}"' ERR
{ : >&9; } 2> /dev/null || exec 9> "$SRV/.lock" # one at a time. `follow` has it already, and we have it from there
flock 9

# Written once. The keys for the conversations and ADMIN_PASSWORD are added by hand: see .env.example
if [ ! -f "$SRV/env" ]; then
  (umask 077; printf 'SITE_URL=https://new.tarifas.cab\nDB_PASSWORD=%s\nSESSION_SECRET=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 32)" > "$SRV/env")
fi
# The game moves from new. to www. by itself, with the first commit after www. points to this machine. Not on the way back: that version was built for the address it had
WWW=$(getent ahostsv4 www.tarifas.cab | awk 'NR == 1 { print $1 }' || true)
if [ $# = 0 ] && grep -qx 'SITE_URL=https://new.tarifas.cab' "$SRV/env" && [ -n "$WWW" ] && [[ " $(hostname -I) " == *" $WWW "* ]]; then
  sed -i 's#^SITE_URL=.*#SITE_URL=https://www.tarifas.cab#' "$SRV/env"
  say "the address is www.tarifas.cab now"
fi
SITE_URL=$(sed -n 's/^SITE_URL=//p' "$SRV/env")
export SITE_HOST="${SITE_URL#https://}"
[ "$SITE_HOST" != www.tarifas.cab ] || SITE_HOST=http://new.tarifas.cab # caddy/Caddyfile has www by name. The other one is out of use: no certificate for it

# Who is online stands in one line, which Caddy reads as well: «import online <web> <the web before> <city>». `web` and `city` are from before there were two of each.
NOW=deploy/caddy/now
online() { cat $NOW; }
write() { echo "$1" > $NOW.new; mv $NOW.new $NOW; }
other() { if [ "$1" = "$2-blue" ]; then echo "$2-green"; else echo "$2-blue"; fi; }
dc() { docker compose --env-file "$SRV/env" -f deploy/compose.yaml "$@"; }
box() { docker inspect -f "{{.$2}}" "tarifas-$1-1" 2> /dev/null || true; }
version() { box "$1" Config.Image | cut -d: -f2; } # what stands there, running or not
runs() { [ "$(box "$1" State.Running)" = true ]; }
if [ ! -f $NOW ] || { runs web && ! runs "$(cut -d' ' -f3 $NOW)"; }; then write "import online web web city"; fi # the first time, or once more after a while without all this. At once: Caddy could not start without
caddy() {
  dc up -d --wait caddy
  # It opens another door when it reads its configuration again. Whoever stands at the old one at that moment is let in at the new one, and not turned away
  nsenter -t "$(box caddy State.Pid)" -n sysctl -qw net.ipv4.tcp_migrate_req=1 || true
  for _ in 1 2 3 4 5; do dc exec -T caddy caddy reload --config /etc/caddy/Caddyfile && return; sleep 1; done
  return 1
}
# Tells a city that it is the one from now on. It takes over from the one before, and answers when it has. If it has long been the one nothing happens. With /alone: there is none before it any more
begin() { dc exec -T "$1" node -e "fetch('http://localhost:5181/city/begin${2:-}', { method: 'POST', signal: AbortSignal.timeout(20000) }).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"; }

tidy() {
  local web city name
  read -r _ _ web _ city < <(online)
  for name in $(docker ps --format '{{.Names}}' | grep -E '^tarifas-(web|city)-((blue|green)-)?1$'); do
    [ "$name" = "tarifas-$web-1" ] || [ "$name" = "tarifas-$city-1" ] || docker stop -t 60 "$name" > /dev/null # whoever is still fetching something from it gets the rest
  done
  docker rm tarifas-web-1 tarifas-city-1 > /dev/null 2>&1 || true # from before there were two of each. What runs stays
}

# Something went wrong, or somebody stopped us: as it was.
undo() {
  trap - ERR
  set +e
  if [ -n "$moved" ]; then docker stop "tarifas-$city1-1"; docker restart "tarifas-$city0-1"; fi > /dev/null # it may have handed over already: then people come back with their tickets
  if [ -n "$was" ]; then write "$was"; caddy; fi
  tidy
  say "not changed: still $(version "$web0"), city $(version "$city0")"
}

# Starts another web, and another city if that is not the same, and moves everybody over.
change() { # <version of the web> <version of the city>
  local web=$1 city=$2 new from=''
  read -r _ _ web0 _ city0 < <(online)
  was='' moved=''
  if [ "$web0" != web ]; then caddy; begin "$city0" || true; fi # the last run may have been cut short: first what it had decided
  web1=$(other "$web0" web) city1=$city0
  if [ "$(version "$city0")" != "$city" ] || ! runs "$city0"; then city1=$(other "$city0" city); fi
  tidy
  trap undo EXIT

  new=("$web1")
  if [ "$city1" != "$city0" ]; then new+=("$city1"); fi
  if runs "$city0"; then from=http://$city0:5181; fi
  WEB=$web CITY=$city CITY_FROM=$from dc up -d --no-deps --force-recreate --wait --wait-timeout 180 "${new[@]}"

  systemctl disable --now hello 2> /dev/null || true # it has port 80
  was=$(online)
  write "import online $web1 $web0 $city1"
  caddy
  if [ "$city1" != "$city0" ]; then
    moved=1
    # One from before all this cannot hand over. It has to stop first, and people come back with their tickets
    if [ "$city0" = city ] || ! begin "$city1"; then docker stop "tarifas-$city0-1" > /dev/null; begin "$city1" /alone; fi
  fi
  trap - EXIT

  # where `back` leads. A city from before all this could not take over from this one: there it stays
  if [ -n "$(version "$web0")" ] && [ "$(version "$web0")" != "$web" ]; then
    if [ "$city0" = city ]; then echo "$(version "$web0") $city"; else echo "$(version "$web0") $(version "$city0")"; fi > "$SRV/before"
  fi
  if [ "$city1" != "$city0" ] && runs "$city0"; then docker stop "tarifas-$city0-1" > /dev/null; fi
  systemctl stop tarifas-tidy.timer tarifas-tidy.service 2> /dev/null || true
  systemd-run --quiet --collect --unit=tarifas-tidy --on-active="${STAY:-1h}" --setenv=SRV="$SRV" "$PWD/deploy/up.sh" tidy || say "the web before stays until the next time"
  say "online: $web, city $city"
}

deploy() {
  local web city stripe made hook
  web=$(git rev-parse --short=7 HEAD)
  say "building $web"
  docker ps -q | xargs -r docker update --cpu-shares 10240 > /dev/null || true # who plays comes first: building takes what the processors have left
  docker build -q -f deploy/Dockerfile --build-arg SITE_URL="$SITE_URL" --build-arg BUILD_SHA="$web" -t "tarifas:$web" .
  # Payments: with a new key, or a new address, Stripe is told where to send word of them, and gives us the secret for it. If that fails the game goes online without.
  stripe=$(sed -n 's/^STRIPE_SECRET_KEY=//p' "$SRV/env")
  made=$(printf '%s %s' "$stripe" "$SITE_URL" | sha256sum | cut -c1-16)
  if [ -n "$stripe" ] && [ "$made" != "$(cat "$SRV/stripe" 2> /dev/null)" ]; then
    if hook=$(docker run --rm --env-file "$SRV/env" "tarifas:$web" node tools/stripe.mjs | grep "^whsec_"); then
      # shellcheck disable=SC1003
      sed -i -e '/^STRIPE_WEBHOOK_SECRET=/d' -e '$a\' "$SRV/env" # and a last line that ends
      printf 'STRIPE_WEBHOOK_SECRET=%s\n' "$hook" >> "$SRV/env"
      echo "$made" > "$SRV/stripe"
      say "payments are on"
    else say "payments are off: Stripe did not accept the key"; fi
  fi
  # The city has a version of its own: whatever it is made of, and what it is told
  city=$({ git ls-tree -r HEAD server lib db/schema.ts package-lock.json deploy/Dockerfile deploy/compose.yaml \
    src/breathe.js src/files.js src/game/{check,clock,doors,errands,fine,flow,nav,onair,shut,tram,wire}.js tools/geo.mjs public/map/{graph,places,stops}.json; cat "$SRV/env"; } | sha256sum | cut -c1-12)
  docker image inspect "tarifas-city:$city" > /dev/null 2>&1 || docker tag "tarifas:$web" "tarifas-city:$city"

  # The database first, while the old version is still online: see «Zero downtime» in docs/multiplayer.md. If this fails nothing has changed.
  say "starting $web, city $city"
  dc up -d --wait db
  WEB=$web dc run --rm --no-deps -T web-green node tools/db.mjs
  change "$web" "$city"

  # Old versions. What still has a container stays, and that is always the one online and the one before; and what `back` leads to
  docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^tarifas(-city)?:' | grep -vxF "$(docker ps -aq | xargs docker inspect -f '{{.Config.Image}}'
    if [ -f "$SRV/before" ]; then sed 's/^/tarifas:/; s/ /\ntarifas-city:/' "$SRV/before"; fi)" | xargs -r docker rmi > /dev/null || true
  docker image prune -f > /dev/null
  docker builder prune -af --filter until=24h > /dev/null
}

case ${1:-} in
  '') deploy ;;
  tidy) tidy ;;
  back)
    read -r web city < "$SRV/before"
    say "back to $web, city $city"
    change "$web" "$city" ;;
  *) echo "deploy/up.sh [back | tidy]"; exit 1 ;;
esac
