#!/bin/sh
# site.sh <folder>, in the finished image of a release: what our own apps on a computer fetch to play the game as it is there. .github/workflows/for-apps.yml runs it, deploy/apps.sh puts it online
set -e
mkdir -p "$1/bundle/pics" "$1/native"
node native/web/pics.mjs "$1/bundle/pics"
FILE_VERSIONS=$(node tools/versions.mjs); export FILE_VERSIONS
node native/web/bundle.mjs "$1/bundle"; node native/tools/list.mjs "$1/bundle" "$1/native" site
mv "$1/native/now" "$1/native.json"; mv "$1/bundle/pics" "$1/native-pics"; rm -rf "$1/bundle"
