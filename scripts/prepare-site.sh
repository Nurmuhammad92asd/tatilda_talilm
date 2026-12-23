#!/bin/sh
# One allowlisted static output for GitHub Pages and Vercel.
set -eu
cd "$(dirname "$0")/.."
output=$(mktemp -d .site-build.XXXXXX)
trap 'rm -rf "$output"' EXIT HUP INT TERM
mkdir -p "$output/css" "$output/js" "$output/pages"
cp index.html sw.js "$output/"
cp css/style.css "$output/css/"
cp js/app.js js/data.js js/supabase-client.js js/personal-ranking.js "$output/js/"
cp pages/admin-ball.html pages/kirish.html pages/kitobxonlik.html pages/markaz.html pages/iq.html pages/oqituvchilar.html pages/reyting.html pages/shaxmat.html pages/sinf.html pages/sinflar.html pages/ustoz.html pages/topshiriqlar.html pages/boshqaruv.html pages/xabarlar.html "$output/pages/"
touch "$output/.nojekyll"
# Fail closed if private roster data ever returns to the canonical data module.
grep -Eq '^[[:space:]]*const STUDENTS = \[\];' "$output/js/data.js"
rm -rf public
mv "$output" public
trap - EXIT HUP INT TERM
printf 'Published only explicitly allowlisted static assets.\n'
