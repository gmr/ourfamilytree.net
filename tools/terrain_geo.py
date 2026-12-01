# Builds frontend/terrain.js (TERG): the terrain drawn from published data rather than sketched (stage 2 of the one
# continuous map, approved by Michelle 1 Dec 2026, decision group 3 = A).
#   hl   The New Jersey Highlands: New Jersey Geological Survey, "Physiographic Provinces of New Jersey", Digital Geodata
#        Series DGS02-7, edition 20020630 (Geol_province), https://www.nj.gov/dep/gis/digidownload/metadata/html/Geol_province.html ,
#        downloaded as GeoJSON from https://gisdata-njdep.opendata.arcgis.com/ . New Jersey only: the file stops at the state line.
#   kit  The crest of Kittatinny Mountain, traced from USGS 3D Elevation Program 1 arc-second elevation
#        (https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n42w075/USGS_1_n42w075.tif and n41w075,
#        n42w076, n41w076): the highest ground across the ridge, every 500 m along it, inside the Valley and Ridge province
#        of the same NJGS file. hp: High Point, USGS Geographic Names Information System feature 877098, its height from
#        the same elevation data.
#   rv   Rivers: USGS National Hydrography Dataset, high resolution, HU8 shapefiles
#        https://prd-tnm.s3.amazonaws.com/StagedProducts/Hydrography/NHD/HU8/Shape/NHD_H_<HU8>_HU8_Shape.zip
#        (02040105, 02020007, 02030105, 02040104, 02040101, 02040102), the named flowlines below. Simplified to about 50 m.
#        These are present-day courses. Where a river runs through a reservoir built in the 20th century (NHDWaterbody,
#        below) the stretch inside it is marked r:1, so the page can show it as modern water, not the river of 1830.
#   res  Reservoirs over the old river courses (NHDWaterbody of the same HU8 files): Cannonsville (GNIS 945783),
#        Pepacton (GNIS 960168), Neversink (GNIS 958385). y: the year it was placed in service.
#   hlny The Hudson Highlands in New York: New York State Museum, Physiographic Province Map of NY
#        (NYS_PhysiographicProvinces.zip, shapefile NYS_Geographic_LandscapeProvince_Map, NAD83 UTM 18N; no metadata),
#        https://nysm.nysed.gov/research-collections/geology/gis . Drawn as published, not joined to the NJ outline: for
#        about 18 km of the state line (Vernon to just east of Warwick) NJ maps Highlands where NY maps the Hudson Valley.
# Run: python3 tools/terrain_geo.py <provinces.geojson> <dir with USGS_1 tifs> <dir with unzipped NHD_H_*_HU8_Shape> frontend/terrain.js [<NYS_Geographic_LandscapeProvince_Map.shp>]
#   (the NY file needs pyproj as well)
#   (the NHDWaterbody shapefiles may sit in the same HU8 folders or in <dir>/w<HU8>/Shape)
#   (needs shapely, pyshp, numpy, tifffile, imagecodecs)
import json,sys,os,glob,math
import numpy as np,tifffile,shapefile
from shapely.geometry import shape,Point,LineString,MultiLineString,box
from shapely.ops import linemerge,unary_union
prov,demdir,nhddir,out=sys.argv[1:5];nyprov=sys.argv[5] if len(sys.argv)>5 else None
P=json.load(open(prov))
def prov_geom(name):
    return unary_union([shape(f['geometry']) for f in P['features'] if f['properties'].get('PROVINCE')==name])
HL=prov_geom('Highlands');VR=prov_geom('Valley and Ridge')
def rings(g,tol):
    g=g.simplify(tol,preserve_topology=True);ps=[g] if g.geom_type=='Polygon' else list(g.geoms);r=[]
    for p in ps:
        if p.area<2e-5:continue
        r.append([[[round(y,4),round(x,4)] for x,y in ring.coords] for ring in [p.exterior,*p.interiors]])
    return r
# ---- elevation ----
T={}
def tile(lat,lon):
    n=math.ceil(lat);w=math.ceil(-lon);k=f'n{n:02d}w{w:03d}'
    if k not in T:
        f=os.path.join(demdir,k+'.tif')
        tf=tifffile.TiffFile(f);g=tf.geotiff_metadata;tp=g['ModelTiepoint'];sc=g['ModelPixelScale']
        T[k]=(tf.pages[0].asarray(),tp[3],tp[4],sc[0])
    return T[k]
def elev(lat,lon):
    a,x0,y0,s=tile(lat,lon);i=int((y0-lat)/s);j=int((lon-x0)/s);return float(a[i,j])
# ---- Kittatinny crest: from the Delaware Water Gap to the New York line ----
A=(40.972,-75.128);B=(41.3209,-74.6615);C=(41.357,-74.625)
def crest(a,b,step_km=.5,half_km=2.2):
    pts=[];K=math.cos(math.radians(41.1));dy=b[0]-a[0];dx=(b[1]-a[1])*K;L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;nx,ny=-uy,ux
    n=int(L*111/step_km)
    for i in range(n+1):
        t=i/n;cy=a[0]+dy*t;cx=a[1]+(b[1]-a[1])*t;best=None
        for s in np.linspace(-half_km,half_km,45):
            la=cy+ny*s/111;lo=cx+nx*s/111/K
            if not VR.contains(Point(lo,la)):continue
            e=elev(la,lo)
            if best is None or e>best[0]:best=(e,la,lo)
        if best:pts.append(best)
    return pts
cr=crest(A,B)+crest(B,C)[1:]
# smooth (running median of 5) so a single knoll off the crest does not kink the line
la=np.array([p[1] for p in cr]);lo=np.array([p[2] for p in cr])
def med(v):return np.array([np.median(v[max(0,i-2):i+3]) for i in range(len(v))])
la,lo=med(la),med(lo)
kit=LineString(list(zip(lo,la))).simplify(.0015)
hp_e=max(elev(41.3209+di*.0003,-74.6615+dj*.0003) for di in range(-3,4) for dj in range(-3,4))
# ---- rivers ----
WANT={'Paulins Kill':'Paulins Kill','Pequest River':'Pequest R.','Musconetcong River':'Musconetcong R.','Wallkill River':'Wallkill R.',
      'Raritan River':'Raritan R.','North Branch Raritan River':'N. Br. Raritan R.','South Branch Raritan River':'S. Br. Raritan R.',
      'Delaware River':'Delaware R.','East Branch Delaware River':'E. Br. Delaware R.','West Branch Delaware River':'W. Br. Delaware R.','Neversink River':'Neversink R.','Flat Brook':'Flat Brook'}
L={}
for d in sorted(glob.glob(os.path.join(nhddir,'NHD_H_*_HU8_Shape'))):
    f=shapefile.Reader(os.path.join(d,'Shape','NHDFlowline'));ff=[x[0].lower() for x in f.fields[1:]];gi=ff.index('gnis_name')
    for sr in f.iterShapeRecords():
        n=sr.record[gi]
        if n in WANT:
            g=shape(sr.shape.__geo_interface__)
            L.setdefault(n,[]).extend([g] if g.geom_type=='LineString' else list(g.geoms))
# ---- reservoirs ----
# placed in service (NYC DEP reservoir pages, nyc.gov/site/dep/water/<name>-reservoir.page)
RES={'Cannonsville Reservoir':1964,'Pepacton Reservoir':1955,'Neversink Reservoir':1954}
RW={}
for wb in glob.glob(os.path.join(nhddir,'*','Shape','NHDWaterbody.shp')):
    f=shapefile.Reader(wb[:-4]);ff=[x[0].lower() for x in f.fields[1:]];gi=ff.index('gnis_name')
    for sr in f.iterShapeRecords():
        if sr.record[gi] in RES:RW[sr.record[gi]]=shape(sr.shape.__geo_interface__).buffer(0)
RU=unary_union(list(RW.values())) if RW else None
rv=[]
def add(n,ln,r=0):
    rv.append({'n':WANT[n],'w':3 if n=='Delaware River' else 2 if n in('Raritan River','Musconetcong River','Wallkill River','Paulins Kill','East Branch Delaware River','West Branch Delaware River') else 1.4,
               'p':[[round(y,4),round(x,4)] for x,y in ln.coords],**({'r':1} if r else {})})
def parts(g):return [g] if g.geom_type=='LineString' else [x for x in getattr(g,'geoms',[]) if x.geom_type=='LineString']
for n,ls in L.items():
    # unary_union drops the stretches two HU8 files both carry, before the pieces are joined
    m=linemerge(unary_union(MultiLineString([LineString([(x,y) for x,y,*_ in l.coords]) for l in ls]))).simplify(.0005)
    # where the Delaware is already drawn (the state line, TWX.r, 40.2 to 41.7 N) only the rest is kept
    if n=='Delaware River':m=m.difference(box(-75.26,40.19,-74.68,41.698))
    for ln in ([m] if m.geom_type=='LineString' else [x for x in m.geoms if x.geom_type=='LineString']):
        if ln.length<.01:continue
        if n=='Flat Brook' and ln.coords[0][1]>41.5:continue  # a different Flat Brook, in the Catskills
        if RU is None or not ln.intersects(RU):add(n,ln);continue
        for a in parts(linemerge(ln.difference(RU))):add(n,a)
        for a in parts(linemerge(ln.intersection(RU))):add(n,a,1)
res=[{'n':k,'y':RES[k],'p':rings(g,.0004)} for k,g in RW.items()]
HLNY=None
if nyprov:
    import pyproj
    from shapely.ops import transform
    tr=pyproj.Transformer.from_crs(26918,4269,always_xy=True).transform
    f=shapefile.Reader(nyprov[:-4] if nyprov.endswith('.shp') else nyprov)
    HLNY=unary_union([transform(tr,shape(r.shape.__geo_interface__)) for r in f.iterShapeRecords() if r.record[0]=='Hudson Highlands'])
out_d={'res':res,'hl':rings(HL,.0008),**({'hlny':rings(HLNY,.0004)} if HLNY is not None else {}),'kit':[[round(y,4),round(x,4)] for x,y in kit.coords],'hp':[41.3209,-74.6615,round(hp_e*3.28084)],'rv':rv}
hdr=('/* Terrain from published data (tools/terrain_geo.py). hl: New Jersey Highlands, NJ Geological Survey Physiographic\n'
     '   Provinces of New Jersey DGS02-7 (2002), https://www.nj.gov/dep/gis/digidownload/metadata/html/Geol_province.html .\n'
     '   hlny: Hudson Highlands, NY State Museum Physiographic Province Map of NY, https://nysm.nysed.gov/research-collections/geology/gis .\n'
     '   kit: crest of Kittatinny Mountain traced from USGS 3DEP 1 arc-second elevation; hp: High Point (GNIS 877098) [lat, lon,\n'
     '   feet]. rv: rivers from the USGS National Hydrography Dataset (n name, w width; r:1 a present-day stretch inside a\n'
     '   reservoir). res: reservoirs over the old courses (NHD; y the year placed in service). Points are [lat, lon]. */\n')
with open(out,'w') as f:f.write(hdr+'const TERG='+json.dumps(out_d,separators=(',',':'))+';\n')
print('hlny rings',sum(len(r) for r in out_d.get('hlny',[])),'res',[(r['n'],r['y']) for r in res],'in-reservoir pieces',sum(1 for r in rv if r.get('r')),'hl rings',sum(len(r) for r in out_d['hl']),'kit pts',len(out_d['kit']),'hp',out_d['hp'],'rivers',sorted({r['n'] for r in rv}),len(rv),os.path.getsize(out),'bytes')
