# Builds frontend/region3.js (const R3G): rivers and creeks of the third research region, Virginia (Hampshire).
# Present-day water courses (USGS National Hydrography Dataset, high resolution, HU8 shapefiles; features chosen by GNIS name):
#   https://prd-tnm.s3.amazonaws.com/StagedProducts/Hydrography/NHD/HU8/Shape/NHD_H_<HU8>_HU8_Shape.zip
#   02070001 South Branch Potomac, 02070002 North Branch Potomac, 02070003 Cacapon-Town, 02070004 Conococheague-Opequon,
#   02070005 South Fork Shenandoah, 02070006 North Fork Shenandoah, 02070007 Shenandoah, 02070008 Middle Potomac-Catoctin,
#   05020001 Tygart Valley, 05020004 Cheat, 05050003 Greenbrier.
# About: https://www.usgs.gov/national-hydrography/national-hydrography-dataset . Rivers are drawn as they are today; the Chesapeake
# and Ohio Canal (begun 1828) and reservoirs are left out. Names are present-day GNIS names.
# Run: python3 tools/region3_geo.py <dir holding the unzipped NHD_H_*_HU8_Shape folders> frontend/region3.js  (needs shapely, pyshp)
import json,sys,glob,os
import shapefile
from shapely.geometry import shape,box,MultiLineString
from shapely.ops import linemerge
nhddir,out=sys.argv[1:3]
FRAME={'lat':[38.05,39.95],'lon':[-80.55,-77.2]}    # the view the Virginia (Hampshire) button shows
CLIP=box(-81.2,37.8,-76.6,40.2)
RIV={'Potomac River':3,'North Branch Potomac River':2,'South Branch Potomac River':2,'South Fork South Branch Potomac River':1,
     'North Fork South Branch Potomac River':1,'Cacapon River':2,'Patterson Creek':2,'North Fork Patterson Creek':1,'Middle Fork Patterson Creek':1,'Patterson Creek (Pendleton Co.)':1,'Back Creek':1,'Opequon Creek':1,
     'Shenandoah River':3,'North Fork Shenandoah River':2,'South Fork Shenandoah River':2,'North River':1,'Sleepy Creek':1,
     'Wills Creek':1,'Town Creek':1,'Conococheague Creek':1,'Antietam Creek':1,'Cheat River':2,'Tygart Valley River':2,
     'Shavers Fork':1,'Dry Fork':1,'Greenbrier River':2,'Lost River':1,'Capon River':1}
LN={}
def flat2d(g):
    o=[]
    for x in ([g] if g.geom_type=='LineString' else list(getattr(g,'geoms',[]))):
        if x.geom_type=='LineString':o.append(type(x)([(c[0],c[1]) for c in x.coords]))
        elif x.geom_type=='MultiLineString':o+=flat2d(x)
    return o
for d in sorted(glob.glob(os.path.join(nhddir,'NHD_H_*_HU8_Shape'))):
    f=shapefile.Reader(os.path.join(d,'Shape','NHDFlowline'));ff=[x[0].lower() for x in f.fields[1:]];gi=ff.index('gnis_name')
    for sr in f.iterShapeRecords():
        n=sr.record[gi]
        # a second, unrelated stream of the same name (Pendleton Co., HU8 02070005) is kept apart from the Hampshire/Mineral Co. Patterson Creek
        if n=='Patterson Creek' and d.endswith('02070005_HU8_Shape'):n='Patterson Creek (Pendleton Co.)'
        if n in RIV:
            g=shape(sr.shape.__geo_interface__)
            if g.intersects(CLIP):LN.setdefault(n,[]).append(g)
rv=[]
fr=box(FRAME['lon'][0],FRAME['lat'][0],FRAME['lon'][1],FRAME['lat'][1])
for n,gs in sorted(LN.items()):
    ls=[]
    for g in gs:ls+=flat2d(g)
    m=linemerge(MultiLineString(ls)).intersection(CLIP)
    parts=[p for p in flat2d(m) if p.length>.004]
    w=RIV[n];tol=0.0010 if w>1 else 0.0014
    pp=[[[round(y,4),round(x,4)] for x,y in p.simplify(tol).coords] for p in parts];pp=[p for p in pp if len(p)>1]
    if not pp:continue
    inside=[q for x in parts for q in flat2d(x.intersection(fr))]
    la=None
    if inside:
        L=max(inside,key=lambda q:q.length)
        if L.length>.08:
            a=L.interpolate(.5,normalized=True);b=L.interpolate(.5*L.length+.02);c=L.interpolate(.5*L.length-.02)
            la=[round(a.y,4),round(a.x,4),round(c.y,4),round(c.x,4),round(b.y,4),round(b.x,4)]
    rv.append({'n':n.replace(' River',' R.').replace(' Creek',' Cr.'),'w':w,'p':pp,'la':la})
js=('/* Virginia (Hampshire): the third research region\'s rivers and creeks (present-day courses and GNIS names).\n'
    '   USGS National Hydrography Dataset, HU8 shapefiles, https://www.usgs.gov/national-hydrography/national-hydrography-dataset .\n'
    '   Built by tools/region3_geo.py. f: the region\'s frame; rv: rivers (w width class, la label point and direction). */\n'
    'const R3G='+json.dumps({'f':FRAME,'rv':rv},separators=(',',':'))+';\n')
open(out,'w').write(js);print(len(js),'bytes',[(r['n'],bool(r['la'])) for r in rv])
