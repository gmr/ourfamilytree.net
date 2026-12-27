# Builds frontend/basemap.js: the continuous base map drawn under both research regions (land, water and present-day
# county outlines), so the map can be moved from Northern New Jersey to the Upper Susquehanna without a gap.
#   County outlines: U.S. Census Bureau 2020 cartographic boundary file cb_2020_us_county_500k (1:500,000),
#     https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_us_county_500k.zip . The file is clipped to the shoreline,
#     so the sea, the sounds, the bays and the Great Lakes are the water left between counties.
#   State lines: the shared edges of the counties of two states.
# Simplified to about 150 m (counties in and between the research regions; about 400 m further out) and 100 m (state lines). Present-day geography only.
# Run: python3 tools/basemap_geo.py <dir with cb_2020_us_county_500k.*> frontend/basemap.js   (needs shapely and pyshp)
import json,sys,os
import shapefile
from shapely.geometry import shape,box,MultiLineString
from shapely.ops import unary_union,linemerge
cbdir,out=sys.argv[1:3]
ST={'09':'CT','10':'DE','11':'DC','24':'MD','25':'MA','34':'NJ','36':'NY','39':'OH','42':'PA','44':'RI','50':'VT','51':'VA','54':'WV'}
# the third region, Virginia (Hampshire), lies south-west of the others (27 Dec 2026)
CLIP=box(-81.7,37.6,-71.0,44.6)
# the historical map's frame (FRAMEMAX): inside it, present-day county lines are shown only in the overview or with the
# County boundaries layer; outside it they are always shown, as in the second region's map
FRAME=box(-74.745,40.49,-73.40,41.52)
NEAR=box(-77.7,40.3,-73.1,43.5)
NEAR3=box(-81.0,37.8,-76.6,40.4)
r=shapefile.Reader(os.path.join(cbdir,'cb_2020_us_county_500k'))
fl=[f[0] for f in r.fields[1:]]
cs=[];U={}
def polys(g):
    return [g] if g.geom_type=='Polygon' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='Polygon']
for sr in r.iterShapeRecords():
    p=dict(zip(fl,sr.record))
    s=ST.get(p['STATEFP'])
    if not s:continue
    g=shape(sr.shape.__geo_interface__)
    if not g.intersects(CLIP):continue
    g=g.intersection(CLIP)
    U.setdefault(s,[]).append(g)
    # finer where people look closely (the two research regions and the land between them)
    near=g.intersects(NEAR) or g.intersects(NEAR3)
    g2=g.simplify(0.0015 if near else 0.004,preserve_topology=True)
    rr=[]
    for pp in polys(g2):
        if pp.area<4e-6:continue
        rr.append([[[round(y,4),round(x,4)] for x,y in ring.coords] for ring in [pp.exterior,*pp.interiors]])
    if rr:cs.append({'s':s,'n':p['NAME'],'f':1 if g.intersects(FRAME) else 0,'r':rr})
sl=[]
keys=sorted(U)
UN={k:unary_union(U[k]) for k in keys}
for i,a in enumerate(keys):
    for b in keys[i+1:]:
        if not UN[a].intersects(UN[b]):continue
        x=UN[a].boundary.intersection(UN[b].boundary)
        parts=[x] if x.geom_type=='LineString' else [y for y in getattr(x,'geoms',[]) if y.geom_type in('LineString','MultiLineString')]
        flat=[]
        for y in parts:flat+=[y] if y.geom_type=='LineString' else list(y.geoms)
        if not flat:continue
        m=linemerge(MultiLineString(flat)).simplify(0.001)
        for ln in ([m] if m.geom_type=='LineString' else list(m.geoms)):
            if ln.length<0.01:continue
            sl.append({'a':a,'b':b,'p':[[round(y,4),round(x,4)] for x,y in ln.coords]})
hdr=('/* The base map under the whole map: present-day county outlines from the U.S. Census Bureau 2020 cartographic boundary\n'
     '   file cb_2020_us_county_500k (1:500,000), https://www2.census.gov/geo/tiger/GENZ2020/shp/ , and the state lines\n'
     '   between them. Simplified to about 150 m. Built by tools/basemap_geo.py. c: counties (s state, n name, f 1 when the\n'
     '   county reaches the historical map\'s frame, r polygons of [lat, lon] rings); sl: state lines (a, b the two states). */\n')
with open(out,'w') as f:f.write(hdr+'const BASEG='+json.dumps({'c':cs,'sl':sl},separators=(',',':'))+';\n')
print(len(cs),'counties',len(sl),'state lines',os.path.getsize(out),'bytes')
