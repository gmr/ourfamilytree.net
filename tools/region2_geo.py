# Builds frontend/region2.js: the base map of the second research region, Upper Susquehanna & Southern Finger Lakes
# (Bradford, Susquehanna and Tioga counties, Pa.; Broome, Tioga, Tompkins, Chemung, Schuyler, Cortland, Cayuga, Seneca
# and Chenango counties, N.Y.). Present-day geography only: no historical lines are drawn here.
#   County outlines: U.S. Census Bureau 2020 cartographic boundary file cb_2020_us_county_500k (1:500,000),
#     https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_us_county_500k.zip
#   Rivers, creeks and lakes: USGS National Hydrography Dataset (NHD), high resolution, HU8 shapefiles
#     https://prd-tnm.s3.amazonaws.com/StagedProducts/Hydrography/NHD/HU8/Shape/NHD_H_<HU8>_HU8_Shape.zip
#     (02050101-02050106 Upper Susquehanna, Chenango, Owego-Wappasening, Tioga, Chemung, Upper Susquehanna-Tunkhannock;
#     02050205 Pine; 04140201 Seneca). Features are chosen by their GNIS name; modern reservoirs are left out.
# Run: python3 tools/region2_geo.py <dir with cb_2020_us_county_500k.*> <dir holding the unzipped NHD_H_*_HU8_Shape
#      folders> frontend/region2.js   (needs shapely and pyshp)
import json,sys,glob,os
import shapefile
from shapely.geometry import shape,box,MultiLineString,Polygon,MultiPolygon
from shapely.ops import unary_union,linemerge,polylabel
cbdir,nhddir,out=sys.argv[1:4]
OURS={('42','015'):'Bradford',('42','115'):'Susquehanna',('42','117'):'Tioga (PA)',
      ('36','007'):'Broome',('36','107'):'Tioga (NY)',('36','109'):'Tompkins',('36','015'):'Chemung',('36','097'):'Schuyler',
      ('36','023'):'Cortland',('36','011'):'Cayuga',('36','099'):'Seneca',('36','017'):'Chenango'}
ST={'36':'NY','42':'PA'}
LOCST={'34':'NJ','36':'NY','42':'PA','09':'CT'}
r=shapefile.Reader(os.path.join(cbdir,'cb_2020_us_county_500k'))
fl=[f[0] for f in r.fields[1:]]
feats=[];LOC={}
for sr in r.iterShapeRecords():
    p=dict(zip(fl,sr.record))
    if p['STATEFP'] in LOCST:LOC.setdefault(LOCST[p['STATEFP']],[]).append(shape(sr.shape.__geo_interface__).buffer(0.002))
    if p['STATEFP'] in ST:feats.append((p,shape(sr.shape.__geo_interface__)))
# the small locator map beside the region switch: the four states, much simplified
loc={}
for k,gs in LOC.items():
    g=unary_union(gs).simplify(0.03,preserve_topology=True)
    ps=[g] if g.geom_type=='Polygon' else list(g.geoms)
    loc[k]=[[[round(y,2),round(x,2)] for x,y in pp.exterior.coords] for pp in ps if pp.area>0.01]
ours=unary_union([g for p,g in feats if (p['STATEFP'],p['COUNTYFP']) in OURS])
x0,y0,x1,y1=ours.bounds
FRAME={'lat':[round(y0-.04,3),round(y1+.04,3)],'lon':[round(x0-.04,3),round(x1+.04,3)]}
CLIP=box(x0-.5,y0-.4,x1+.5,y1+.4)       # drawn beyond the frame, so moving the map shows no gap
def rings(g,tol):
    g=g.simplify(tol,preserve_topology=True)
    ps=[g] if g.geom_type=='Polygon' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='Polygon']
    return [[[round(y,4),round(x,4)] for x,y in pp.exterior.coords] for pp in ps if pp.area>3e-6]
cs=[];U={}
for p,g in feats:
    if not g.intersects(CLIP):continue
    g=g.intersection(CLIP)
    if g.is_empty:continue
    U.setdefault(ST[p['STATEFP']],[]).append(g)
    key=OURS.get((p['STATEFP'],p['COUNTYFP']))
    rr=rings(g,0.0014 if key else 0.003)
    if not rr:continue
    big=max([g] if g.geom_type=='Polygon' else [x for x in g.geoms if x.geom_type=='Polygon'],key=lambda x:x.area)
    pt=polylabel(big,0.002)
    cs.append({'s':ST[p['STATEFP']],'n':p['NAME'],'k':key,'o':1 if key else 0,'r':rr,'l':[round(pt.y,4),round(pt.x,4)]})
# the New York - Pennsylvania line: the shared edge of the two states' counties
i=unary_union(U['NY']).boundary.intersection(unary_union(U['PA']).boundary)
parts=[i] if i.geom_type=='LineString' else [x for x in getattr(i,'geoms',[]) if x.geom_type in('LineString','MultiLineString')]
flat=[]
for x in parts:flat+=[x] if x.geom_type=='LineString' else list(x.geoms)
m=linemerge(MultiLineString(flat));sl=[]
for ls in ([m] if m.geom_type=='LineString' else list(m.geoms)):
    ls=ls.simplify(0.0012)
    if ls.length>0.01:sl.append([[round(y,4),round(x,4)] for x,y in ls.coords])
# rivers: name -> (width class, HU8 folders it may come from (None = any))
SE='04140201'
RIV={'Susquehanna River':(3,None),'Chenango River':(2,None),'Chemung River':(2,None),'Tioga River':(2,None),
     'Seneca River':(2,(SE,)),'Unadilla River':(2,None),'Tioughnioga River':(2,None),'Otselic River':(2,None),
     'Cowanesque River':(2,None),'Cohocton River':(2,None),'Canisteo River':(2,None),'Pine Creek':(2,('02050205',)),
     'East Branch Tioughnioga River':(1,None),'West Branch Tioughnioga River':(1,None),
     'Owego Creek':(1,None),'East Branch Owego Creek':(1,None),'West Branch Owego Creek':(1,None),'Catatonk Creek':(1,None),
     'Cayuta Creek':(1,None),'Newtown Creek':(1,('02050105',)),'Sugar Creek':(1,('02050106',)),'Towanda Creek':(1,None),
     'Wyalusing Creek':(1,None),'Tunkhannock Creek':(1,None),'Meshoppen Creek':(1,None),'Wappasening Creek':(1,None),
     'Genegantslet Creek':(1,None),'Nanticoke Creek':(1,None),'Fall Creek':(1,(SE,)),'Cayuga Inlet':(1,(SE,)),
     'Catharine Creek':(1,(SE,)),'Owasco Inlet':(1,(SE,)),'Owasco River':(1,(SE,)),'Taughannock Creek':(1,(SE,)),
     'Salmon Creek':(1,(SE,)),'Canaseraga Creek':(1,None),'Canasawacta Creek':(1,None),'Crooked Creek':(1,('02050104',))}
LAKES=['Seneca Lake','Cayuga Lake','Keuka Lake','Canandaigua Lake','Skaneateles Lake','Owasco Lake','Otisco Lake',
       'Onondaga Lake','Cross Lake','Otsego Lake','Canadarago Lake','Waneta Lake','Lamoka Lake','Cayuta Lake']
LN={};LK={}
for d in sorted(glob.glob(os.path.join(nhddir,'NHD_H_*_HU8_Shape'))):
    hu=os.path.basename(d).split('_')[2]
    f=shapefile.Reader(os.path.join(d,'Shape','NHDFlowline'));ff=[x[0].lower() for x in f.fields[1:]];gi=ff.index('gnis_name')
    for sr in f.iterShapeRecords():
        n=sr.record[gi]
        if n in RIV and (RIV[n][1] is None or hu in RIV[n][1]):
            g=shape(sr.shape.__geo_interface__)
            if g.intersects(CLIP):LN.setdefault(n,[]).append(g)
    f=shapefile.Reader(os.path.join(d,'Shape','NHDWaterbody'));ff=[x[0].lower() for x in f.fields[1:]];gi=ff.index('gnis_name')
    for sr in f.iterShapeRecords():
        n=sr.record[gi]
        if n in LAKES:LK.setdefault(n,[]).append(shape(sr.shape.__geo_interface__).buffer(0))
def flat2d(g):
    out=[]
    for x in ([g] if g.geom_type=='LineString' else list(getattr(g,'geoms',[]))):
        if x.geom_type=='LineString':out.append(type(x)([(c[0],c[1]) for c in x.coords]))
        elif x.geom_type=='MultiLineString':out+=flat2d(x)
    return out
# river lines are not drawn across the lakes (NHD's paths through a lake)
LAKEU=unary_union([g for gs in LK.values() for g in gs]).buffer(0.0003)
rv=[]
for n,gs in sorted(LN.items()):
    ls=[]
    for g in gs:ls+=flat2d(g)
    m=linemerge(MultiLineString(ls)).intersection(CLIP).difference(LAKEU)
    parts=[p for p in flat2d(m) if p.length>.004]
    tol=0.0010 if RIV[n][0]>1 else 0.0014
    pp=[[[round(y,4),round(x,4)] for x,y in p.simplify(tol).coords] for p in parts]
    pp=[p for p in pp if len(p)>1]
    if not pp:continue
    # label point: the middle of the longest part inside the frame
    fr=box(FRAME['lon'][0],FRAME['lat'][0],FRAME['lon'][1],FRAME['lat'][1])
    inside=[p.intersection(fr) for p in parts];inside=[q for x in inside for q in flat2d(x)]
    la=None
    if inside:
        L=max(inside,key=lambda q:q.length)
        if L.length>.08:
            a=L.interpolate(.5,normalized=True);b=L.interpolate(.5*L.length+.02);c=L.interpolate(.5*L.length-.02)
            la=[round(a.y,4),round(a.x,4),round(c.y,4),round(c.x,4),round(b.y,4),round(b.x,4)]
    rv.append({'n':n.replace(' River',' R.').replace(' Creek',' Cr.'),'w':RIV[n][0],'p':pp,'la':la})
lk=[]
for n,gs in sorted(LK.items()):
    g=unary_union(gs).intersection(CLIP)
    if g.is_empty:continue
    rr=rings(g,0.0008)
    if not rr:continue
    big=max([g] if g.geom_type=='Polygon' else [x for x in g.geoms if x.geom_type=='Polygon'],key=lambda x:x.area)
    pt=polylabel(big,0.001)
    lk.append({'n':n,'r':rr,'l':[round(pt.y,4),round(pt.x,4)],'a':round(big.area,4)})
js=('/* Upper Susquehanna & Southern Finger Lakes: the second research region\'s base map (present-day geography only).\n'
    '   County outlines: U.S. Census Bureau 2020 cartographic boundary file cb_2020_us_county_500k (1:500,000),\n'
    '   https://www2.census.gov/geo/tiger/GENZ2020/shp/ . Rivers, creeks and lakes: USGS National Hydrography Dataset,\n'
    '   https://www.usgs.gov/national-hydrography/national-hydrography-dataset (HU8 shapefiles). Simplified to about\n'
    '   100-150 m. Built by tools/region2_geo.py. f: the region\'s frame; c: counties (k = county key used by the records,\n'
    '   o = one of the region\'s counties); sl: New York-Pennsylvania line; rv: rivers (w = width class); lk: lakes; loc: state outlines for the locator map. */\n'
    'const R2G='+json.dumps({'f':FRAME,'loc':loc,'c':cs,'sl':sl,'rv':rv,'lk':lk},separators=(',',':'))+';\n')
open(out,'w').write(js)
print(len(js),'bytes;',len(cs),'counties;',len(rv),'rivers;',len(lk),'lakes;',FRAME)
print([c['n']+' '+c['s'] for c in cs if not c['o']])
