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
# preview/approvals.html is a hand-made sample of the approval page (sample data, no server); keep it across builds.
KEEP=""; [ -f preview/approvals.html ] && KEEP="$(mktemp)" && cp preview/approvals.html "$KEEP"
rm -rf preview && mkdir -p preview
[ -n "$KEEP" ] && mv "$KEEP" preview/approvals.html && chmod 644 preview/approvals.html
cat $F/overview.js $F/basemap.js $F/townships.js $F/terrain.js $F/region2.js $F/region2-lines.js $F/counties1830.js $F/region3.js $F/region3-lines.js $F/region3-terrain.js \
    $F/app.js $F/basemap-map.js $F/region3-map.js $F/region2-map.js > preview/app.js
cp $F/vendor/maplibre-gl.js preview/maplibre-gl.js
# the site's own fonts and tab icon (index.html refers to them by relative path)
cp -r $F/fonts preview/fonts && cp $F/favicon.svg preview/favicon.svg
# Page addresses: the live site uses /records, /names, /about. The preview can sit in a sub-folder of another host
# (for example raw.githack.com/.../preview/), so its tabs use records.html etc. next to index.html instead.
OLD1="const PAGE_OF_PATH={'/':'map','/index.html':'map','/records':'records','/names':'names','/about':'about'};"
OLD2="const PATH_OF={map:'/',records:'/records',names:'/names',about:'/about'};"
NEW1="const _PB=location.pathname.replace(/[^/]*\$/,'');const PAGE_OF_PATH={[_PB]:'map',[_PB+'index.html']:'map',[_PB+'records.html']:'records',[_PB+'names.html']:'names',[_PB+'about.html']:'about'};"
NEW2="const PATH_OF={map:_PB+'index.html',records:_PB+'records.html',names:_PB+'names.html',about:_PB+'about.html'};"
grep -qF "$OLD1" preview/app.js && grep -qF "$OLD2" preview/app.js || { echo "page address lines not found in app.js" >&2; exit 1; }
python3 -c "import sys;p='preview/app.js';s=open(p).read();s=s.replace(sys.argv[1],sys.argv[3]).replace(sys.argv[2],sys.argv[4]);open(p,'w').write(s)" "$OLD1" "$OLD2" "$NEW1" "$NEW2"
VER="$(cat tools/preview_version.txt)"
BANNER='<div role="note" style="position:relative;z-index:9999;background:#7a1f2b;color:#fff;font:700 15px/1.4 system-ui,sans-serif;padding:10px 16px;text-align:center;letter-spacing:.02em;border-bottom:4px solid #f2c94c"><span style="font-size:20px;letter-spacing:.14em">PREVIEW</span> · '"$VER"' · Not the live website. Records are read from ourfamilytree.net; nothing here can change them.</div>'
sed -e "s#<script src=\"data.js\"></script>#<script src=\"$DATA_URL\"></script>#" \
    -e 's#<meta charset=utf8>#<meta charset=utf8><meta name=robots content="noindex,nofollow">#' \
    -e "s|</style></head><body>|</style></head><body>$BANNER|" \
    -e 's|href="/records"|href="records.html"|; s|href="/names"|href="names.html"|; s|href="/about"|href="about.html"|; s|href="/"|href="index.html"|' \
    $F/index.html > preview/index.html
grep -q "$DATA_URL" preview/index.html || { echo "data.js tag not found in index.html" >&2; exit 1; }
for p in records names about; do cp preview/index.html preview/$p.html; done
printf 'User-agent: *\nDisallow: /\n' > preview/robots.txt
echo '<!doctype html><meta charset=utf8><meta name=robots content=noindex><title>Preview</title><p>Not found. <a href="/">Open the preview</a>.' > preview/404.html
# Optional preview-only overlay (never on the live site): tools/preview_extra.js, loaded after app.js.
if [ -f tools/preview_extra.js ]; then cp tools/preview_extra.js preview/preview-extra.js
  for p in index records names about; do sed -i 's#</body>#<script src="preview-extra.js"></script></body>#' preview/$p.html; done; fi
# Optional preview-only data overlay (never on the live site): tools/preview_data.js, loaded right after data.js
# and before app.js. It may only add to this page's in-memory copy of the data.
if [ -f tools/preview_data.js ]; then cp tools/preview_data.js preview/preview-data.js
  for p in index records names about; do python3 -c "import sys;p=sys.argv[1];t=sys.argv[2];s=open(p).read();assert s.count(t)==1;open(p,'w').write(s.replace(t,t+'<script src=\"preview-data.js\"></script>'))" preview/$p.html "<script src=\"$DATA_URL\"></script>"; done; fi
echo "preview built: $(ls preview | tr '\n' ' ')"
