#!/bin/sh
# usage: mkdirs.sh outdir data.js [rows.js]
# Builds a folder the tests can serve: the page (frontend/ in the order site.rs reads it), the data copy, and optional name rows.
set -e
O=$1; D=$2; X=${3:-}; F="$(dirname "$0")/../../frontend"
rm -rf "$O"; mkdir -p "$O"
cat $F/overview.js $F/basemap.js $F/townships.js $F/terrain.js $F/region2.js $F/region2-lines.js $F/counties1830.js $F/app.js $F/basemap-map.js $F/region2-map.js > "$O/app.js"
cp "$D" "$O/data.js"; cp $F/vendor/maplibre-gl.js "$O/maplibre-gl.js"; cp $F/favicon.svg "$O/"; cp -r $F/fonts "$O/fonts"
python3 - "$O" "$X" "$F" <<'PY'
import sys
o,x,f=sys.argv[1:4]
s=open(f+'/index.html').read()
if x:
    t=open(x).read()
    open(o+'/rows.js','w').write('const NAMEROWS='+t.strip()+';\n' if x.endswith('.json') else t)
    s=s.replace('<script src="data.js"></script>','<script src="data.js"></script><script src="rows.js"></script>')
open(o+'/names.html','w').write(s)
PY
