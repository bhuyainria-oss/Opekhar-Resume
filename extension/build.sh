#!/bin/sh
# Makes both downloads from one source. The drafts for open questions come from the site, so there is only one text to maintain
set -e; cd "$(dirname "$0")"; cp ../js/answers.js src/answers.js; rm -f opekhar-autofill.zip opekhar-safari.zip
(cd src && zip -X -q -r ../opekhar-autofill.zip .)
# Safari: the same files with a manifest of its own and two larger icons. The version always comes from src
T=$(mktemp -d); cp -R src/. "$T"; cp safari/icons/*.png "$T/icons/"; V=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' src/manifest.json); sed "s/\"version\": \"[^\"]*\"/\"version\": \"$V\"/" safari/manifest.json > "$T/manifest.json"; D=$(pwd); (cd "$T" && zip -X -q -r "$D/opekhar-safari.zip" .); rm -rf "$T"
