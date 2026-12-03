#!/bin/sh
# Private preview build (never the live site). Makes a static copy of the page in ./preview from this branch's
# frontend/ files, in the same order as crates/oft-api/src/site.rs (APP_JS). The data is read, unchanged, from the
# live site's public /data.js, so the preview shows the published records and research and cannot change them.
# The built files are committed in preview/ on the development branch only, and served by the separate DigitalOcean
# static-site app "ourfamilytree-preview" (source directory /preview, no build step). Never merge preview/ into main.
# Optional: DATA_URL to read the data from somewhere else.
set -eu
DATA_URL="${DATA_URL:-https://ourfamilytree.net/data.js}"
F=frontend
rm -rf preview && mkdir -p preview
cat $F/overview.js $F/basemap.js $F/townships.js $F/terrain.js $F/region2.js $F/region2-lines.js $F/counties1830.js \
    $F/app.js $F/basemap-map.js $F/region2-map.js > preview/app.js
cp $F/vendor/maplibre-gl.js preview/maplibre-gl.js
BANNER='<div role="note" style="position:sticky;top:0;z-index:9999;background:#7a1f2b;color:#fff;font:700 15px/1.4 system-ui,sans-serif;padding:10px 16px;text-align:center;letter-spacing:.02em;border-bottom:4px solid #f2c94c"><span style="font-size:20px;letter-spacing:.14em">PREVIEW</span> &middot; Not the live website. Records are read from ourfamilytree.net; nothing here can change them.</div>'
sed -e "s#<script src=\"data.js\"></script>#<script src=\"$DATA_URL\"></script>#" \
    -e 's#<meta charset=utf8>#<meta charset=utf8><meta name=robots content="noindex,nofollow">#' \
    -e "s|</style></head><body>|</style></head><body>$BANNER|" \
    $F/index.html > preview/index.html
grep -q "$DATA_URL" preview/index.html || { echo "data.js tag not found in index.html" >&2; exit 1; }
printf 'User-agent: *\nDisallow: /\n' > preview/robots.txt
echo '<!doctype html><meta charset=utf8><meta name=robots content=noindex><title>Preview</title><p>Not found. <a href="/">Open the preview</a>.' > preview/404.html
echo "preview built: $(ls preview | tr '\n' ' ')"
