#!/bin/bash
# A copy of the database every night, somewhere other than this machine: in a bucket at DigitalOcean Spaces, one file for each day.
#   deploy/backup.sh                makes today's copy, if there is none yet. The droplet asks every hour (backup.timer), so one that failed is tried again
#   deploy/backup.sh now            makes it once more
#   deploy/backup.sh restore [day]  puts the copy of that day, like 2026-12-25, or else the last one, in the place of the database. Whoever plays is out for a moment
# Every copy is fetched back and put into an empty Postgres, to see that all of it is there. Only then it counts.
# How it went: get_server, one of the tools for Claude, and `journalctl -u tarifas-backup`.
#
# The bucket stands in /srv/backup/env, which nothing else reads. The key is best a limited one, for this bucket alone:
#   BUCKET=https://<name>.<region>.digitaloceanspaces.com
#   KEY=
#   SECRET=
set -Eeuo pipefail
cd "$(dirname "$0")"
AT=${SRV:-/srv}/backup
KEEP=30                   # days. The privacy page says so too
WITHOUT=(logs spoken takes box talks tapes held held_lines addresses) # the diary of every visit, recordings that are made again by themselves, and how the machine was doing: nine tenths of the whole. And what drivers said to each other: that is deleted after 48 hours, and a copy is not. Nor how it sounded, nor what an admin keeps of it for longer. Nor the addresses of the players, for the same reason
export LC_ALL=C
umask 077
mkdir -p "$AT"
stopped=() sent=''
trap failed ERR
doing='reading /srv/backup/env'

chmod 600 "$AT/env" 2> /dev/null || true
of() { sed -n "s/^$1=//p" "$AT/env" 2> /dev/null | tail -1 | tr -d "\"' \r"; }
BUCKET=$(of BUCKET || true) KEY=$(of KEY || true) SECRET=$(of SECRET || true)
BUCKET=${BUCKET%/}
s3() { # <path> <what curl should do>…
  local region
  region=$(sed -n 's#.*\.\([a-z0-9]*\)\.digitaloceanspaces\.com$#\1#p' <<< "$BUCKET")
  curl -fsS --retry 3 --connect-timeout 20 -m 900 --aws-sigv4 "aws:amz:${region:-us-east-1}:s3" -K <(printf 'user = "%s:%s"\n' "$KEY" "$SECRET") "${@:2}" "$BUCKET/$1"
}
days() { s3 '?list-type=2&prefix=tarifas-' | { grep -o '<Key>tarifas-[0-9-]*\.dump</Key>' || true; } | sed 's/<Key>tarifas-//; s/\.dump.*//' | sort; }

sql() { docker exec -i "$1" psql -qAtX -v ON_ERROR_STOP=1 -U tarifas "${@:2}"; }
# lib/box.ts reads how it went. What is not said again stays as it was
note() { # <json>
  sql tarifas-db-1 -d tarifas -v v="$1" <<< "insert into settings (key, value) values ('backup', :'v') on conflict (key) do update set value = settings.value || excluded.value, updated_at = now()"
}
failed() {
  trap - ERR
  echo "it went wrong while $doing"
  if [ "${1:-}" != quietly ]; then note "{\"trouble\": \"it went wrong while $doing\"}" || true; fi
  if [ -n "$sent" ]; then s3 "tarifas-$sent.dump" -X DELETE || true; fi
  if [ ${#stopped[@]} != 0 ]; then docker start "${stopped[@]}"; fi
  exit 1
}
# How many rows each table has
count() { # <container>
  sql "$1" -d tarifas <<< "select relname, (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I', relname), false, true, '')))[1]::text from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and not relname = any (string_to_array('${WITHOUT[*]}', ' ')) order by 1"
}
tidy() { rm -rf "$work"; docker rm -fv tarifas-proof > /dev/null 2>&1 || true; }

copy() {
  local day old there
  day=$(TZ=Europe/Athens date +%F)
  if [ "${1:-}" != now ] && [ "$day" = "$(cat "$AT/last" 2> /dev/null)" ]; then return; fi
  if [ -z "$BUCKET" ] || [ -z "$KEY" ] || [ -z "$SECRET" ]; then
    echo 'no bucket yet: see the top of this file'
    note '{"trouble": "/srv/backup/env does not name a bucket yet"}'
    return
  fi
  work=$(mktemp -d)
  trap tidy EXIT

  doing='asking the bucket what it has'
  there=$(days)
  if [ "${1:-}" != now ] && grep -qx "$day" <<< "$there"; then echo "$day" > "$AT/last"; return; fi # from the server before this one. What is here now may still be empty

  doing='copying the database'
  count tarifas-db-1 > "$work/before"
  docker exec tarifas-db-1 pg_dump -U tarifas -Fc "${WITHOUT[@]/#/--exclude-table-data=}" tarifas > "$work/dump"

  doing='sending the copy'
  s3 "tarifas-$day.dump" -T "$work/dump"
  sent=$day
  doing='fetching it back'
  s3 "tarifas-$day.dump" -o "$work/back"
  cmp "$work/dump" "$work/back"

  doing='trying the copy in an empty Postgres'
  docker rm -fv tarifas-proof > /dev/null 2>&1 || true
  docker run -d --name tarifas-proof --network none --cpu-shares 128 --memory 512m -e POSTGRES_USER=tarifas -e POSTGRES_HOST_AUTH_METHOD=trust "$(docker inspect -f '{{.Config.Image}}' tarifas-db-1)" -c fsync=off > /dev/null
  for _ in {1..60}; do docker exec tarifas-proof pg_isready -q -h 127.0.0.1 -U tarifas && break; sleep 1; done # by this door it answers only when it is quite ready
  docker exec -i tarifas-proof pg_restore -U tarifas -d tarifas --exit-on-error < "$work/back"
  count tarifas-proof > "$work/after"
  # people play meanwhile: a few more or less are no mistake
  join -t'|' -a1 "$work/before" "$work/after" | awk -F'|' '{ d = $2 - $3; if (d < 0) d = -d; if (NF < 3 || d > 50 + $2 / 100) { print $1 ": " $2 " rows, and in the copy " $3; bad = 1 } } END { exit bad || !NR }'

  sent=''
  echo "$day" > "$AT/last"
  note "{\"at\": $(date +%s)000, \"mb\": $(awk "BEGIN { printf \"%.1f\", $(stat -c %s "$work/dump") / 1048576 }"), \"trouble\": \"\"}"
  echo "$day: $(stat -c %s "$work/dump") bytes, sent, fetched back and tried"

  doing='deleting old copies'
  for old in $(days | head -n -$KEEP); do s3 "tarifas-$old.dump" -X DELETE; echo "$old: deleted"; done
}

# Nothing changes before all of the copy is in, and the database of until then stays, as tarifas_before
restore() {
  local day=${1:-} names web
  trap 'failed quietly' ERR
  work=$(mktemp -d)
  trap tidy EXIT
  doing='looking for the copy'
  day=${day:-$(days | tail -1)}
  s3 "tarifas-$day.dump" -o "$work/back"
  doing='putting it next to the database of now'
  sql tarifas-db-1 -d postgres <<< 'drop database if exists tarifas_new'
  sql tarifas-db-1 -d postgres <<< 'create database tarifas_new'
  docker exec -i tarifas-db-1 pg_restore -U tarifas -d tarifas_new --exit-on-error < "$work/back"
  sql tarifas-db-1 -d tarifas_new <<< "select '$day: ' || (select count(*) from players) || ' players, ' || (select count(*) from passes) || ' passes, the last shift at ' || (select max(started_at) from sessions)"

  doing='changing one for the other: see which of tarifas, tarifas_new and tarifas_before there are'
  # all that holds the database open: every web server and city here, and the door for the cities on other machines (`gate-db`), which come back by themselves once it opens again
  mapfile -t names < <(docker ps --format '{{.Names}}' | { grep -E '^tarifas-((web|city|city-[a-z]+)-(blue|green)|gate-db)-[0-9]+$' || true; })
  stopped=("${names[@]}")
  [ ${#names[@]} = 0 ] || docker stop "${names[@]}" > /dev/null
  sql tarifas-db-1 -d postgres <<< "select pg_terminate_backend(pid) from pg_stat_activity where datname in ('tarifas', 'tarifas_new', 'tarifas_before')" > /dev/null # whoever is left, like somebody with psql
  sql tarifas-db-1 -d postgres <<< 'drop database if exists tarifas_before'
  sql tarifas-db-1 -d postgres <<< 'alter database tarifas rename to tarifas_before'
  sql tarifas-db-1 -d postgres <<< 'alter database tarifas_new rename to tarifas'
  [ ${#names[@]} = 0 ] || docker start "${names[@]}" > /dev/null
  stopped=()
  web=$(printf '%s\n' "${names[@]}" | sed -n '/-web-/{p;q}')
  [ -z "$web" ] || docker exec "$web" node tools/db.mjs # what has changed in the database since that copy was made
  echo 'done. What was there before is tarifas_before, until the next time'
  if [ -s "${SRV:-/srv}/far" ]; then echo "Now start these cities again, each on its own machine, because they still know the players of before: $(cut -d' ' -f1 "${SRV:-/srv}/far" | tr '\n' ' ')"; fi
}

case ${1:-} in
  '' | now) copy "$@" ;;
  restore) restore "${2:-}" ;;
  *) echo "deploy/backup.sh [now | restore [day]]"; exit 1 ;;
esac
