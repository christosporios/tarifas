#!/bin/sh
# Starts the Brigfile's dev target, on the host. See docs/brig.md.
#
#   run.sh [claude args...]   the game and the city in the background, then Claude Code
#   run.sh serve              the game and the city alone, with their logs
#   run.sh shell              the game and the city in the background, then a shell
#   run.sh logs               follow the logs of a sandbox that is running
#   run.sh plan               what a run gets, booting nothing
#   run.sh recreate           after a change to the Brigfile or a policy: a new sandbox, the same database
#   run.sh stop | rm          stop the sandbox, or remove it with its disk and its database
#
# A Brigfile cannot publish a port, so this does: the game on
# http://localhost:5180, and the city on 5181, where the page looks for it.
set -eu

cd "$(dirname "$0")/.."

BRIG=${BRIG:-brig}
target=dev

fail() {
  echo "brig: $*" >&2
  exit 1
}

command -v "$BRIG" > /dev/null 2>&1 ||
  fail "brig is not installed. See https://github.com/brig-sh/brig/blob/main/docs/install.md"

cmd=run
case "${1:-}" in
  serve | shell | logs | plan | recreate | stop | rm) cmd=$1; shift ;;
esac

game=127.0.0.1:5180:5180
city=127.0.0.1:5181:5181

case $cmd in
  plan)
    exec "$BRIG" plan --target "$target" --publish "$game" --publish "$city"
    ;;
  stop | rm)
    exec "$BRIG" "$cmd" --target "$target"
    ;;
  logs)
    exec "$BRIG" sh --target "$target" -- tail -n 50 -F /var/log/tarifas/game.log /var/log/tarifas/city.log
    ;;
esac

# The sandbox mounts its own node_modules, .next and .data over these, and a
# symlink would lead it out of the project. Checked here, so nothing boots
# for a run that cannot work.
for dir in node_modules .next .data; do
  if [ -L "$dir" ]; then
    fail "$dir is a symlink. The sandbox mounts its own $dir there, so remove the link (rm $dir) or run from a full clone."
  fi
done
if [ -f .git ]; then
  echo "brig: this checkout is a git worktree, so git does not work inside the sandbox. The game and Claude Code do." >&2
fi
if [ -f .env.keys ]; then
  echo "brig: the sandbox mounts this checkout, so the agent can read the keys in .env.keys." >&2
fi
echo "brig: the game will be on http://localhost:5180 once it has started" >&2

case $cmd in
  # Brig keeps a sandbox as it was approved. This asks you to approve what
  # changed, then boots a new one on the same guest home.
  recreate) set -- --recreate ;;
  serve) set -- -- .brig/dev.sh --serve ;;
  shell) set -- -- .brig/dev.sh --shell ;;
  # With no arguments for Claude Code, the target's own args, so the
  # approval of a plain run stays the same.
  run) [ $# -eq 0 ] || set -- -- .brig/dev.sh "$@" ;;
esac
exec "$BRIG" run --target "$target" --publish "$game" --publish "$city" "$@"
