#!/bin/sh
# Makes the download: the drafts for open questions come from the site, so there is only one text to maintain
cd "$(dirname "$0")" && cp ../js/answers.js src/answers.js && rm -f opekhar-autofill.zip && cd src && zip -X -q -r ../opekhar-autofill.zip .
