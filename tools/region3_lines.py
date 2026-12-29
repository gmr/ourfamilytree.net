# Builds frontend/region3-lines.js (const R3L): county lines of the third research region, Virginia (Hampshire), at two
# dates, about 1810 and about 1830 (1 July of each year). Michelle's decision of 27 Dec 2026: both dates, 1830 the default.
# Source (the only one for these lines; nothing is estimated): Newberry Library, Atlas of Historical County Boundaries
# (John H. Long, ed.; 2010 datasets), downloaded by Michelle / this thread on 27 Dec 2026:
#   VA https://publications.newberry.org/ahcb/downloads/gis/VA_AtlasHCB.zip  (Virginia counties; west of the Alleghenies too)
#   WV https://publications.newberry.org/ahcb/downloads/gis/WV_AtlasHCB.zip  (counties of what is now West Virginia, from 1863 on and their Virginia-era polygons)
#   MD https://publications.newberry.org/ahcb/downloads/gis/MD_AtlasHCB.zip
# Each county polygon carries START_DATE / END_DATE (to the day), the change and a citation to the act; all are kept.
# Compiled by the Atlas on USGS 1:500,000 base maps: lines are accurate to that scale only.
# Run: python3 tools/region3_lines.py <dir holding the unzipped VA_AtlasHCB, WV_AtlasHCB, MD_AtlasHCB> frontend/region3-lines.js
import json,sys,os
import shapefile
from shapely.geometry import shape,box
from shapely.ops import polylabel
root,out=sys.argv[1:3]
DATES={'1810':'1810-07-01','1830':'1830-07-01'}
BOX=box(-81.6,37.6,-76.2,40.9)   # drawn area: Hampshire and its neighbours, plus a margin
SRC=[('VA','VA_AtlasHCB/VA_Historical_Counties/VA_Historical_Counties',lambda a:a['STATE'] in('VA','WV')),
     ('WV','WV_AtlasHCB/WV_Historical_Counties/WV_Historical_Counties',lambda a:True),
     ('MD','MD_AtlasHCB/MD_Historical_Counties/MD_Historical_Counties',lambda a:True),
     ]
# Pennsylvania is not drawn here: the first region's 1830 layer (frontend/counties1830.js) already draws Pennsylvania's counties,
# and the Pennsylvania-Maryland and Pennsylvania-Virginia lines are state lines (drawn by the base map).
# the counties of the region (Michelle, 27 Dec 2026): core, Randolph and Pendleton as priority research areas, Jefferson and
# Pocahontas, the Maryland counties she kept (Allegany, Washington, Frederick) and the neighbours needed for true boundaries.
CORE={('Hampshire','WV'),('Hardy','WV'),('Morgan','WV'),('Berkeley','WV'),('Jefferson','WV'),('Pendleton','WV'),('Randolph','WV'),('Pocahontas','WV'),
      ('Frederick','VA'),('Shenandoah','VA'),('Rockingham','VA'),('Allegany','MD'),('Washington','MD'),('Frederick','MD')}
PRIORITY={('Randolph','WV'),('Pendleton','WV')}
res={k:[] for k in DATES};dup={}
# Creation of each county (Michelle, 28 Dec 2026, "County created" kept apart from "Boundary shown effective"): the Atlas version of the
# county that starts first; its CHANGE note must say "created", and then its date, note and act are kept as the Atlas gives them.
# Where the first version does not say "created" nothing is filled in (cr stays empty): no guessing.
first={}
for st,p,keep in SRC:
    r=shapefile.Reader(os.path.join(root,p));fl=[f[0] for f in r.fields[1:]]
    for rec in r.records():
        a=dict(zip(fl,rec))
        if not keep(a):continue
        d=str(a['START_DATE'])
        if a['ID'] not in first or d<first[a['ID']]['d']:first[a['ID']]={'d':d,'ch':' '.join(str(a['CHANGE']).split()),'cit':str(a['CITATION'])}
CR={i:v for i,v in first.items() if 'created' in v['ch'].lower()}
for st,p,keep in SRC:
    r=shapefile.Reader(os.path.join(root,p));fl=[f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        a=dict(zip(fl,sr.record))
        if not keep(a):continue
        s,e=str(a['START_DATE']),str(a['END_DATE'])
        g=shape(sr.shape.__geo_interface__)
        if not g.intersects(BOX):continue
        for k,d in DATES.items():
            if s<=d<=e:
                g2=g.intersection(BOX).simplify(0.0015,preserve_topology=True)
                ps=[g2] if g2.geom_type=='Polygon' else [x for x in getattr(g2,'geoms',[]) if x.geom_type=='Polygon']
                rr=[[[round(y,4),round(x,4)] for x,y in pp.exterior.coords] for pp in ps if pp.area>2e-6]
                if not rr:continue
                nm=a['NAME'].title().replace('(W.Va.)','').strip()
                # the Virginia file holds the Virginia-era polygons of the counties of today's West Virginia; the West Virginia
                # file repeats some of them: the Virginia file's is kept, and a county only the West Virginia file has is added
                if st=='WV' and any(c['n']==nm and c['src']=='VA' for c in res[k]):
                    dup.setdefault(k,[]).append(nm);continue
                big=max(ps,key=lambda x:x.area);pt=polylabel(big,0.002)
                sk=('WV' if ('W.Va.' in a['NAME'] or st=='WV') else st)
                res[k].append({'o':1 if (nm,sk) in CORE else 0,'pri':1 if (nm,sk) in PRIORITY else 0,'l':[round(pt.y,4),round(pt.x,4)],'src':st,'n':nm,'s':'WV' if ('W.Va.' in a['NAME'] or st=='WV') else st,'id':a['ID'],'cr':CR.get(a['ID'],{}),'v':a['VERSION'],'from':s,'to':e,'chg':a['CHANGE'],'cit':a['CITATION'],'r':rr})
for k in res:
    # a county polygon appears once per date; the Atlas has no overlaps (check)
    ids=[c['id'] for c in res[k]];assert len(ids)==len(set(ids)),(k,[i for i in ids if ids.count(i)>1])
# the county lines: only edges shared by two county polygons of the same date (a coast or the edge of the drawn area is not a line)
from shapely.ops import linemerge,unary_union
from shapely.geometry import MultiLineString
cl={}
for k in res:
    polys=[]
    for c in res[k]:
        pol=unary_union([shape({'type':'Polygon','coordinates':[[(p[1],p[0]) for p in r]]}).buffer(0) for r in c['r']])
        polys.append(pol)
    segs=[]
    for i in range(len(polys)):
        for j in range(i+1,len(polys)):
            if polys[i].intersects(polys[j]):
                x=polys[i].boundary.intersection(polys[j].boundary)
                for y in ([x] if x.geom_type in('LineString',) else list(getattr(x,'geoms',[]))):
                    if y.geom_type=='LineString':segs.append(y)
                    elif y.geom_type=='MultiLineString':segs+=list(y.geoms)
    m=linemerge(MultiLineString(segs)) if segs else None
    lines=[]
    if m is not None:
        for ln in ([m] if m.geom_type=='LineString' else list(m.geoms)):
            if ln.length<0.01:continue
            lines.append([[round(y,4),round(x,4)] for x,y in ln.simplify(0.001).coords])
    cl[k]=lines
# polygons are kept only for the region's own counties (to shade them); the neighbours keep their line, name and citation
for k in res:
    for c in res[k]:
        if not c['o']:c['r']=[]
open(out,'w').write('const R3L='+json.dumps({'dates':DATES,'c':res,'cl':cl},separators=(',',':'),ensure_ascii=False)+';\n')
for k in res:print(k,len(res[k]),'dups skipped',dup.get(k),sorted(c['n']+'/'+c['s'] for c in res[k]))
