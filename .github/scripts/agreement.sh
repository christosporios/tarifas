#!/usr/bin/env bash
# Whether the author of a pull request has agreed to CLA.md: the sentence at its end, in a comment of their own here or in an earlier pull request.
# Needs GH_TOKEN, AT (owner/repo), PR (its number). DRY=1 only prints, NEW=1 leaves alone what has an answer already.
set -euo pipefail
NAME='Contributor Agreement'
SAYS='I have read the Contributor Agreement \(CLA\.md, version 1\.0\) and I agree to it'
FOUNDERS=' christosporios dionyziz '
# They agreed by mail, which GitHub cannot see: their names, with a space on both sides.
ELSEWHERE=' angelospk eliac7 gioiliop7 javapapo kougioulis pmoust '

read -r who kind sha < <(gh api "repos/$AT/pulls/$PR" --jq '"\(.user.login) \(.user.type) \(.head.sha)"')
if [ -n "${NEW:-}" ]; then
  has=$(gh api "repos/$AT/commits/$sha/status?per_page=100" --jq ".statuses[] | select(.context == \"$NAME\") | .state")
  [ -z "$has" ] || exit 0
fi
# All the answer first, then grep: one that stops at its first match breaks the pipe, and pipefail calls that a no. When GitHub does not answer we stop, rather than tell somebody who has agreed that they have not.
comments() { all=$(gh api --paginate "repos/$AT/issues/$1/comments" --jq "$2") || exit 1; }
# Whoever explains the sentence quotes it: only a line that begins with it counts, with or without the > of CLA.md
said() { comments "$1" ".[] | select(.user.login == \"$who\") | .body"; grep -qE "^>? *$SAYS" <<< "$all"; }
agreed() {
  [[ $kind == Bot || $FOUNDERS == *" $who "* || $ELSEWHERE == *" $who "* ]] && return
  said "$PR" && return
  earlier=$(gh api -X GET search/issues -f q="repo:$AT is:pr author:$who commenter:$who \"I have read the Contributor Agreement\"" --jq '.items[].number') || exit 1
  for n in $earlier; do said "$n" && return; done
  return 1
}
if agreed; then state=success text='Agreed'; else state=failure text='The sentence at the end of CLA.md is missing, as a comment'; fi
echo "#$PR by $who: $state"
[ -n "${DRY:-}" ] && exit 0
gh api "repos/$AT/statuses/$sha" -f state=$state -f context="$NAME" -f description="$text" -f target_url="https://github.com/$AT/blob/main/CLA.md" > /dev/null
MARK='<!-- agreement -->'
[ $state = failure ] || exit 0
comments "$PR" '.[].body'
if ! grep -qF "$MARK" <<< "$all"; then
  gh pr comment "$PR" --repo "$AT" --body "$MARK
Ευχαριστούμε, @$who! Για να μπει αυτό στο παιχνίδι, χρειάζεται πρώτα να συμφωνήσεις με το [Contributor Agreement](https://github.com/$AT/blob/main/CLA.md), μία φορά για όλα σου τα pull requests. Διάβασέ το και, αν συμφωνείς, γράψε εδώ σε σχόλιο, με το όνομά σου:

\`\`\`
I have read the Contributor Agreement (CLA.md, version 1.0) and I agree to it, also for everything I have contributed before. My name is [full name].
\`\`\`

*Thank you! Before this can be merged, please read the agreement and, if you agree, post the sentence above as a comment here, with your name. Once is enough for all your pull requests.*"
fi
