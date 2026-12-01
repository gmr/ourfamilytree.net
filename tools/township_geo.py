# Builds frontend/townships.js: township lines about 1830 for Passaic, Bergen, Union and Sussex counties
# (the Morris and Essex lines are the stored BOUNDS/TWPL data and are not touched).
# Method: each present-day municipality (NJOGIS "Municipal Boundaries of NJ",
# https://njogis-newjersey.opendata.arcgis.com/datasets/municipal-boundaries-of-nj-hosted-3857; copy used:
# npm @njam-data/new-jersey-municipalities 1.3.0, data/new-jersey-municipalities.geojson) is assigned to the
# township its land lay in about 1830, from each municipality's formation history (Snyder, The Story of New
# Jersey's Civil Boundaries 1606-1968, as cited in the municipal articles; sources in docs/townships-1830.md).
# A municipality whose land came from more than one 1830 township is left undivided ('?'): no line is drawn
# inside it, because no source gives where the old line ran. Lines are drawn only between two townships whose
# shared edge is known (state lines, rivers already drawn on the map, and edges known to have moved are left out).
# Run: python3 tools/township_geo.py municipalities.geojson riversfile.json frontend/townships.js  (needs shapely)
import json,sys
from shapely.geometry import shape, LineString, MultiLineString
from shapely.ops import unary_union, linemerge, polylabel
src,rivf,out=sys.argv[1:4]
T={}
def a(twp,*m):
    for x in m:T[x]=twp
# --- Passaic County (formed 1837) ---
a('Pompton','PASSAIC:West Milford Township','PASSAIC:Ringwood Borough','PASSAIC:Wanaque Borough','PASSAIC:Bloomingdale Borough','PASSAIC:Pompton Lakes Borough')
a('Saddle River','PASSAIC:Wayne Township','PASSAIC:Haledon Borough','PASSAIC:North Haledon Borough','PASSAIC:Prospect Park Borough','PASSAIC:Hawthorne Borough','PASSAIC:Totowa Borough')
a('Acquackanonk','PASSAIC:Clifton City','PASSAIC:Passaic City','PASSAIC:Little Falls Township','PASSAIC:Woodland Park Borough')
a('?','PASSAIC:Paterson City')  # Acquackanonk (Essex) and, for most of the First Ward, Saddle River (Bergen)
# --- Bergen County ---
a('Hackensack',*['BERGEN:'+x for x in ['Bergenfield Borough','Bogota Borough','Cliffside Park Borough','Cresskill Borough','Edgewater Borough','Englewood City','Englewood Cliffs Borough','Fairview Borough','Fort Lee Borough','Leonia Borough','New Milford Borough','Palisades Park Borough','Ridgefield Borough','Ridgefield Park Village','Teaneck Township','Tenafly Borough']])
a('New Barbadoes',*['BERGEN:'+x for x in ['Hackensack City','Maywood Borough','Paramus Borough','River Edge Borough','Rochelle Park Township']])
a('Harrington',*['BERGEN:'+x for x in ['Closter Borough','Harrington Park Borough','Northvale Borough','Norwood Borough','Old Tappan Borough','Rockleigh Borough','Washington Township','Westwood Borough','Hillsdale Borough','Emerson Borough','Park Ridge Borough','Woodcliff Lake Borough','Montvale Borough','River Vale Township']])
a('Franklin',*['BERGEN:'+x for x in ['Franklin Lakes Borough','Mahwah Township','Midland Park Borough','Oakland Borough','Ramsey Borough','Wyckoff Township','Ridgewood Village']])
a('Saddle River',*['BERGEN:'+x for x in ['Elmwood Park Borough','Fair Lawn Borough','Garfield City','Saddle Brook Township','Wallington Borough']])
a('Lodi',*['BERGEN:'+x for x in ['East Rutherford Borough','Hasbrouck Heights Borough','Little Ferry Borough','Moonachie Borough','South Hackensack Township','Teterboro Borough','Carlstadt Borough','Wood-Ridge Borough','Rutherford Borough','Lyndhurst Township','North Arlington Borough']])
a('?',*['BERGEN:'+x for x in ['Oradell Borough','Allendale Borough','Upper Saddle River Borough','Ho-Ho-Kus Borough','Saddle River Borough','Waldwick Borough','Lodi Borough',
          'Alpine Borough','Demarest Borough','Dumont Borough','Haworth Borough','Glen Rock Borough']])  # mixed parents (review, 1 Dec)
# Hudson County: in 1830 Bergen Twp (Bergen Co.); Kearny, Harrison, East Newark were the south of Lodi Twp
a('Lodi','HUDSON:Kearny Town','HUDSON:Harrison Town','HUDSON:East Newark Borough')
# --- Union County (formed 1857; Essex Co. in 1830) ---
a('Elizabeth','UNION:Elizabeth City')
a('Union','UNION:Union Township','UNION:Hillside Township','UNION:Roselle Park Borough')
a('Rahway','UNION:Clark Township')
a('?','UNION:Rahway City')  # 1858 city from Rahway Twp and Woodbridge Twp (Middlesex)
a('Westfield','UNION:Westfield Town','UNION:Mountainside Borough','UNION:Plainfield City','UNION:Scotch Plains Township','UNION:Fanwood Borough')
a('Springfield','UNION:Springfield Township','ESSEX:Millburn Township')
a('New Providence','UNION:New Providence Borough','UNION:Berkeley Heights Township')
a('?',*['UNION:'+x for x in ['Linden City','Roselle Borough','Winfield Township','Cranford Township','Garwood Borough','Kenilworth Borough','Summit City']])
# --- Sussex County ---
a('Newton','SUSSEX:Andover Borough','SUSSEX:Andover Township','SUSSEX:Hampton Township','SUSSEX:Newton Town')
a('Frankford','SUSSEX:Frankford Township','SUSSEX:Branchville Borough')
a('Byram','SUSSEX:Byram Township','SUSSEX:Hopatcong Borough','SUSSEX:Stanhope Borough')
a('Hardyston','SUSSEX:Hardyston Township','SUSSEX:Franklin Borough')
for x in ['Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage']:a(x,'SUSSEX:%s Township'%x)
a('Wantage','SUSSEX:Sussex Borough')
a('?',*['SUSSEX:'+x for x in ['Fredon Township','Green Township','Hamburg Borough','Lafayette Township','Sparta Township','Ogdensburg Borough']])
# --- neighbours (their own townships are not drawn here) ---
a('Livingston','ESSEX:Livingston Township','ESSEX:Roseland Borough')
a('Orange','ESSEX:West Orange Township')
a('Pequannock',*['MORRIS:'+x for x in ['Pequannock Township','Lincoln Park Borough','Riverdale Borough','Butler Borough','Kinnelon Borough','Montville Township']])
NEW={'Pompton','Hackensack','New Barbadoes','Harrington','Franklin','Saddle River','Lodi','Elizabeth','Union','Rahway','Westfield','Springfield','New Providence',
     'Newton','Frankford','Byram','Hardyston','Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage','Bergen'}
CTY_OK={'MORRIS','WARREN','SOMERSET'}   # county lines unchanged since 1830 on these sides (generic neighbour)
SKIP_PAIRS={frozenset(('Rahway','MIDDLESEX')),   # Rahway took Woodbridge land in 1858: today's line is not the 1830 one
            frozenset(('Hardyston','Vernon')),   # moved in 1852 (Hamburg returned to Hardyston)
            frozenset(('Bergen','Elizabeth')),   # runs through Newark Bay
            frozenset(('Livingston','Springfield')),frozenset(('Orange','Springfield'))}  # already drawn in BOUNDS (Livingston's south line)
# Township lines that were rivers about 1830. The map already draws the river, so no second line is drawn
# (Hackensack Twp lay east of the Hackensack River; New Barbadoes between the Hackensack and the Saddle and
# Passaic; Saddle River Twp between the Saddle and the Passaic; Pequannock Twp's east line is the Pompton/Passaic).
RIVER_PAIRS={frozenset(x) for x in [('Hackensack','New Barbadoes'),('Hackensack','Lodi'),('Bergen','Lodi'),
  ('New Barbadoes','Saddle River'),('Lodi','Saddle River'),('Acquackanonk','Lodi'),('Acquackanonk','Saddle River'),
  ('Pequannock','Saddle River'),('MORRIS','Springfield'),('MORRIS','New Providence'),('New Providence','SOMERSET'),
  ('Franklin','Harrington'),('Franklin','New Barbadoes')]}  # Franklin's east line was the Saddle River
d=json.load(open(src))
G={}
for f in d['features']:
    p=f['properties'];k=p['county']+':'+p['mun_label']
    t=T.get(k)
    if t is None:
        if p['county']=='HUDSON':t='Bergen'
        elif p['county'] in ('PASSAIC','BERGEN','UNION','SUSSEX'):raise SystemExit('unassigned '+k)
        elif p['county'] in CTY_OK or p['county']=='MIDDLESEX':t=p['county']
        else:t='?'+p['county']
    G.setdefault(t,[]).append(shape(f['geometry']).buffer(0))
U={t:unary_union(v).buffer(0) for t,v in G.items()}
riv=[LineString([(q[1],q[0]) for q in r]) for r in json.load(open(rivf))]
RIV=unary_union(riv).buffer(0.0028)          # about 300 m: an edge this close to a drawn river is the river
names=sorted(U)
lines=[]
for i,A in enumerate(names):
    for B in names[i+1:]:
        if A not in NEW and B not in NEW:continue
        if A.startswith('?') or B.startswith('?') or A=='?' or B=='?':continue
        if frozenset((A,B)) in SKIP_PAIRS or frozenset((A,B)) in RIVER_PAIRS:continue
        e=U[A].boundary.intersection(U[B].boundary)
        if e.is_empty:continue
        segs=[g for g in getattr(e,'geoms',[e]) if g.geom_type in('LineString','MultiLineString')]
        flat=[]
        for g in segs:flat+=[g] if g.geom_type=='LineString' else list(g.geoms)
        if not flat:continue
        m=linemerge(MultiLineString(flat)).difference(RIV)
        for ls in ([m] if m.geom_type=='LineString' else list(getattr(m,'geoms',[]))):
            if ls.geom_type!='LineString':continue
            ls=ls.simplify(0.0010)
            if ls.length>0.006:lines.append({'p':[[round(y,4),round(x,4)] for x,y in ls.coords],'a':[A,B]})
# label points moved off the map's own labels (Highlands note, New Jersey - New York line); each must stay inside
LAB_AT={'Newton':(41.115,-74.765),'Vernon':(41.165,-74.53),'Stillwater':(41.04,-74.87)}
from shapely.geometry import Point
labs=[]
for t in sorted(NEW):
    if t not in U:continue
    g=U[t]
    if t in LAB_AT:
        la,lo=LAB_AT[t];assert g.contains(Point(lo,la)),t;labs.append([la,lo,t]);continue
    big=max([g] if g.geom_type=='Polygon' else list(g.geoms),key=lambda x:x.area)
    pt=polylabel(big,0.001);labs.append([round(pt.y,4),round(pt.x,4),t])
js=('/* Township lines about 1830 for Passaic, Bergen (with Bergen Twp, now Hudson), Union and Sussex counties.\n'
 '   Built by tools/township_geo.py from present-day municipal boundaries (NJOGIS) grouped into the townships they\n'
 '   were part of about 1830; sources in docs/townships-1830.md. l: lines [points, [township, neighbour]];\n'
 '   t: label points [lat, lon, name]. */\n'
 'const TWX='+json.dumps({'l':[[x['p'],x['a']] for x in lines],'t':labs},separators=(',',':'))+';\n')
open(out,'w').write(js)
print(len(lines),'lines',sum(len(x['p']) for x in lines),'points',len(js),'bytes');print(labs)
