# Builds frontend/counties1830.js (C1830): county lines as they stood on a given day (default 1 June 1830, census day),
# for New Jersey, New York, Pennsylvania and Connecticut. Approved by Michelle 1 Dec 2026 (decision groups B and C).
#
# Sources
#   Newberry Library, Atlas of Historical County Boundaries (John H. Long, ed., 2010), state files CT/NJ/NY/PA_AtlasHCB.zip,
#   https://publications.newberry.org/ahcb/downloads/states.html (originals kept in project source-data/newberry-ahcb).
#   Every county shape has START_DATE/END_DATE and a citation; the shapes are drawn at 1:500,000 (USGS state base maps),
#   so a Newberry line can lie a few hundred metres from the true line. Agreement with Newberry is NOT proof of a precise
#   1830 position, and every line says how it was drawn (k):
#     p  position from a present-day boundary (our township lines, the second region's lines, or Census 2020 county
#        lines); Newberry's 1830 line runs within 0.6 km and records no change since: probably unchanged, not proven.
#     a  documented, drawn approximately: Newberry's 1830 line itself (a documented change since 1830, or no precise
#        present-day line to follow).
#     d  discrepancy kept: the existing precise line is kept although Newberry's line differs by more than 0.6 km,
#        because no change since 1830 is recorded (Newberry's drawing may be generalised).
#   Lines between two states are not drawn here: the base map draws the state lines.
#
# Run: python3 tools/county1830_geo.py <dir with unpacked XX_AtlasHCB folders> <cb_2020_us_county_500k.shp>
#        frontend/townships.js frontend/region2-lines.js frontend/counties1830.js [YYYY-MM-DD]
#   (needs shapely, pyshp, node for reading the two .js files)
import sys,json,datetime,math,subprocess,collections
import shapefile
from shapely.geometry import shape,LineString,Point,box
from shapely.ops import unary_union,linemerge as _lm
def linemerge(g):
    return g if g.geom_type in ('LineString','GeometryCollection') or g.is_empty else _lm(g)
from shapely import affinity
src,cty,twxjs,r2js,out=sys.argv[1:6]
D=datetime.date.fromisoformat(sys.argv[6]) if len(sys.argv)>6 else datetime.date(1830,6,1)
AREA=box(-78.3,39.9,-72.7,43.5);ST={'CT':'Conn.','NJ':'N.J.','NY':'N.Y.','PA':'Pa.'}
K=math.cos(math.radians(41.5));sc=lambda g:affinity.scale(g,xfact=K,yfact=1,origin=(0,0));KM=111.0
TOL_P=.6   # km: within this, a present-day line is taken as the 1830 line's position
# ---- Newberry counties in force on day D ----
C={}
for st in ST:
    import glob;f=shapefile.Reader(glob.glob(f'{src}/**/{st}_Historical_Counties.shp',recursive=True)[0][:-4]);ff=[x[0] for x in f.fields[1:]];I={k:ff.index(k) for k in ff}
    for sr in f.iterShapeRecords():
        r=sr.record
        if r[I['STATE']]!=st or not(r[I['START_DATE']]<=D<=r[I['END_DATE']]):continue
        g=shape(sr.shape.__geo_interface__).buffer(0)
        if g.intersects(AREA):C[(st,r[I['NAME']])]={'g':g,'v':r[I['VERSION']],'from':str(r[I['START_DATE']]),'cite':r[I['CITATION']]}
def nm(k):return k[1].title()+', '+ST[k[0]]
def at(pt):
    for k,v in C.items():
        if v['g'].contains(pt):return k
# ---- shared lines between two counties of the same state ----
pairs={};ks=sorted(C)
for i in range(len(ks)):
    for j in range(i+1,len(ks)):
        a,b=ks[i],ks[j]
        ga,gb=C[a]['g'],C[b]['g']
        if not ga.envelope.intersects(gb.envelope):continue
        x=ga.boundary.intersection(gb.buffer(2e-4))
        ls=[g for g in getattr(x,'geoms',[x]) if g.geom_type=='LineString' and g.length>1e-4]
        if ls:pairs[(a,b)]=linemerge(unary_union(ls))
INTER={k:v for k,v in pairs.items() if k[0][0]!=k[1][0]}   # state lines: used for measuring, not drawn
pairs={k:v for k,v in pairs.items() if k[0][0]==k[1][0]}
# ---- the lines the map already draws ----
js=lambda f,name:json.loads(subprocess.check_output(['node','-e',f'const fs=require("fs");eval(fs.readFileSync("{f}","utf8").replace(/const {name}/,"global.{name}"));process.stdout.write(JSON.stringify({name}))']))
TWX=js(twxjs,'TWX');R2L=js(r2js,'R2L')
lab={t[3]:Point(t[1],t[0]) for t in TWX['t']}
for t in TWX['t']:
    if '(' not in t[3]:lab.setdefault(t[2],Point(t[1],t[0]))
PENDING={frozenset({('PA','PIKE'),('PA','NORTHAMPTON')})}   # decision group E (approved 1 Dec 2026): township lines here are not
# taken as the 1830 county line; Newberry's approximate line is drawn instead (see GROUP_E below)
GROUP_E=('Monroe County was formed from this area by the act of 1 April 1836 (Pa. Laws 1835-1836, no. 144, p. 430), '
 'in force 1 Sept 1836 (Newberry). No 1830 survey of this line was found; today\'s township lines (Price, Stroud, '
 'Smithfield, Pocono) run 0.6 to 1.0 km from it and are not taken as its position')
drawn=[]   # (LineString lon/lat, pair, origin)
for pts,(ta,tb) in TWX['l']:
    if ta not in lab or tb not in lab:continue
    ca,cb=at(lab[ta]),at(lab[tb])
    if ca and cb and ca!=cb and ca[0]==cb[0] and frozenset({ca,cb}) not in PENDING:
        drawn.append((LineString([(p[1],p[0]) for p in pts]),tuple(sorted([ca,cb])),'township lines c. 1830 (present-day municipal boundaries)'))
NB=unary_union([sc(g) for g in list(pairs.values())+list(INTER.values())])
def maxd(ln,ref):s=sc(ln);return max(ref.distance(s.interpolate(f/10,normalized=True))*KM for f in range(11))
# second region: a piece is replaced only where Newberry records a change of that line after day D
CHANGED={frozenset({('PA','BRADFORD'),('PA','LYCOMING')}):'Bradford lost to Lycoming, 1 May 1831 (Pa. Laws 1828-1829, no. 115; Pa. Laws 1830-1831, no. 83; Meginness, 271)',
         frozenset({('NY','SENECA'),('NY','YATES')}):'line in Seneca Lake changed 18 Apr 1946 (N.Y. Laws 1946, ch. 901)',
         frozenset({('NY','TOMPKINS'),('NY','YATES')}):'line in Seneca Lake changed 18 Apr 1946 (N.Y. Laws 1946, ch. 901; Schuyler lost to Yates)'}
ALLP={**pairs,**INTER}
def nearest_pair(ln):
    m=sc(ln.interpolate(.5,normalized=True));return min(ALLP,key=lambda k:sc(ALLP[k]).distance(m))
replaced=[];disc=[]
for i,pts in enumerate(R2L['c']):
    ln=LineString([(p[1],p[0]) for p in pts]);d=maxd(ln,NB);pr=nearest_pair(ln)
    if d>TOL_P and frozenset(pr) in CHANGED:replaced.append(i);continue
    if d>TOL_P:disc.append((nm(pr[0])+' / '+nm(pr[1]),round(d,1)))
    if pr in INTER:continue   # a state line: the base map draws it
    drawn.append((ln,pr,'second region county lines c. 1830 (present-day boundaries)'))
DR=unary_union([sc(l) for l,_,_ in drawn])
# Census 2020 county lines (present-day), for stretches with no drawn line
cf=shapefile.Reader(cty[:-4] if cty.endswith('.shp') else cty);ff=[x[0] for x in cf.fields[1:]];si=ff.index('STATEFP')
CEN=unary_union([shape(r.shape.__geo_interface__).boundary for r in cf.iterShapeRecords() if r.record[si] in ('09','34','36','42') and shape(r.shape.__geo_interface__).intersects(AREA)])
CENs=sc(CEN)
L=[]
def rec(ls,pr,k,how,note='',r2=0):
    for g in ([ls] if ls.geom_type=='LineString' else [x for x in getattr(ls,'geoms',[]) if x.geom_type=='LineString']):
        if g.length*KM*K<.3:continue
        g=g.simplify(.0004)
        L.append({'a':nm(pr[0]),'b':nm(pr[1]),'k':k,'s':how,**({'n':note} if note else {}),**({'r2':1} if r2 else {}),'p':[[round(y,4),round(x,4)] for x,y in g.coords]})
# 1. lines already drawn, as county lines
for ln,pr,how in drawn:
    d=maxd(ln,NB)
    rec(ln,pr,'p' if d<=TOL_P else 'd',how,'' if d<=TOL_P else f'Newberry\'s 1830 line is up to {d:.1f} km away; no change since 1830 is recorded, so this line is kept')
# 2. the rest of each Newberry line: present-day county line where one runs within TOL_P, else Newberry's own line
for pr,g in sorted(pairs.items()):
    note=GROUP_E if frozenset(pr) in PENDING else CHANGED.get(frozenset(pr),'')
    segs=[]
    for part in ([g] if g.geom_type=='LineString' else list(g.geoms)):
        cs=list(part.coords)
        for q in range(len(cs)-1):
            s=LineString(cs[q:q+2]);m=sc(s.interpolate(.5,normalized=True))
            if DR.distance(m)*KM<=TOL_P:continue
            near=CENs.distance(m)*KM<=TOL_P and not note
            segs.append((s,'p' if near else 'a'))
    for k in 'pa':
        ms=[s for s,kk in segs if kk==k]
        if not ms:continue
        m=linemerge(unary_union(ms))
        if k=='p':
            m=CEN.intersection(m.buffer(TOL_P/KM*1.2))
            m=linemerge(unary_union([x for x in getattr(m,'geoms',[m]) if x.geom_type=='LineString'])) if not m.is_empty else m
            if m.is_empty:continue
            rec(m,pr,'p','Census 2020 county line (present-day)')
        else:rec(m,pr,'a','Newberry Atlas 1830 line (1:500,000)',note,r2=frozenset(pr) in CHANGED)   # r2: drawn by the second region
# names: one point per county well inside it (pole of inaccessibility, within the drawn area); the second region's counties
# have their own 1830 names (R2L.k), so they are left out here
from shapely.ops import polylabel
R2K=[Point(b,a) for a,b,_ in R2L.get('k',[])]
M=[]
for k,v in sorted(C.items(),key=lambda kv:-kv[1]['g'].area):
    if any(v['g'].contains(q) for q in R2K):continue
    g=v['g'].intersection(AREA);g=max(getattr(g,'geoms',[g]),key=lambda x:x.area)
    if g.is_empty or g.geom_type!='Polygon':continue
    q=polylabel(g,tolerance=.002);M.append([round(q.y,4),round(q.x,4),k[1].title().replace('Mckean','McKean'),round(v['g'].area*111*111*K)])
src_meta={nm(k):{'v':v['v'],'from':v['from'],'cite':v['cite'][:160]} for k,v in C.items()}
hdr=('/* County lines on %s (tools/county1830_geo.py). Newberry Library, Atlas of Historical County Boundaries (2010),\n'
     '   https://publications.newberry.org/ahcb/ ; positions from present-day boundaries where Newberry\'s generalised line\n'
     '   (1:500,000) runs within 0.6 km. l: lines {a,b counties, k p|a|d (see the tool), s how drawn, n note, p [lat,lon]};\n'
     '   r2: drawn with the second region (always shown there); x: second-region county pieces (R2L.c index) replaced because the line changed after that day; c: the Newberry\n'
     '   version of each county in force that day; m: name points [lat,lon,name,km2], largest first. */\n')%D.isoformat()
o={'d':D.isoformat(),'x':replaced,'l':L,'m':M,'c':src_meta}
open(out,'w').write(hdr+'const C1830='+json.dumps(o,separators=(',',':'),ensure_ascii=False)+';\n')
cnt=collections.Counter(l['k'] for l in L);km=collections.Counter()
for l in L:km[l['k']]+=sum(math.hypot((a[0]-b[0])*111,(a[1]-b[1])*111*K) for a,b in zip(l['p'],l['p'][1:]))
print('counties',len(C),'pairs',len(pairs),'lines',dict(cnt),'km',{k:round(v) for k,v in km.items()},'replaced R2L pieces',replaced,'kept with discrepancy',disc)
import os;print(os.path.getsize(out),'bytes')
