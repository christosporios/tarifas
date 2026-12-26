#!/bin/bash
# Entry point of the Brigfile's dev target. Runs inside the Brig sandbox,
# never on the host: .brig/run.sh starts it. See docs/brig.md.
#
#   dev.sh [claude args...]   the game and the city in the background, then Claude Code
#   dev.sh --shell            the same, then a shell
#   dev.sh --serve            the game and the city alone, with their logs, until Ctrl-C
#   dev.sh --restart          start the game and the city again, then return
#   dev.sh --stop             stop them
#
# What is kept where:
#   $HOME/.local/share/tarifas   Node 24 and the game's database. The guest home
#                                survives `brig stop` and goes with `brig rm`.
#   /var/lib/tarifas             node_modules and .next. The sandbox's own disk
#                                is fast and is emptied by `brig stop`, so the
#                                next run installs again, from npm's cache in
#                                the guest home.
# All three are mounted over the project's node_modules, .next and .data, so
# the guest's Linux builds and its database never mix with the host's.
set -euo pipefail

fail() {
  echo "brig-dev: $*" >&2
  exit 1
}
say() { echo "brig-dev: $*" >&2; }

[ -n "${BRIG_PROJECT:-}" ] || fail "runs inside a Brig sandbox only. On the host, run: .brig/run.sh"
cd "$BRIG_PROJECT"

mode=agent
case "${1:-}" in
  --shell | --serve | --restart | --stop) mode=${1#--}; shift ;;
esac

keep="$HOME/.local/share/tarifas"
disk=/var/lib/tarifas
deps="$disk/deps"
logs=/var/log/tarifas
run=/run/tarifas
mkdir -p "$keep" "$disk" "$logs" "$run"

# The game and the city get none of what the routes hand Claude Code and gh.
# With ANTHROPIC_BASE_URL the game's own requests to Claude would go to
# Claude Code's route, which refuses them.
plain=(env -u ANTHROPIC_BASE_URL -u CLAUDE_CODE_OAUTH_TOKEN -u GH_HOST -u GH_ENTERPRISE_TOKEN -u BRIG_ROUTE_GITHUB_TOKEN)

stop_one() {
  local pidfile="$run/$1.pid" pid sid
  [ -f "$pidfile" ] || return 0
  pid=$(cat "$pidfile")
  rm -f "$pidfile"
  # Each server leads a session of its own (setsid). A pid that leads none is
  # no longer the server.
  sid=$(sed 's/.*) //' "/proc/$pid/stat" 2> /dev/null | cut -d ' ' -f 4) || true
  [ "$sid" = "$pid" ] || return 0
  kill -TERM -- "-$pid" 2> /dev/null || return 0
  for _ in $(seq 1 40); do
    kill -0 -- "-$pid" 2> /dev/null || return 0
    sleep 0.25
  done
  kill -KILL -- "-$pid" 2> /dev/null || true
}

stop_servers() {
  stop_one game
  stop_one city
}

# Node, in the major version that package.json asks for. The image has
# another. The newest release of that major is fetched once and kept in the
# guest home. The checksum guards against a truncated download.
node_ready() {
  local major have arch base tmp name node_dir
  major=$(sed -n 's/.*"node": *"\([0-9][0-9]*\).*/\1/p' package.json | head -n 1)
  [ -n "$major" ] || fail "package.json names no Node version under engines"
  have=$(node -p 'process.versions.node.split(".")[0]' 2> /dev/null || true)
  [ "$have" = "$major" ] && return 0
  node_dir="$keep/node-v$major"
  if [ ! -x "$node_dir/bin/node" ]; then
    case $(uname -m) in
      aarch64 | arm64) arch=arm64 ;;
      x86_64) arch=x64 ;;
      *) fail "no Node build for $(uname -m)" ;;
    esac
    base="https://nodejs.org/dist/latest-v$major.x"
    # Beside the target, on the same filesystem, so the mv below is a rename
    # and an interrupted install never looks like a complete one.
    tmp=$(mktemp -d "$keep/.node.XXXXXX")
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
    name=$(awk -v end="-linux-$arch.tar.gz" 'substr($2, length($2) - length(end) + 1) == end { print $2 }' "$tmp/SHASUMS256.txt" | head -n 1)
    [ -n "$name" ] || fail "nodejs.org lists no Node $major for linux-$arch"
    say "installing ${name%.tar.gz}"
    curl -fsSL "$base/$name" -o "$tmp/$name"
    (cd "$tmp" && grep " $name\$" SHASUMS256.txt | sha256sum -c --quiet -) ||
      fail "the download of $name does not match its checksum"
    mkdir "$tmp/node"
    tar -xzf "$tmp/$name" -C "$tmp/node" --strip-components=1 --no-same-owner
    rm -rf "$node_dir"
    mv "$tmp/node" "$node_dir"
    rm -rf "$tmp"
    trap - EXIT
  fi
  export PATH="$node_dir/bin:$PATH"
  # For `brig sh --target dev`, which opens a login shell.
  echo "export PATH=\"$node_dir/bin:\$PATH\"" > /etc/profile.d/tarifas.sh
}

# node_modules for package-lock.json, installed beside the project and
# mounted over it. `npm ci` cannot run on the mount itself: it removes
# node_modules first, and a mount point cannot be removed.
deps_fresh() {
  [ -f "$deps/ok" ] && [ "$(cat "$deps/ok")" = "$(node --version)" ] &&
    cmp -s package.json "$deps/package.json" && cmp -s package-lock.json "$deps/package-lock.json"
}

deps_ready() {
  deps_fresh && return 0
  say "installing the packages of package-lock.json"
  stop_servers
  # Lazily, if something still has a file of it open: the old packages go
  # once that lets go, and the new ones are mounted either way.
  if mountpoint -q node_modules; then umount node_modules || umount -l node_modules; fi
  mkdir -p "$deps"
  rm -f "$deps/ok"
  cp package.json package-lock.json "$deps/"
  (cd "$deps" && npm ci --no-audit --no-fund < /dev/null) || fail "npm ci failed"
  node --version > "$deps/ok"
}

mounts_ready() {
  local dir src
  mkdir -p "$deps/node_modules" "$disk/next" "$keep/data"
  chmod 700 "$keep/data"
  for dir in node_modules .next .data; do
    if [ -L "$dir" ]; then
      fail "$dir is a symlink, which leads out of the project in the sandbox. Remove the link on the host"
    fi
    case $dir in
      node_modules) src="$deps/node_modules" ;;
      .next) src="$disk/next" ;;
      .data) src="$keep/data" ;;
    esac
    mkdir -p "$dir"
    mountpoint -q "$dir" || mount --bind "$src" "$dir"
  done
}

# The project arrives on a share that the host user owns, so git reports
# dubious ownership until the guest trusts it.
git_ready() {
  if [ -f .git ]; then
    say "this checkout is a git worktree, so git does not work in the sandbox. The game and Claude Code do"
    return 0
  fi
  git rev-parse --git-dir > /dev/null 2>&1 && return 0
  git -C "$HOME" config --global --add safe.directory "$BRIG_PROJECT"
}

# What `npm run dev` and `npm run city` start, with two differences. Both
# listen on every address of the guest and not on localhost alone, so the
# ports that Brig publishes reach them. And both run without the variables
# of the routes (plain, above).
start_servers() {
  stop_servers
  setsid "${plain[@]}" CITY_HOST=0.0.0.0 node_modules/.bin/tsx server/index.ts \
    > "$logs/city.log" 2>&1 < /dev/null &
  echo $! > "$run/city.pid"
  # The share brings no file events for an edit made on the host, so the
  # watcher looks at the files every two seconds (next.config.ts).
  setsid "${plain[@]}" WATCH_POLL_MS=2000 bash -c \
    'node tools/db.mjs && node tools/pieces.mjs && exec node_modules/.bin/next dev -H 0.0.0.0 -p 5180' \
    > "$logs/game.log" 2>&1 < /dev/null &
  echo $! > "$run/game.pid"
  say "the game is starting on port 5180 and the city on 5181; their logs are $logs/game.log and $logs/city.log"
  [ -f .env.keys ] || say "there is no .env.keys, so you can drive but nobody talks. See .env.example"
}

if [ "$mode" = stop ]; then
  stop_servers
  exit 0
fi

node_ready
deps_ready
mounts_ready
git_ready
start_servers

case $mode in
  restart)
    exit 0
    ;;
  serve)
    trap stop_servers EXIT
    tail -n +1 -F "$logs/game.log" "$logs/city.log" || true
    exit 0
    ;;
  shell)
    exec bash "$@"
    ;;
esac

note="You are in a Brig sandbox. The game already runs here on port 5180 and \
the city server on port 5181. Their logs are $logs/game.log and $logs/city.log. \
Do not start them with npm run dev or npm run city. To restart them, or after a \
change to package-lock.json, run: .brig/dev.sh --restart. gh reaches GitHub \
through a route, so name the repository: \
-R github-api.brig.internal/christosporios/tarifas. Only the hosts in \
.brig/egress.yaml answer."
exec claude --append-system-prompt "$note" "$@"
