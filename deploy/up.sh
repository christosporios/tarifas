#!/bin/bash
# Puts this checkout online, next to what is there, and nobody notices. The droplet runs it for every new commit (`follow`, in deploy/first-boot.sh).
#   deploy/up.sh        fetches it, or builds it, starts it, and sends everybody there once it is healthy. Until then, and if it never is, the old one goes on
#   deploy/up.sh back   goes back to what was online before. Once more, and it is forward again
#   deploy/up.sh tidy   stops what is not online. Comes by itself an hour after a change: until then open pages still get their files from it, and for a day those that `keep` puts aside
#   deploy/up.sh far    reads $SRV/far again: the cities that run on machines of their own. Every release does it too
#   deploy/up.sh copies reads $SRV/copies again: of how many the web that is online consists
# On a machine whose $SRV/role says «city <id>» all of this is `outpost`: that city alone, and nothing else. Where it says «web», `webpost`: copies of the web, for the front to send pages to.
# A version whose tests fail does not go online. If it has to: UNTESTED=1 deploy/up.sh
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
  for name in $(docker ps --format '{{.Names}}' | grep -E '^tarifas-(web|city)-((blue|green)-)?[0-9]+$' || true); do # none: on a machine where nothing has run yet
    [ "${name%-*}" = "tarifas-$web" ] || [ "$name" = "tarifas-$city-1" ] || docker stop -t 60 "$name" > /dev/null # whoever is still fetching something from it gets the rest
  done
  docker rm tarifas-web-1 tarifas-city-1 > /dev/null 2>&1 || true # from before there were two of each. What runs stays
}

# What an open page asks for late, for a day after its version went: the pieces of the map, the cars, the recordings, and the code that comes only when somebody needs it. Their names say what is in them, so what did not change
# is there once, however many versions had it. Caddy looks here first (caddy/Caddyfile), so those of the web that is online are here as well, and may read this folder already. All of it is copied before any of it counts.
# The other cities have pieces of their own, and a web from before they had a map has none of them, nor one from before the real cars any of those.
KEPT=deploy/caddy/kept
keep() { # <web>
  local new=$KEPT.new app="tarifas-$1-1:/app" map id
  rm -rf "$new"
  if [ "$(df --output=avail -m . | tail -n 1)" -lt "${ROOM:-10000}" ]; then rm -rf "$KEPT"; return 1; fi # the disk is getting full
  if ! { mkdir -p "$new/_next" "$KEPT" && docker cp "$app/public/pieces" "$new/" && docker cp "$app/public/packed/pieces/." "$new/pieces/" && docker cp "$app/.next/static" "$new/_next/"; }; then rm -rf "$new"; return 1; fi
  if ! { docker cp "$app/public/cars" "$new/" && docker cp "$app/public/packed/cars/." "$new/cars/"; } 2> /dev/null; then rm -rf "$new/cars"; fi
  docker cp "$app/public/spoken" "$new/" 2> /dev/null || rm -rf "$new/spoken" # what passengers say. A page has learned the names of all of it when it was opened
  for map in public/*/map/graph.json; do
    id=${map#public/} id=${id%%/*}
    if [ -f "$map" ] && mkdir "$new/$id" && ! { docker cp "$app/public/$id/pieces" "$new/$id/" && docker cp "$app/public/packed/$id/pieces/." "$new/$id/pieces/"; } 2> /dev/null; then rm -rf "${new:?}/$id"; fi
  done
  if find "$new" -path '*/pieces/*' -type f -regextype posix-extended ! -regex '.*\.[0-9a-f]{6}\.[a-z]+(\.br)?' -delete && # these change under the same name
    find "$new" -type f -exec touch {} + && cp -alf "$new/." "$KEPT/"; then # the day begins anew for what it had in common with those before
    find "$KEPT" -type f -mmin +1440 -delete
    find "$KEPT" -mindepth 1 -type d -empty -delete
    rm -rf "$new"
  else rm -rf "$new"; return 1; fi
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
  local web=$1 city=$2 new line is all from=''
  read -r _ _ web0 _ city0 < <(online)
  was='' moved=''
  if [ "$web0" != web ]; then caddy; begin "$city0" || true; fi # the last run may have been cut short: first what it had decided
  web1=$(other "$web0" web) city1=$city0
  if afar athens; then :; elif [ "$(version "$city0")" != "$city" ] || ! runs "$city0"; then city1=$(other "$city0" city); fi # one that is far away changes there, by itself
  tidy
  trap undo EXIT

  [ -d "$KEPT" ] || keep "$web1" || say "no files kept of the web before the last" # nobody has done it yet, and it makes room now
  new=("$web1")
  if [ "$city1" != "$city0" ]; then new+=("$city1"); fi
  if runs "$city0"; then from=http://$city0:5181; fi
  if [ "$COPIES" -gt 1 ]; then new=(--scale "$web1=$COPIES" "${new[@]}"); fi
  WEB=$web CITY=$city CITY_FROM=$from dc up -d --no-deps --force-recreate --wait --wait-timeout 300 "${new[@]}"
  # They start with little of the processors, so that whoever is playing notices nothing (compose.yaml). From here on it is they who are waited for. It stays with them when they are started again
  mapfile -t all < <(each "$web1")
  docker update --cpu-shares 4096 "${all[@]}" tarifas-caddy-1 tarifas-db-1 > /dev/null
  afar athens || docker update --cpu-shares 10240 "tarifas-$city1-1" > /dev/null

  keep "$web1" || say "no files put aside of the new web: it hands them out itself" # before anybody is sent to it, so that Caddy has them from the first visitor on

  systemctl disable --now hello 2> /dev/null || true # it has port 80
  was=$(online)
  write "import online $web1 $web0 $city1"
  spread
  caddy
  said "$web" || say "the web on a machine of its own is not told of $web: it stays with the one before"
  if [ "$city1" != "$city0" ]; then
    moved=1
    # One from before all this cannot hand over. It has to stop first, and people come back with their tickets
    if [ "$city0" = city ] || ! begin "$city1"; then docker stop "tarifas-$city0-1" > /dev/null; begin "$city1" /alone; fi
  fi
  trap - EXIT

  # where `back` leads. A city from before all this could not take over from this one: there it stays
  if [ -n "$(version "$web0")" ] && [ "$(version "$web0")" != "$web" ]; then
    if [ "$city0" = city ]; then echo "$(version "$web0") $city"; else echo "$(version "$web0") $(version "$city0")"; fi > "$SRV/before"
    for line in "$MORE"/*; do # and the other cities, a line each: they change after this
      if [ -f "$line" ] && is=$(version "$(cut -d' ' -f4 "$line")") && [ -n "$is" ]; then echo "${line##*/} $is" >> "$SRV/before"; fi
    done
  fi
  if [ "$city1" != "$city0" ] && runs "$city0"; then docker stop "tarifas-$city0-1" > /dev/null; fi
  keep "$web0" || say "no files kept of the web before"
  systemctl stop tarifas-tidy.timer tarifas-tidy.service 2> /dev/null || true
  systemd-run --quiet --collect --unit=tarifas-tidy --on-active="${STAY:-1h}" --setenv=SRV="$SRV" "$PWD/deploy/up.sh" tidy || say "the web before stays until the next time"
  say "online: $web, city $city"
}

# GitHub tests every commit and builds its image (.github/workflows/tests.yml). What it says about one of the two: success, failure, or nothing yet. It answers 60 questions an hour, so there are pauses between them
github() { # <check> [commit, if not this one]
  local says
  says=$(curl -fsS -m 10 "https://api.github.com/repos/christosporios/tarifas/commits/${2:-$(git rev-parse HEAD)}/check-runs?check_name=$1" 2> /dev/null || true)
  sed -n 's/.*"conclusion":"\([a-z_]*\)".*/\1/p' <<< "${says//[[:space:]]/}"
}
# One whose tests fail does not go online. If GitHub has nothing to say for ten minutes it goes online without: better that than never
tested() {
  local n
  [ -z "${UNTESTED:-}" ] || return 0
  for n in {1..18}; do
    case $(github passed) in
      success) return 0 ;;
      failure)
        say "its tests failed, see https://github.com/christosporios/tarifas/actions"
        rm -f "$SRV/tried" # `follow` comes back to it, in case they are run again there
        sleep "${PAUSE:-120}"
        return 1 ;;
    esac
    case $n in 2) sleep "${PAUSE:-90}" ;; *) sleep "${PAUSE:-30}" ;; esac # one that was tested before it was merged is known at once (`known` in tests.yml), and all others take minutes
  done
  say "nobody knows how its tests went: online without"
}
IMAGE=ghcr.io/christosporios/tarifas
# Whether the newest commit has its image already, and has passed its tests, while this one still waits for its own. Never for somebody who puts a version online by hand: they want that one
overtaken() {
  local this new
  this=$(git rev-parse HEAD)
  if [ -n "${UNTESTED:-}" ] || [ "$this" != "$(cat "$SRV/tried" 2> /dev/null)" ]; then return 1; fi # `follow` writes down which one it has given us
  new=$(timeout 60 git ls-remote origin "refs/heads/$(cat "$SRV/branch")" 2> /dev/null | cut -f 1) # only its name: with `fetch` comes all of it, half a gigabyte
  [ -n "$new" ] && [ "$new" != "$this" ] || return 1
  timeout 60 docker manifest inspect "$IMAGE:$new" > /dev/null 2>&1 || return 1 # asks where the image is, and not GitHub, which counts our questions
  [ "$(github passed "$new")" = success ]
}
# Building takes both processors for minutes, and whoever is loading the game then waits. So it is fetched, of which nobody notices anything, and only built here if it does not come
# What the keys of this version are made of (tools/keys.mjs): the same on every machine that has our SESSION_SECRET, and nothing to anybody who has not
seed() { printf 'keys %s' "$(git rev-parse HEAD)" | openssl dgst -sha256 -hmac "$(sed -n 's/^SESSION_SECRET=//p' "$SRV/env")" -r | cut -d' ' -f1; }
fetch() { # <version>
  local from
  from=$IMAGE:$(git rev-parse HEAD)
  [ "$SITE_URL" = https://www.tarifas.cab ] || return 1 # it is built for one address
  for _ in {1..40}; do # twenty minutes: a new city is packed and sent whole the first time. If GitHub fails it says so before
    if docker pull -q "$from" > /dev/null 2>&1; then
      docker build -q --build-arg SEED="$(seed)" -t "tarifas:$1" - > /dev/null <<< "FROM $from
USER root
ARG SEED
RUN node tools/keys.mjs
USER node" || return 1
      docker rmi "$from" > /dev/null # only the name
      return 0
    fi
    if overtaken; then
      say "$1 has no image yet, and a newer one has: that one instead"
      exit 1 # not online. `follow` is back in a minute, and takes the newest
    fi
    case $(github image) in failure | cancelled | timed_out) return 1 ;; esac
    sleep "${PAUSE:-30}"
  done
  return 1
}

# A machine for the web alone (deploy/web.yaml). $SRV/role says «web», $SRV/front where the front's door is, http://<its address>:5181, $SRV/copies how many (four without it), and $SRV/env
# is the front's with a DATABASE_URL that leads to the database. The front sends pages here once its $SRV/webs has this machine's <address>:5180, and `deploy/up.sh copies` was run there.
# A new version goes online here only after the front has it online (/online/web at its door): until then, and if it never does, the one before stays.
ww() { docker compose -p "${PROJECT:-tarifas}" --env-file "$SRV/env" -f deploy/web.yaml "$@"; }
wbox() { docker inspect -f "{{.$2}}" "${PROJECT:-tarifas}-web-$1-1" 2> /dev/null || true; }
# When none of its copies can be reached the hall says 521, a number that the web itself never answers: so the front knows that it is this machine, and gives the visitor to its own copy
# (`away` in its Caddyfile). What a copy answers, a 502 of its own too, is passed on as it is.
hall() { # <colour> <version>
  mkdir -p "$SRV/hall"
  cat > "$SRV/hall/Caddyfile.new" << HALL
{
	auto_https off
	servers {
		trusted_proxies static private_ranges # the front: what it says of the visitor stays as it is
	}
}
http://:5180 {
	handle /hall {
		respond "$2"
	}
	handle /hall/well {
		rewrite * /live
		reverse_proxy {
			dynamic a web-$1 5180 {
				refresh 5s
			}
			transport http {
				keepalive 3s
			}
		}
	}
	handle_errors 502 503 504 {
		respond 521
	}
	handle {
		reverse_proxy {
			header_up X-Forwarded-For {http.request.header.X-Forwarded-For}
			header_up X-Forwarded-Host {http.request.header.X-Forwarded-Host}
			dynamic a web-$1 5180 {
				refresh 5s
			}
			lb_try_duration 2s
			lb_try_interval 100ms
			transport http {
				keepalive 3s
				keepalive_idle_conns_per_host 32
			}
		}
	}
}
HALL
  mv "$SRV/hall/Caddyfile.new" "$SRV/hall/Caddyfile"
  if [ "$(docker inspect -f '{{.State.Running}}' "${PROJECT:-tarifas}-hall-1" 2> /dev/null)" = true ]; then ww exec -T hall caddy reload --config /etc/caddy/Caddyfile > /dev/null 2>&1
  else systemctl disable --now hello 2> /dev/null || true; ww up -d --no-deps --wait hall > /dev/null; fi
}
webpost() {
  local web gate old new n is=''
  grep -q '^DATABASE_URL=' "$SRV/env" || { say "no DATABASE_URL in $SRV/env: the web here would know nobody"; return 1; }
  gate=$(cat "$SRV/front") old=$(cat "$SRV/colour" 2> /dev/null || true) n=$(cat "$SRV/copies" 2> /dev/null || echo 4)
  NEAR=$(near); export NEAR CITY_URL=$gate
  web=$(git rev-parse --short=7 HEAD)
  if [ -n "$old" ] && [ "$(wbox "$old" Config.Image | cut -d: -f2)" = "$web" ] && [ "$(wbox "$old" State.Running)" = true ]; then
    TAG=$web ww up -d --no-deps --no-recreate --wait --wait-timeout 300 --scale "web-$old=$n" "web-$old" > /dev/null # as many as $SRV/copies says now
    hall "$old" "$web"
    say "still $web, in $n copies"; return 0
  fi
  say "waiting for the tests of $web"
  tested
  # Never built here: it would get keys that the front's copies do not have (`seed`), and whoever came from a page of theirs would not be understood
  fetch "$web" || { say "no image of $web from GitHub: the web here stays as it is"; return 1; }
  new=blue; [ "$old" != blue ] || new=green
  # shellcheck disable=SC2016 # the $0 is for the shell in there
  if ! TAG=$web ww run --rm --no-deps -T "web-$new" sh -c '[ ! -f tools/settled.mjs ] || exec node tools/settled.mjs "$0"' "${SETTLE:-1200}"; then
    say "the front has not changed the database for $web yet: the web here stays as it is, and tries again"
    rm -f "$SRV/tried"
    return 1
  fi
  for _ in $(seq 1 "${PATIENCE:-120}"); do
    is=$(curl -fsS -m 5 "$gate/online/web" 2> /dev/null | tr -d ' \n' || true)
    [ "$is" != "$web" ] || break
    sleep "${PAUSE:-10}"
  done
  if [ "$is" != "$web" ]; then
    say "the front has ${is:-nothing} online, not $web: the web here stays as it is, and tries again"
    rm -f "$SRV/tried"
    return 1
  fi
  say "starting $web here, in $n copies"
  TAG=$web ww up -d --no-deps --force-recreate --wait --wait-timeout 300 --scale "web-$new=$n" "web-$new"
  hall "$new" "$web"
  echo "$new" > "$SRV/colour"
  say "the web here is $web"
  if [ -n "$old" ]; then
    sleep "${LINGER:-30}" # what had been asked of the one before is answered by then
    ww stop -t 60 "web-$old" > /dev/null 2>&1 || true
    ww rm -f "web-$old" > /dev/null 2>&1 || true
  fi
}

# A city server has a version of its own: whatever it is made of, and what it is told, but for what only the web reads
made() { # <city> <the files of its map>
  { git ls-tree -r HEAD server lib db/schema.ts package-lock.json deploy/Dockerfile deploy/compose.yaml \
    src/apps.js src/breathe.js src/files.js src/version.js src/game/{adpcm,agenda,asks,bascule,bays,blame,breath,cars,check,clock,decks,doors,errands,fine,flow,lasts,lens,lines,nav,onair,out,pairs,quick,rubbish,saved,season,sheets,shut,squares,stands,tales,tram,turns,walls,wire}.js src/world/{halfup,looks}.js src/here/{hand,node}.js src/cities/signs.js src/cities/"$1"/{city,closed,dark,doors,fuel-map,garages-map,salons-map,lanes-map,lifts,lines,narrow,port,quarters,roads,stands-map}.js tools/{geo,grid}.mjs "${@:2}"; sed -E "/^(TWITCH|STRIPE)_/d" "$SRV/env"; } | sha256sum | cut -c1-12
}

# The other cities, each with a server of its own next to that of Athens. They change after it and by themselves: when one of them does not start, everything else is online already, and it stays as it was.
# Each takes about a gigabyte, so on a machine with less than seven there is only Athens. Whoever is taken out of the line below is stopped with the next release.
TOWNS='thessaloniki'
MORE=deploy/caddy/more
towns() { # <version of the web>
  local id line old
  for line in "$MORE"/*; do
    [ -f "$line" ] || break
    id=${line##*/} old=$(cut -d' ' -f4 "$line")
    if [[ " $TOWNS " == *" $id "* ]] || afar "$id"; then continue; fi
    rm -f "$line" "deploy/caddy/far/$id" # also one that was far away and is no longer in $SRV/far: over there it stops when it sees that
    caddy
    if runs "$old"; then docker stop "tarifas-$old-1" > /dev/null; fi
    say "stopped: $id"
  done
  [ "$(awk '/^MemTotal/ { print int($2 / 1024) }' /proc/meminfo)" -ge "${ENOUGH:-7000}" ] || return 0
  for id in $TOWNS; do afar "$id" || deploy/up.sh town "$id" "$1" || say "$id: not changed"; done # by itself, because Bash forgets about -e in front of a ||. One that is far away changes there
}
town() { # <city> <version of the web> [version of the city, if not the one of this checkout]
  local id=$1 name=city-$1 new from=''
  tag=${3:-$(made "$id" public/"$id"/map/{graph,places,stops}.json)} line=$MORE/$id was=''
  if [ -f "$line" ]; then was=$(cat "$line"); fi
  old=${was##* }
  if [ -n "$old" ] && [ "$(version "$old")" = "$tag" ] && runs "$old"; then return; fi
  new=$(other "$old" "$name") next=$new
  [ -n "${3:-}" ] || docker image inspect "tarifas-town:$tag" > /dev/null 2>&1 || docker tag "tarifas:$2" "tarifas-town:$tag"
  if [ -n "$old" ] && runs "$old"; then from=http://$old:5181; fi
  trap untown EXIT
  TOWN=$tag CITY_FROM=$from dc up -d --no-deps --force-recreate --wait --wait-timeout 180 "$new"
  docker update --cpu-shares 5120 "tarifas-$new-1" > /dev/null # more than the web, less than Athens
  mkdir -p "$MORE"
  echo "import {args[0]} $id $new" > "$MORE.new" && mv "$MORE.new" "$line"
  caddy
  if ! begin "$new"; then
    if [ -n "$from" ]; then docker stop "tarifas-$old-1" > /dev/null; fi
    begin "$new" /alone
  fi
  trap - EXIT
  if [ -n "$from" ]; then docker stop "tarifas-$old-1" > /dev/null; fi
  say "online: $id, city $tag"
}
untown() {
  trap - ERR
  set +e
  docker stop "tarifas-$next-1" > /dev/null
  if [ -n "$was" ]; then docker start "tarifas-$old-1" > /dev/null; echo "$was" > "$line"; else rm -f "$line"; fi # it may have been stopped already
  caddy
}

# The web in several copies, because one of them does one thing at a time: $SRV/copies has the number, and without that file it is one, as ever. They share a name, and Docker gives
# Caddy another one of them each time it asks. What they have to agree on is in the database: for an hour after every release there have always been two.
COPIES=$(cat "$SRV/copies" 2> /dev/null || echo 1)
each() { local n; for n in $(seq 1 "$COPIES"); do echo "tarifas-$1-$n"; done; }
# The web on a machine of its own (`webpost` below): $SRV/webs has its place in our private network, <address>:5180. Pages go there first, and to the copies here when it does not answer.
# It shows the version that `said` names, and no other: what is here is online first, so that whatever a page from there asks for, this machine has it
AWAY=$([ ! -f "$SRV/webs" ] || tr -s ' \n' ' ' < "$SRV/webs" | sed 's/^ //; s/ $//')
# $SRV/webs: «<place> [<percent>]». Without a number, or with 100, everybody is served there; with 10 a tenth of what is asked, and the rest here. A second word that is no such number
# is a slip of the hand, and then it is one in a hundred: never everybody by mistake
share() { local n; n=$(awk '{ print $2 }' <<< "$1"); if [ -z "$n" ] || [ "$n" = 100 ]; then echo first; elif [[ $n =~ ^[1-9][0-9]?$ ]]; then echo "weighted_round_robin $n $((100 - n))"; else echo 'weighted_round_robin 1 99'; fi; }
spread() { # `away` and `several` in the Caddyfile
  mkdir -p deploy/caddy/many
  if [ -n "$AWAY" ] && [ "$(share "$AWAY")" = first ]; then echo "import away {args[0]} ${AWAY%% *}" > deploy/caddy/many/web
  elif [ -n "$AWAY" ]; then echo "import shared {args[0]} ${AWAY%% *} $(share "$AWAY")" > deploy/caddy/many/web
  elif [ "$COPIES" -gt 1 ]; then echo 'import several {args[0]}' > deploy/caddy/many/web; else rm -f deploy/caddy/many/web; fi
}
said() { mkdir -p deploy/caddy/online && echo "$1" > deploy/caddy/online/web.new && mv deploy/caddy/online/web.new deploy/caddy/online/web; } # <version>: what the front's door answers at /online/web
copies() {
  local web all
  read -r _ _ web _ < <(online)
  spread
  if [ "$COPIES" = 1 ]; then caddy; sleep 6; fi # fewer: first nobody is sent to those that go
  WEB=$(version "$web") dc up -d --no-deps --no-recreate --wait --wait-timeout 300 --scale "$web=$COPIES" "$web"
  mapfile -t all < <(each "$web")
  docker update --cpu-shares 4096 "${all[@]}" > /dev/null
  caddy
  say "the web is $COPIES now"
}

# Cities on machines of their own. On this machine, the front, $SRV/far has a line for each of them: «<city> <address:port> <address:port> …», every place in our private network where it
# may be the city. An outpost has two, blue and green. The file is not in the repository: it has addresses. Caddy asks all of them, and sends people to the one that is the city (`far` in the
# Caddyfile), so a city moves from one machine to another by taking over there, and nothing here has to change at that moment. The one on this machine goes on until then, and is stopped after.
FAR=$SRV/far
afar() { [ -f "$FAR" ] && grep -q "^$1 " "$FAR"; }
near() { cat "$SRV/near" 2> /dev/null || curl -fsS -m 2 http://169.254.169.254/metadata/v1/interfaces/private/0/ipv4/address; } # this machine's address there: DigitalOcean tells
is_city() { curl -fsS -m 3 -o /dev/null "http://$1/city/open" 2> /dev/null; }
knock() { curl -s -m 6 -o /dev/null -w '%{http_code}' "$1/city/open" || true; } # what a door says: 200 somebody is the city, 502 or 503 nobody is, 000 it did not answer
far() {
  local id places name here place gone
  local back='' line was at=''
  # Without our address the doors would open on 127.0.0.1, where no other machine finds them: a city that is away would lose the database. Asked first, so that nothing is half done
  if [ -f "$FAR" ] && ! { at=$(near) && [ -n "$at" ]; }; then say "this machine's private address is not known: write it to $SRV/near. Nothing changed"; return 1; fi
  for name in deploy/caddy/far/*; do
    if ! [ -f "$name" ] || afar "${name##*/}"; then continue; fi # no longer far away: over there it stops when it sees that it is not on the list
    rm "$name"
    # And Caddy is told at once, not by the next release: what `far` wrote names the city that was here then, and the next one has another colour
    id=${name##*/} back=1
    line=$(cat "$MORE/$id" 2> /dev/null || true) was=$(awk '{ print $4 }' <<< "$line")
    if [ "$id" != athens ] && [[ $line == *-far\ * && $was == city-* ]]; then echo "import {args[0]} $id ${was%:5181}" > "$MORE.new" && mv "$MORE.new" "$MORE/$id" # the one that is here
    elif [ "$id" = athens ] || [[ $line == *-far\ * ]]; then rm -f "$MORE/$id"; fi # none is here: the next release starts one, and writes this again
  done
  if [ ! -f "$FAR" ]; then [ -z "$back" ] || caddy; return 0; fi
  NEAR=$at dc up -d gate gate-db
  mkdir -p "$MORE" deploy/caddy/far
  while read -r id places <&3; do # not from where the commands in here read
    [ -n "$places" ] || continue
    here=''
    for name in $(docker ps --format '{{.Names}}' | grep -E "^tarifas-city-$([ "$id" = athens ] || echo "$id-")(blue|green)-1$" || true); do
      name=${name#tarifas-} name=${name%-1}
      if dc exec -T "$name" node -e "fetch('http://localhost:5181/city/open').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"; then here="$name:5181"; continue; fi
      gone=''
      for place in $places; do if is_city "$place"; then gone=$place; fi; done
      if [ -n "$gone" ]; then docker stop -t 60 "tarifas-$name-1" > /dev/null; say "$id is at $gone now: stopped here"; else here="$name:5181"; fi # not the city, and nobody else is: it may just be starting again
    done
    echo "$places" > "deploy/caddy/far/$id.new" && mv "deploy/caddy/far/$id.new" "deploy/caddy/far/$id"
    if [ "$id" = athens ]; then echo "import {args[0]}-first $here $places"; else echo "import {args[0]}-far $id $here $places"; fi > "$MORE.new" && mv "$MORE.new" "$MORE/$id"
  done 3< "$FAR"
  caddy
}

# An outpost: a machine with one city and nothing else (deploy/city.yaml). $SRV/role says «city <id>», $SRV/front where the front's door is, http://<its address>:5181, and $SRV/env is the
# front's with a DATABASE_URL that leads to the database. A new version takes over from the one before it here, as on the front. The first one on a new machine takes over from whoever the
# front says is the city, on whichever machine, once the front has this one in its $SRV/far: that is how a city moves, and how it gets a bigger machine or a smaller one.
oc() { docker compose -p "${PROJECT:-tarifas}" --env-file "$SRV/env" -f deploy/city.yaml "$@"; }
obox() { docker inspect -f "{{.$2}}" "${PROJECT:-tarifas}-city-$1-1" 2> /dev/null || true; }
port() { if [ "$1" = green ]; then echo "${PORT_GREEN:-5182}"; else echo "${PORT_BLUE:-5181}"; fi; }
obegin() { oc exec -T "city-$1" node -e "fetch('http://localhost:5181/city/begin${2:-}', { method: 'POST', signal: AbortSignal.timeout(20000) }).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"; }
outpost() { # <city>
  local id=$1 web tag gate door near old new from='' n maps listed
  grep -q '^DATABASE_URL=' "$SRV/env" || { say "no DATABASE_URL in $SRV/env: a city here would know nobody"; return 1; }
  gate=$(cat "$SRV/front") near=$(near) old=$(cat "$SRV/colour" 2> /dev/null || true)
  door=$gate; [ "$id" = athens ] || door=$gate/$id
  export NEAR=$near CITY_ID=$id
  # The city's own door for pages, where $SRV/door has its name. Before anything else, and whatever happens below: it only passes people on, to whichever one here is the city
  if [ -s "$SRV/door" ]; then
    export DOOR_HOST DOOR_PATH=/city
    DOOR_HOST=$(cat "$SRV/door"); [ "$id" = athens ] || DOOR_PATH=/city/$id
    # And a second name, which leads here through Cloudflare, where $SRV/behind has it. In a file, so that the door still knows it after the machine has started anew
    mkdir -p deploy/door/more
    if [ -s "$SRV/behind" ]; then printf '%s {\n\timport city\n}\n' "$(cat "$SRV/behind")" > deploy/door/more/behind; else rm -f deploy/door/more/behind; fi
    if [ "$(docker inspect -f '{{.State.Running}}' "${PROJECT:-tarifas}-door-1" 2> /dev/null)" != true ]; then
      systemctl disable --now hello 2> /dev/null || true # the page of the first hour has port 80
      oc --profile door up -d --no-deps door > /dev/null && say "the door of $id is open at $DOOR_HOST"
    else oc --profile door exec -T door caddy reload --config /etc/caddy/Caddyfile > /dev/null 2>&1 || say "the door of $id could not read its file again: it goes on with the one it has"; fi
  fi
  if [ -f "$SRV/retired" ]; then say "$id has gone to another machine. To bring it back here: rm $SRV/retired"; return 0; fi
  # Ours is no longer the city, and somebody else's is: it has moved. Without this the next release would take it back
  if [ -n "$old" ] && [ "$(obox "$old" State.Running)" = true ] && ! is_city "$near:$(port "$old")" && curl -fsS -m 5 -o /dev/null "$door/city/open"; then
    docker stop -t 60 "${PROJECT:-tarifas}-city-$old-1" > /dev/null
    touch "$SRV/retired"
    say "$id has gone to another machine: stopped here"
    return 0
  fi
  # The front's list says where people are sent. Ours is running and is not in it: nobody can get here, and whoever the front has started instead has the same database
  if [ -n "$old" ] && [ "$(obox "$old" State.Running)" = true ] && listed=$(curl -sS -m 5 -w '\n%{http_code}' "$gate/far/$id") && [[ $listed == *$'\n'200 || $listed == *$'\n'404 ]] &&
    [[ " $(tr '\n' ' ' <<< "${listed%$'\n'*}") " != *" $near:$(port "$old") "* ]]; then
    docker stop -t 60 "${PROJECT:-tarifas}-city-$old-1" > /dev/null
    touch "$SRV/retired"
    say "the front no longer has this machine in its list for $id: stopped here"
    return 0
  fi
  web=$(git rev-parse --short=7 HEAD)
  say "waiting for the tests of $web"
  tested
  if ! fetch "$web"; then
    say "building $web here"
    docker build -q -f deploy/Dockerfile --cache-from "$IMAGE:cache" --build-arg SITE_URL="$SITE_URL" --build-arg BUILD_SHA="$web" -t "tarifas:$web" .
  fi
  like=${id%%[0-9]*} # athens2 is a second server with the streets of athens (`like` in src/cities/signs.js)
  maps=(public/"$like"/map/{graph,places,stops}.json)
  [ "$like" != athens ] || maps=(public/{map,south,dytika}/{graph,places,stops}.json)
  tag=$(made "$like" "${maps[@]}" deploy/city.yaml)
  docker image inspect "tarifas-city:$tag" > /dev/null 2>&1 || docker tag "tarifas:$web" "tarifas-city:$tag"
  if [ -n "$old" ] && [ "$(obox "$old" Config.Image | cut -d: -f2)" = "$tag" ] && [ "$(obox "$old" State.Running)" = true ]; then say "still $tag"; return 0; fi
  new=blue; [ "$old" != blue ] || new=green
  # The front changes the database, and this machine may be ready before it. Until then the city of before stays, and nobody notices: on 29 December 2026 two of them began without a new column, and could not read their settings
  if ! TAG=$tag oc run --rm --no-deps -T "city-$new" sh -c '[ ! -f tools/settled.mjs ] || exec node tools/settled.mjs "$0"' "${SETTLE:-1200}"; then # an image from before 30 December 2026 has no such file
    say "the front has not changed the database for $web yet: $id stays as it is, and tries again"
    rm -f "$SRV/tried"
    return 1
  fi
  if [ -n "$old" ] && is_city "$near:$(port "$old")"; then from=http://city-$old:5181
  # Any answer will do, also that nobody is the city. None at all, and we would not know: one that began now might be the second, with the same database. Asked three times over nine seconds:
  # the front starts its door anew when the settings of that have changed (`far` there), and that takes about a second
  elif ! { curl -sS -m 5 -o /dev/null "$door/city/open" || { sleep 3; curl -sS -m 5 -o /dev/null "$door/city/open"; } || { sleep 6; curl -sS -m 5 -o /dev/null "$door/city/open"; }; }; then say "the front's door at $gate does not answer: $id not started. It opens with \`deploy/up.sh far\` there"; return 1
  elif curl -fs -m 5 -o /dev/null "$door/city/open"; then from=$door; fi
  say "starting $id, city $tag${from:+, to take over from $from}"
  TAG=$tag CITY_FROM=$from oc up -d --no-deps --force-recreate --wait --wait-timeout 300 "city-$new"
  docker update --cpu-shares 10240 "${PROJECT:-tarifas}-city-$new-1" > /dev/null
  if [ "$from" = "$door" ]; then
    # Nobody is sent here before the front has this place in its list. Somebody has to write it there, so that may take a while. Until then this one waits, and the city is where it was
    for n in $(seq 1 "${PATIENCE:-180}"); do
      if [[ " $(curl -fsS -m 5 "$gate/far/$id" 2> /dev/null | tr '\n' ' ') " == *" $near:$(port "$new") "* ]]; then n=0; break; fi
      sleep 10
    done
    [ "$n" = 0 ] || { docker stop "${PROJECT:-tarifas}-city-$new-1" > /dev/null; say "the front does not have $near:$(port "$new") in its list for $id: not begun. Once it has: rm $SRV/tried"; return 1; }
  fi
  if [ -n "$from" ] && ! obegin "$new"; then
    if [ "$from" != "$door" ]; then docker stop "${PROJECT:-tarifas}-city-$old-1" > /dev/null; obegin "$new" /alone # ours: people come back with their tickets
    # From another machine. Its answer may have been lost on the way, and it is the city: then all is well
    elif is_city "$near:$(port "$new")"; then say "$id has taken over, though the answer did not arrive"
    # Or the one there closed for good before the line broke, and nobody is the city. Only the door's own word counts for that, twice: no answer at all
    # says nothing about who is behind it, and a city that began then might be the second one
    elif sleep 3 && [[ $(knock "$door") == 50[23] ]] && sleep 2 && [[ $(knock "$door") == 50[23] ]]; then
      say "could not take over from $from, and nobody is the city any more: $id begins here, and people come back with their tickets"
      obegin "$new" /alone
    elif [[ $(knock "$door") != 200 ]]; then
      docker stop "${PROJECT:-tarifas}-city-$new-1" > /dev/null
      say "could not take over from $from, and its door does not answer: $id not begun here. Look whether the city is open where it was"; return 1
    else docker stop "${PROJECT:-tarifas}-city-$new-1" > /dev/null; say "could not take over from $from: the city stays where it is"; return 1; fi
  fi
  echo "$new" > "$SRV/colour"
  if [ -n "$old" ] && [ "$(obox "$old" State.Running)" = true ]; then docker stop -t 60 "${PROJECT:-tarifas}-city-$old-1" > /dev/null; fi
  say "online: $id, city $tag"
  docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^tarifas(-city)?:' | grep -vxF "$(docker ps -aq | xargs -r docker inspect -f '{{.Config.Image}}')" | xargs -r docker rmi > /dev/null || true
  docker image prune -f > /dev/null
  docker builder prune -af > /dev/null
}

# Every hour, and every night, a copy of the database goes elsewhere: deploy/backup.sh
nightly() {
  local unit fresh=''
  for unit in service timer; do
    cmp -s "deploy/backup.$unit" "/etc/systemd/system/tarifas-backup.$unit" || { cp "deploy/backup.$unit" "/etc/systemd/system/tarifas-backup.$unit" && fresh=1; } || return
  done
  [ -z "$fresh" ] || { systemctl daemon-reload && systemctl enable tarifas-backup.timer && systemctl restart tarifas-backup.timer; }
}

# What `follow` needs besides what it got when the droplet was new. It counts from its next time on
steady() {
  local at=/etc/systemd/system/follow.service.d
  cmp -s deploy/follow.conf "$at/steady.conf" || { mkdir -p "$at" && cp deploy/follow.conf "$at/steady.conf" && systemctl daemon-reload; }
}

# Old versions. What still has a container stays, and that is always the one online and the one before; and what `back` leads to. After every release, and with `tidy` an hour later. If one of them
# does not work the others still do, and what it said stands in the note
sweep() {
  local was trouble
  was=$(taken)
  trouble=$({
    docker images --format '{{.Repository}}:{{.Tag}}' | grep -E '^tarifas(-city|-town)?:' | grep -vxF "$(docker ps -aq | xargs docker inspect -f '{{.Config.Image}}'
      if [ -f "$SRV/before" ]; then sed '1 { s/^/tarifas:/; s/ /\ntarifas-city:/; b }; s/.* /tarifas-town:/' "$SRV/before"; fi)" | xargs -r docker rmi > /dev/null || true
    docker image prune -f > /dev/null || true
    docker builder prune -af > /dev/null || true # all of it: what `fetch` builds holds on to every layer of the image it began with, packed and unpacked, long after that image is gone
    packs || true
  } 2>&1 | tail -c 600) || true
  weigh "$was" "$trouble" || say "what is on the disk: not written down"
}
# `follow` fetches every version whole, half a gigabyte each, and git keeps them all. Its own clean-up starts with a fetch and ends with `follow`, in the middle, which leaves behind what it had written and a
# lock that stops the next one: by 29 December 2026 that was 103 GB. So we do it, and only what this version needs stays. Nobody fetches meanwhile: we have $SRV/.lock
packs() {
  local pid='' group=''
  works() { ps -C git -o stat= | awk '!/^Z/ { n = 1 } END { exit !n }'; } # somebody by hand
  [ -d .git ] || return 0
  git config gc.auto 0
  if [ -f .git/gc.pid ]; then read -r pid _ < .git/gc.pid || true; fi
  if [ -n "$pid" ] && [ "$(ps -o comm= -p "$pid")" = git ]; then # its own may have begun with the fetch of this version. It runs in a group for itself
    group=$(ps -o pgid= -p "$pid" | tr -d ' ')
    [ "$group" = "$(ps -o pgid= -p $$ | tr -d ' ')" ] || { kill -- "-$group" && sleep 2; }
  fi
  works || rm -f .git/*.lock .git/gc.log .git/gc.pid .git/objects/pack/tmp_*
  git reflog expire --expire=now --all
  timeout 900 nice -n 19 git repack -adq || return 1 # first the new one, and only then the old ones go
  timeout 300 git prune --expire=now
}
taken() { df --output=used -m . | tail -n 1 | tr -d ' '; } # megabytes
# What takes up the disk, for get_server, one of the tools for Claude: nobody has to come here to see it. lib/box.ts reads it
weigh() { # <megabytes before the sweep> <what went wrong>
  local gone text
  gone=$(find /proc/[0-9]*/fd -lname '*(deleted)' -printf '%p\n' 2> /dev/null | xargs -r stat -L -c '%D:%i %s' 2> /dev/null | sort -u | awk '{ n += $2 } END { print int(n / 1048576) }' || true)
  text=$(
    echo "$1 MB before the sweep, $(taken) MB after it"
    echo "deleted files that something still holds open: ${gone:-0} MB"
    [ -z "$2" ] || echo "the sweep said: $2"
    docker system df 2>&1 || true
    docker images --format '{{.Repository}}:{{.Tag}} {{.Size}}' 2>&1 || true
    docker ps -as --format '{{.Names}} {{.Image}} {{.Status}} {{.Size}}' 2>&1 || true
    echo 'the largest folders, in MB:'
    { timeout 300 nice -n 19 ionice -c 3 du -xm --max-depth=6 / 2> /dev/null || true; } | sort -rn | head -n 45
  )
  docker exec -i tarifas-db-1 psql -qX -v ON_ERROR_STOP=1 -v v="$text" -U tarifas -d tarifas > /dev/null <<< "insert into settings (key, value) values ('disk', jsonb_build_object('at', $(date +%s)000, 'says', :'v')) on conflict (key) do update set value = excluded.value, updated_at = now()"
}

# What our own apps fetch, once it is there: deploy/apps.sh, by itself and with what the rest leaves of the processors. One for the release before gives way
apps() {
  [ -e "$SRV/apps" ] || [ -e deploy/caddy/ours/apps ] || return 0
  systemctl stop apps 2> /dev/null || true
  systemd-run -q --collect --unit=apps -p RuntimeMaxSec=1500 -p CPUWeight=10 -p IOWeight=10 -E "SRV=$SRV" "$PWD/deploy/apps.sh"
}

deploy() {
  local web city stripe made hook older was
  web=$(git rev-parse --short=7 HEAD)
  say "waiting for the tests of $web"
  tested
  if ! fetch "$web"; then
    say "building $web here"
    docker ps -q | xargs -r docker update --cpu-shares 10240 > /dev/null || true # who plays comes first: building takes what the processors have left
    # What GitHub has built before is fetched, and only the rest is built here. Without it everything is
    docker build -q -f deploy/Dockerfile --cache-from "$IMAGE:cache" --build-arg SITE_URL="$SITE_URL" --build-arg BUILD_SHA="$web" -t "tarifas:$web" .
  fi
  # Payments: with a new key, or a new address, Stripe is told where to send word of them, and gives us the secret for it. If that fails the game goes online with what there was before.
  stripe=$(sed -n 's/^STRIPE_SECRET_KEY=//p' "$SRV/env")
  made=$(printf '%s %s' "$stripe" "$SITE_URL" | sha256sum | cut -c1-16)
  older=$(sed -n 's/^STRIPE_OLD_SECRET_KEY=//p' "$SRV/env")
  if [ -n "$stripe" ] && [ "$made" != "$(cat "$SRV/stripe" 2> /dev/null)" ]; then
    # Another account sells from now on, and what was sold before stays with the older one: it goes on telling us of its refunds, signed with the secret that we have had until now. The same on the way back, when the two keys change places: then it takes the place of the one that was kept before
    was=$(sed -n 's/^STRIPE_WEBHOOK_SECRET=//p' "$SRV/env")
    if [ -n "$older" ] && [ -n "$was" ] && [ "$(printf '%s %s' "$older" "$SITE_URL" | sha256sum | cut -c1-16)" = "$(cat "$SRV/stripe" 2> /dev/null)" ]; then
      # shellcheck disable=SC1003
      sed -i -e '/^STRIPE_OLD_WEBHOOK_SECRET=/d' -e '$a\' "$SRV/env"
      printf 'STRIPE_OLD_WEBHOOK_SECRET=%s\n' "$was" >> "$SRV/env"
    fi
    if hook=$(docker run --rm --env-file "$SRV/env" "tarifas:$web" node tools/stripe.mjs | grep "^whsec_"); then
      # shellcheck disable=SC1003
      sed -i -e '/^STRIPE_WEBHOOK_SECRET=/d' -e '$a\' "$SRV/env" # and a last line that ends
      printf 'STRIPE_WEBHOOK_SECRET=%s\n' "$hook" >> "$SRV/env"
      echo "$made" > "$SRV/stripe"
      say "payments are on"
    elif [ -n "$older" ]; then
      say "Stripe did not accept the new key: nothing changes, and the older account goes on selling"
      return 1 # the version that is online still has the keys from before. A new one would sell where nobody tells us of it
    else say "Stripe did not accept the key: payments stay as they were"; fi
  fi
  city=$(made athens public/{map,south,dytika}/{graph,places,stops}.json)
  docker image inspect "tarifas-city:$city" > /dev/null 2>&1 || docker tag "tarifas:$web" "tarifas-city:$city"

  # The database first, while the old version is still online: see «Zero downtime» in docs/multiplayer.md. If this fails nothing has changed.
  say "starting $web, city $city"
  dc up -d --wait db
  WEB=$web dc run --rm --no-deps -T web-green node tools/db.mjs
  change "$web" "$city"
  towns "$web"
  far || say "the cities on other machines: not looked at"
  nightly || say "no new times for the copies of the database: their timer could not be set"
  steady || say "follow stays as it was"
  apps || say "nothing new for our own apps"

  sweep
}

case ${1:-} in
  '') if [[ $(cat "$SRV/role" 2> /dev/null) == city\ * ]]; then role=$(cat "$SRV/role"); outpost "${role#city }"; elif [ "$(cat "$SRV/role" 2> /dev/null)" = web ]; then webpost; else deploy; fi ;;
  tidy) tidy; sweep ;;
  far) far ;;
  copies) copies ;;
  town) town "$2" "$3" "${4:-}" ;; # only from up here
  back)
    { read -r web city; mapfile -t rest; } < "$SRV/before" # `change` writes it anew
    say "back to $web, city $city"
    # The web on a machine of its own goes by the newest commit, and knows no way back: the copies here answer alone until $SRV/webs is put back
    if [ -n "$AWAY" ]; then mv "$SRV/webs" "$SRV/webs.off"; AWAY=''; say "the web on its own machine is left out: mv $SRV/webs.off $SRV/webs && deploy/up.sh copies brings it back"; fi
    change "$web" "$city"
    for line in "${rest[@]}"; do deploy/up.sh town "${line% *}" "$web" "${line#* }" || say "${line% *}: not changed"; done
    apps || true ;;
  *) echo "deploy/up.sh [back | tidy | far | copies]"; exit 1 ;;
esac
