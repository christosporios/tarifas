# Working in a Brig sandbox

You can run the game, the city server and Claude Code in a [Brig](https://github.com/brig-sh/brig) sandbox, a small virtual machine. The agent works on this checkout, and reaches only the hosts the game needs.

    .brig/run.sh            # the game and the city, then Claude Code
    .brig/run.sh serve      # the game and the city alone, with their logs
    .brig/run.sh shell      # the game and the city, then a shell
    .brig/run.sh logs       # the logs of a sandbox that is running
    .brig/run.sh plan       # what a run gets, without starting anything
    .brig/run.sh recreate   # after a change to the Brigfile or a policy
    .brig/run.sh stop       # stop the sandbox
    .brig/run.sh rm         # remove it, with its disk and its database

The same through npm or make, whichever you type more easily:

    npm run brig            # and: npm run brig -- serve
    make brig               # and: make brig-serve, make brig ARGS=--continue

The game is on http://localhost:5180 and `/admin` beside it, as with `npm run dev`. It follows a change to the code within a few seconds, whether the agent makes it in the sandbox or you make it on the host. Arguments after `run.sh` go to Claude Code: `.brig/run.sh --continue`.

## Before the first run

1. Install Brig: https://github.com/brig-sh/brig/blob/main/docs/install.md
2. Store your Claude Code login: `brig secret import claude-code`
3. Store a GitHub token: `gh auth token | brig secret create gh-token`
4. Put the game's keys in `.env.keys`, as `.env.example` says. Without them you can drive, but nobody talks.

The first run shows what the sandbox gets and asks you to approve it. Brig asks again when the `Brigfile`, `.brig/profile.yaml` or a policy in `.brig/` changes. It does not ask for a change to `.brig/dev.sh` or `.brig/run.sh`, which are code of the repository like the rest. The first run also downloads Node 24 and the packages.

## What the sandbox reaches

| What | How | Where the credential is |
| --- | --- | --- |
| Claude Code | a route to `api.anthropic.com` (`.brig/claude.yaml`) | on the host |
| `git fetch`, `git push` | a route to `github.com`, for `christosporios/tarifas` and forks named `tarifas` (`.brig/github.yaml`) | on the host |
| `gh` | a route to `api.github.com`, for `christosporios/tarifas` | on the host |
| The game: Claude, ElevenLabs, TypeSafe, Stripe, Resend | directly (`.brig/egress.yaml`) | in `.env.keys`, which the agent can read |
| The news feeds, `nodejs.org`, `registry.npmjs.org` | directly | none |

Every other host is refused. To let the game reach a new one, add it to `.brig/egress.yaml` and run `.brig/run.sh recreate`.

The keys in `.env.keys` are inside the sandbox, because the game reads them from the checkout. Use keys with a spending limit.

## GitHub in the sandbox

`git fetch` works on `origin` as it is. `git push` goes where your token may write: `origin`, or a fork of yours named `tarifas` that you add as a remote.

`gh` needs the repository named:

    gh pr view 123 -R github-api.brig.internal/christosporios/tarifas

| Command | In the sandbox |
| --- | --- |
| `gh pr list`, `gh pr view`, `gh issue list`, `gh issue view` | works |
| `gh run list`, `gh api` with a `GET` on this repository | works |
| a reply to a review thread, and resolving one | works |
| `gh pr checks`, `gh pr status` | refused: they ask GitHub for more than this repository |
| `gh run view` | fails: it follows links to `api.github.com`. Use `gh api repos/christosporios/tarifas/actions/runs/<id>/jobs` |
| `gh pr create`, `gh pr merge`, `gh pr comment`, a review | refused: do these on the host |

To allow a change, add its mutation to `.brig/github.yaml`.

## What is kept

| What | Where | Until |
| --- | --- | --- |
| Your changes | this checkout | you remove them |
| The database and Node 24 | the sandbox's home, on the host | `.brig/run.sh rm` |
| `node_modules` and `.next` | the sandbox's disk | `.brig/run.sh stop`. The next run installs again |

The sandbox has a database of its own. It does not see `.data` of the checkout, so a game that runs on the host at the same time keeps its own. The same holds for `node_modules` and `.next`.

## Limits

- The game and the city use ports 5180 and 5181 of the host. Stop a game that runs on the host first.
- In a git worktree, `git` does not work inside the sandbox. The game and Claude Code do.
- `npm run fetch` and the other tools that download the map need hosts that `.brig/egress.yaml` does not allow. Run them on the host.
- `npm run phone` does not reach a sandbox. Run the game on the host for that.

Inside the sandbox, `.brig/dev.sh --restart` starts the game and the city again, for example after a change to `package-lock.json`.

## When something fails

| What you see | What to do |
| --- | --- |
| Claude Code says that the credential of route anthropic could not be resolved | The stored login is stale. Run `brig secret import claude-code` on the host, then start again |
| `git push` is denied | The token may not write to that repository. Push to a fork of yours named `tarifas` |
| Brig says that the lease expired | Run `brig login` with the address it names |
| The game cannot reach a host | Add the host to `.brig/egress.yaml`, then `.brig/run.sh recreate`, which asks you to approve the change |
