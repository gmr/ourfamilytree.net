# Builds frontend/overview.js (the 100% overview map geometry) from the U.S. Census Bureau 2010
# county cartographic boundary file gz_2010_us_050_00_500k.json (copy: github.com/kjhealy/us-county,
# data/geojson). Run: python3 tools/overview_geo.py (needs shapely) in a folder holding cb500k.json.
import json
from shapely.geometry import shape, box, mapping, LineString, MultiLineString
from shapely.ops import unary_union, linemerge
from shapely.ops import polylabel
d=json.load(open('cb500k.json',encoding='latin-1'))
F0=box(-74.745,40.64,-73.89,41.14); FM=box(-74.745,40.49,-73.40,41.52)
CLIP=box(-74.95,40.35,-73.20,41.70)
ST={'34':'NJ','36':'NY','09':'CT','42':'PA'}
out=[];geoms={}
for f in d['features']:
    p=f['properties'];st=ST.get(p['STATE'])
    if not st:continue
    g=shape(f['geometry'])
    if not g.intersects(CLIP):continue
    g=g.intersection(CLIP)
    if g.is_empty:continue
    geoms.setdefault(st,[]).append(g)
    g=g.simplify(0.0012,preserve_topology=True)
    polys=[g] if g.geom_type=='Polygon' else list(g.geoms)
    rings=[[[round(y,4),round(x,4)] for x,y in pp.exterior.coords] for pp in polys if pp.geom_type=='Polygon' and pp.area>2e-6]
    lab={}
    for k,fr in (('f0',F0),('fm',FM)):
        a=g.intersection(fr)
        if a.is_empty or a.area<4e-4: continue
        big=max([a] if a.geom_type=='Polygon' else [x for x in a.geoms if x.geom_type=='Polygon'],key=lambda x:x.area)
        pt=polylabel(big,0.001);lab[k]=[round(pt.y,4),round(pt.x,4)]
    out.append({'s':st,'n':p['NAME'],'r':rings,'l':lab})
# state lines: shared boundary between state unions
U={k:unary_union(v) for k,v in geoms.items()}
lines=[]
for a,b in (('NJ','NY'),('NY','CT'),('NJ','PA'),('NY','PA')):
    if a in U and b in U:
        i=U[a].boundary.intersection(U[b].boundary)
        if i.is_empty:continue
        parts=[i] if i.geom_type=='LineString' else [x for x in getattr(i,'geoms',[]) if x.geom_type in('LineString','MultiLineString')]
        flat=[]
        for x in parts: flat+= [x] if x.geom_type=='LineString' else list(x.geoms)
        m=linemerge(MultiLineString(flat))
        for ls in ([m] if m.geom_type=='LineString' else list(m.geoms)):
            ls=ls.simplify(0.0012)
            if ls.length>0.01: lines.append([[round(y,4),round(x,4)] for x,y in ls.coords])
js='/* Overview map geometry: present-day county outlines from the U.S. Census Bureau 2010 cartographic\n   boundary file (gz_2010_us_050_00_500k, 1:500,000), clipped to the map region and simplified to about\n   130 m. Copy used: https://github.com/kjhealy/us-county. Built by tools/overview_geo.py. */\nconst OVG='+json.dumps({'c':out,'sl':lines},separators=(',',':'))+';\n'
open('overview.js','w').write(js);print(len(js),len(out),len(lines),sum(len(r) for c in out for r in c['r']))

# ---- Step 2: rivers (run after step 1). Needs ne_10m_rivers_lake_centerlines.json and
# ne_10m_rivers_north_america.json from github.com/nvkelso/natural-earth-vector (geojson/).
# The Hudson is taken from the county boundaries along it (hudson part below).
import json
from shapely.geometry import shape, box, MultiLineString
from shapely.ops import unary_union, linemerge
d=json.load(open('cb500k.json',encoding='latin-1'))
CLIP=box(-74.3,40.55,-73.7,41.75)
W={('34','003'),('34','017'),('36','087'),('36','071')}; E={('36','119'),('36','005'),('36','061'),('36','079'),('36','027')}
w=[];e=[]
for f in d['features']:
    k=(f['properties']['STATE'],f['properties']['COUNTY'])
    if k in W: w.append(shape(f['geometry']))
    if k in E: e.append(shape(f['geometry']))
i=unary_union(w).boundary.intersection(unary_union(e).boundary).intersection(CLIP)
parts=[x for x in (i.geoms if hasattr(i,'geoms') else [i]) if x.geom_type in ('LineString','MultiLineString')]
flat=[]
for x in parts: flat+=[x] if x.geom_type=='LineString' else list(x.geoms)
m=linemerge(MultiLineString(flat))
ls=[m] if m.geom_type=='LineString' else list(m.geoms)
out=[]
for l in ls:
    l=l.simplify(0.0008)
    if l.length>0.02: out.append({'n':'Hudson','p':[[round(y,4),round(x,4)] for x,y in l.coords]})
print([(len(o['p']),o['p'][0],o['p'][-1]) for o in out])
json.dump(out,open('hudson.json','w'))
