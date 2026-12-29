# Builds frontend/region3-terrain.js (const R3T): the landform emphasis of the third region, Virginia (Hampshire).
#   hs    Shaded relief (a hillshade picture) from USGS 3D Elevation Program 1 arc-second elevation,
#         https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/<n38..n40><w078..w081>/USGS_1_<tile>.tif
#         (3DEP, https://www.usgs.gov/3d-elevation-program). Averaged to 12 arc-seconds (about 370 m), light from the north-west,
#         shadows only (a transparent picture, so the map's colours are kept). Present-day land form.
#   rg    Named ridges and ranges: U.S. Geological Survey Geographic Names Information System (GNIS), Domestic Names
#         (https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/DomesticNames/DomesticNames_<VA|WV|MD>_Text.zip,
#         https://www.usgs.gov/us-board-on-geographic-names/domestic-names), chosen by GNIS feature id (the list RIDGES below);
#         the point is the GNIS primary point of the feature.
#   gp    Gaps: GNIS feature class Gap, every named gap in the region's frame (the list GAPS_MAJOR marks the major crossings
#         of the Blue Ridge, Great North Mountain and the Allegheny Front; chosen by Claude from GNIS names, for Michelle's review).
#   ws    Watersheds: USGS Watershed Boundary Dataset, 8-digit subbasins (HUC8), https://www.usgs.gov/national-hydrography/watershed-boundary-dataset
#         (WBD_02_HU2_Shape.zip and WBD_05_HU2_Shape.zip, layer WBDHU8), those that reach the region's frame; simplified to about 150 m.
# Run: python3 tools/region3_terrain.py <dir with USGS_1_*.tif> <dir with Text/DomesticNames_*.txt> <dir with WBD_02/WBD_05 WBDHU8.shp> frontend/region3-terrain.js
#   (needs numpy, tifffile, imagecodecs, shapely, pyshp, pillow)
import sys,os,csv,json,glob,base64,io
import numpy as np,tifffile,shapefile
from PIL import Image
from shapely.geometry import shape,box
from shapely.ops import polylabel
demdir,gnisdir,wbddir,out=sys.argv[1:5]
LAT=(38.0,40.0);LON=(-80.7,-77.0);STEP=12
# ---- shaded relief
cols=sorted({os.path.basename(p)[8:12] for p in glob.glob(os.path.join(demdir,'USGS_1_n3*_w*.tif'))}|{os.path.basename(p)[8:12] for p in glob.glob(os.path.join(demdir,'USGS_1_n40w*.tif'))})
def tile(n,w):
    p=os.path.join(demdir,f'USGS_1_n{n}w{w}.tif');return tifffile.imread(p).astype('float32')
H=int((LAT[1]-LAT[0])*3600);W=int((LON[1]-LON[0])*3600)
dem=np.full((H,W),np.nan,'float32')
for n in (39,40):
    for w in (81,80,79,78):
        t=tile(n,'%03d'%w)               # tile n(lat top) w(lon west edge): covers lat n-1..n, lon -w..-w+1 (3601 samples, edges shared)
        t=t[6:3606,6:3606].copy()          # the files carry a 6-pixel margin on every side
        t[t<-1000]=np.nan
        top=(LAT[1]-n)*3600;left=(-w-LON[0])*3600
        for r in range(3600):
            y=int(round(top))+r;x0=int(round(left))
            if 0<=y<H:
                a=max(0,-x0);b=min(3600,W-x0)
                if b>a:dem[y,x0+a:x0+b]=t[r,a:b]
Hc=H//STEP*STEP;Wc=W//STEP*STEP
d=dem[:Hc,:Wc].reshape(Hc//STEP,STEP,Wc//STEP,STEP);d=np.nanmean(d,axis=(1,3))
cell=STEP/3600*111320;cx=cell*np.cos(np.radians(39))    # metres per sample, north-south and east-west
gy,gx=np.gradient(np.nan_to_num(d,nan=float(np.nanmean(d))),cell,cx)
z=3.0;slope=np.arctan(z*np.hypot(gx,gy));aspect=np.arctan2(-gx,gy)
az=np.radians(315);alt=np.radians(45)
sh=np.cos(alt)*np.cos(slope)+np.sin(alt)*np.sin(slope)*np.cos(az-aspect)
flat=np.sin(alt)
dark=np.clip((flat-sh)/flat,0,1)
alpha=(dark*0.62*255).astype('uint8')
img=np.zeros(d.shape+(4,),'uint8');img[...,3]=alpha;img[...,:3]=(20,16,10)
b=io.BytesIO();Image.fromarray(img,'RGBA').save(b,'PNG');png=base64.b64encode(b.getvalue()).decode()
HS={'img':'data:image/png;base64,'+png,'lat':list(LAT),'lon':list(LON)}
# ---- GNIS
FR=(37.9,40.1,-80.8,-76.9)
rows=[]
for s in ('VA','WV','MD'):
    for r in csv.DictReader(open(os.path.join(gnisdir,'Text',f'DomesticNames_{s}.txt'),encoding='utf-8-sig'),delimiter='|'):
        la,lo=float(r['prim_lat_dec']),float(r['prim_long_dec'])
        if FR[0]<la<FR[1] and FR[2]<lo<FR[3]:rows.append((s,r,la,lo))
RIDGES={1550088:'Allegheny Front',1483785:'Great North Mountain',1487178:'Shenandoah Mountain',1485214:'Massanutten Mountain',
 1484943:'Little North Mountain',1544625:'Patterson Creek Mountain',1551667:'Knobly Mountain',1554046:'Cacapon Mountain',
 1546935:'Sleepy Creek Mountain',1555236:'North Mountain',1552967:'South Branch Mountain',1553014:'Spruce Knob',
 588826:'Backbone Mountain',1550677:'Cheat Mountain',1550130:'Back Allegheny Mountain',1551553:'Jack Mountain',
 1552832:'Seneca Rocks',1555190:'Nathaniel Mountain',590060:'Dans Mountain',1200132:'Wills Mountain',1543330:'Mill Creek Mountain',1552293:'New Creek Mountain',1540515:'Horseshoe Mountain'}
rg=[];seen=set()
for s,r,la,lo in rows:
    fid=int(r['feature_id'])
    if fid in RIDGES and fid not in seen:
        seen.add(fid)
        # direction of the ridge, from the USGS elevation data around the GNIS point (structure tensor of the slope; 0 where the
        # direction is not clear): used only to turn the name along the ridge. Screen angle in degrees, x east, y down.
        i=int(round((LAT[1]-la)*3600/STEP));j=int(round((lo-LON[0])*3600/STEP));k=12
        ang=0
        if k<=i<d.shape[0]-k and k<=j<d.shape[1]-k:
            wx=gx[i-k:i+k+1,j-k:j+k+1];wy=gy[i-k:i+k+1,j-k:j+k+1]
            Jxx=float((wx*wx).sum());Jyy=float((wy*wy).sum());Jxy=float((wx*wy).sum());tr=Jxx+Jyy
            if tr>0 and ((Jxx-Jyy)**2+4*Jxy**2)**.5/tr>0.35:
                th=.5*np.degrees(np.arctan2(2*Jxy,Jxx-Jyy))+90
                th=(th+90)%180-90
                ang=int(round(th)) if abs(th)<=70 else 0
        rg.append({'n':RIDGES[fid],'c':r['feature_class'],'p':[round(la,4),round(lo,4)],'id':fid,'a':ang})
# Michelle's review of 28 Dec 2026: these ten are shown from 100%: Ashby, Chester, Manassas, Rockfish, Snickers, Swift Run,
# Thornton, Brocks, plus Vestal's Gap (GNIS Keys Gap, Loudoun, 1468984) and Browns Gap (Rockingham, 1463928), the two wagon-road gaps
# she added. Every other gap (Powell, Dry, Edinburg, Wolf, Kline, both Mill Gaps, Rocky Gap ...) shows from 250% only, pending verification.
GAPS_MAJOR={1462588,1464799,1470040,1473406,1474809,1475392,1475667,1482024,1468984,1463928}
GAPS_150={1539711,1538879}      # Greenland Gap and Falls Gap (Patterson Creek area, Michelle 28 Dec 2026): shown from 150%
GAP_NAMES={1468984:"Vestal's Gap (Keys Gap)"}
gp=[];seen=set()
for s,r,la,lo in rows:
    if r['feature_class']=='Gap' and r['feature_name'] and r['feature_id'] not in seen:
        seen.add(r['feature_id']);gp.append({'n':GAP_NAMES.get(int(r['feature_id']),r['feature_name']),'k':r['county_name'],'s':{'Virginia':'Va.','West Virginia':'W.Va.','Maryland':'Md.'}.get(r['state_name'],''),'p':[round(la,4),round(lo,4)],'id':int(r['feature_id']),'m':1 if int(r['feature_id']) in GAPS_MAJOR else 2 if int(r['feature_id']) in GAPS_150 else 0})
# ---- watersheds
FRAME=box(-80.55,38.05,-77.2,39.95)
ws=[]
for h in ('02','05'):
    f=glob.glob(os.path.join(wbddir,f'WBD_{h}_HU2_Shape','Shape','WBDHU8.shp'))
    if not f:continue
    r=shapefile.Reader(f[0]);fl=[x[0].lower() for x in r.fields[1:]]
    for sr in r.iterShapeRecords():
        a=dict(zip(fl,sr.record));g=shape(sr.shape.__geo_interface__)
        if g.intersection(FRAME).area<0.12:continue     # only subbasins with a real share of the region's frame
        g=g.intersection(box(-81.0,37.8,-76.6,40.2))
        g2=g.simplify(0.0015,preserve_topology=True)
        ps=[g2] if g2.geom_type=='Polygon' else list(g2.geoms)
        big=max(ps,key=lambda x:x.area)
        pt=polylabel(big.intersection(FRAME) if big.intersection(FRAME).geom_type=='Polygon' and not big.intersection(FRAME).is_empty else big,0.01)
        ws.append({'n':a['name'],'h':a['huc8'],'r':[[[round(y,4),round(x,4)] for x,y in p.exterior.coords] for p in ps if p.area>1e-4],'l':[round(pt.y,4),round(pt.x,4)]})
js=('/* Virginia (Hampshire): landforms (Potomac Highlands and the Ridge and Valley). hs: shaded relief from USGS 3DEP 1 arc-second elevation;\n'
    '   rg: named ridges (USGS GNIS, by feature id); gp: GNIS gaps (m 1: major crossings, chosen for review); ws: USGS Watershed Boundary Dataset HUC8\n'
    '   subbasins (h = HUC8). Built by tools/region3_terrain.py; sources and dates in that file. */\n'
    'const R3T='+json.dumps({'hs':HS,'rg':rg,'gp':gp,'ws':ws},separators=(',',':'),ensure_ascii=False)+';\n')
open(out,'w').write(js);print(len(js),'bytes; relief',d.shape,len(png),'png b64;',len(rg),'ridges;',len(gp),'gaps;',len(ws),'watersheds')
print([r['n'] for r in rg]);print([w['n'] for w in ws])
