# Builds frontend/overview.js (the overview map shown at 100%) from the U.S. Census Bureau 2010 county
# cartographic boundary file gz_2010_us_050_00_500k.json (copy: github.com/kjhealy/us-county, data/geojson).
# Run: python3 tools/overview_geo.py cb500k.json frontend/overview.js  (needs shapely). The second argument is the
# current overview.js: its Passaic and Hudson courses (rv) are kept. How the Hudson was derived from the county
# edges along it is in git history (commit 35ba6ac).
import json,sys
from shapely.geometry import shape, box, MultiLineString
from shapely.ops import unary_union, linemerge, polylabel
src=sys.argv[1]; old=sys.argv[2]
d=json.load(open(src,encoding='latin-1'))
CLIP=box(-75.45,40.20,-72.75,41.80)      # drawn (a margin beyond the frame so panning shows no gap)
WF=box(-75.20,40.35,-73.10,41.62)        # the 100% frame: labels are placed inside it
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
    g=g.simplify(0.0014,preserve_topology=True)
    polys=[g] if g.geom_type=='Polygon' else [x for x in g.geoms if x.geom_type=='Polygon']
    rings=[[[round(y,4),round(x,4)] for x,y in pp.exterior.coords] for pp in polys if pp.area>3e-6]
    if not rings: continue
    a=g.intersection(WF);lab=None
    if not a.is_empty and a.area>4e-4:
        big=max([a] if a.geom_type=='Polygon' else [x for x in a.geoms if x.geom_type=='Polygon'],key=lambda x:x.area)
        pt=polylabel(big,0.001);lab=[round(pt.y,4),round(pt.x,4)]
    out.append({'s':st,'n':p['NAME'],'r':rings,'l':lab})
U={k:unary_union(v) for k,v in geoms.items()}
lines=[]
for a,b in (('NJ','NY'),('NY','CT'),('NJ','PA'),('NY','PA')):
    if a in U and b in U:
        i=U[a].boundary.intersection(U[b].boundary)
        if i.is_empty:continue
        parts=[i] if i.geom_type=='LineString' else [x for x in getattr(i,'geoms',[]) if x.geom_type in('LineString','MultiLineString')]
        flat=[]
        for x in parts: flat+=[x] if x.geom_type=='LineString' else list(x.geoms)
        m=linemerge(MultiLineString(flat))
        for ls in ([m] if m.geom_type=='LineString' else list(m.geoms)):
            ls=ls.simplify(0.0012)
            if ls.length>0.01: lines.append({'p':[[round(y,4),round(x,4)] for x,y in ls.coords],'w':1 if 'PA' in (a,b) else 0})
s=open(old).read();rv=[r for r in json.loads(s[s.index('=')+1:s.rindex(';')])['rv'] if r['n']!='Delaware']
js=('/* Overview map geometry: present-day county outlines from the U.S. Census Bureau 2010 cartographic\n'
 '   boundary file (gz_2010_us_050_00_500k, 1:500,000), clipped to the region and simplified to about 150 m.\n'
 '   Copy used: https://github.com/kjhealy/us-county. State lines are the shared county edges; the New Jersey and\n'
 '   New York lines with Pennsylvania follow the Delaware River (w:1). Passaic River: Natural Earth 1:10m\n'
 '   (https://github.com/nvkelso/natural-earth-vector); Hudson River: the county edges along it.\n'
 '   Built by tools/overview_geo.py. */\nconst OVG='+json.dumps({'c':out,'sl':lines,'rv':rv},separators=(',',':'))+';\n')
open(old,'w').write(js)
print(len(js),len(out),[(c['s'],c['n']) for c in out if c['l']])
