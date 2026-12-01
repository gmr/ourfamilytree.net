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
T={};PAR={}
def a(twp,*m):            # whole municipality lay in one 1830 township
    for x in m:T[x]=twp;PAR[twp]={twp}
def u(parents,*m):        # undivided: formed from more than one 1830 township; no line is drawn inside it
    for x in m:T[x]='U:'+x;PAR['U:'+x]=set(parents)
# --- Passaic County (formed 1837) ---
a('Pompton','PASSAIC:West Milford Township','PASSAIC:Ringwood Borough','PASSAIC:Wanaque Borough','PASSAIC:Bloomingdale Borough','PASSAIC:Pompton Lakes Borough')
a('Saddle River','PASSAIC:Wayne Township','PASSAIC:Haledon Borough','PASSAIC:North Haledon Borough','PASSAIC:Prospect Park Borough','PASSAIC:Hawthorne Borough','PASSAIC:Totowa Borough')
a('Acquackanonk','PASSAIC:Clifton City','PASSAIC:Passaic City','PASSAIC:Little Falls Township','PASSAIC:Woodland Park Borough')
u(['Acquackanonk','Saddle River'],'PASSAIC:Paterson City')  # Acquackanonk (Essex) and, for most of the First Ward, Saddle River (Bergen)
# --- Bergen County ---
a('Hackensack',*['BERGEN:'+x for x in ['Bergenfield Borough','Bogota Borough','Cliffside Park Borough','Cresskill Borough','Edgewater Borough','Englewood City','Englewood Cliffs Borough','Fairview Borough','Fort Lee Borough','Leonia Borough','New Milford Borough','Palisades Park Borough','Ridgefield Borough','Ridgefield Park Village','Teaneck Township','Tenafly Borough']])
a('New Barbadoes',*['BERGEN:'+x for x in ['Hackensack City','Maywood Borough','Paramus Borough','River Edge Borough','Rochelle Park Township']])
a('Harrington',*['BERGEN:'+x for x in ['Closter Borough','Harrington Park Borough','Northvale Borough','Norwood Borough','Old Tappan Borough','Rockleigh Borough','Washington Township','Westwood Borough','Hillsdale Borough','Emerson Borough','Park Ridge Borough','Woodcliff Lake Borough','Montvale Borough','River Vale Township']])
a('Franklin',*['BERGEN:'+x for x in ['Franklin Lakes Borough','Mahwah Township','Midland Park Borough','Oakland Borough','Ramsey Borough','Wyckoff Township','Ridgewood Village']])
a('Saddle River',*['BERGEN:'+x for x in ['Elmwood Park Borough','Fair Lawn Borough','Garfield City','Saddle Brook Township','Wallington Borough']])
a('Lodi',*['BERGEN:'+x for x in ['East Rutherford Borough','Hasbrouck Heights Borough','Little Ferry Borough','Moonachie Borough','South Hackensack Township','Teterboro Borough','Carlstadt Borough','Wood-Ridge Borough','Rutherford Borough','Lyndhurst Township','North Arlington Borough']])
# mixed parents (review, 1 Dec)
u(['Harrington','New Barbadoes'],'BERGEN:Oradell Borough')
u(['Franklin','Harrington'],*['BERGEN:'+x for x in ['Allendale Borough','Upper Saddle River Borough','Ho-Ho-Kus Borough','Saddle River Borough','Waldwick Borough']])  # via Orvil Twp 1886
u(['Lodi','Saddle River'],'BERGEN:Lodi Borough')
u(['Harrington','Hackensack'],*['BERGEN:'+x for x in ['Alpine Borough','Demarest Borough','Dumont Borough','Haworth Borough']])
u(['Franklin','Saddle River'],'BERGEN:Glen Rock Borough')
# Hudson County: in 1830 Bergen Twp (Bergen Co.); Kearny, Harrison, East Newark were the south of Lodi Twp
a('Lodi','HUDSON:Kearny Town','HUDSON:Harrison Town','HUDSON:East Newark Borough')
# --- Union County (formed 1857; Essex Co. in 1830) ---
a('Elizabeth','UNION:Elizabeth City')
a('Union','UNION:Union Township','UNION:Hillside Township','UNION:Roselle Park Borough')
a('Rahway','UNION:Clark Township')
u(['Rahway','Woodbridge'],'UNION:Rahway City')  # 1858 city from Rahway Twp and Woodbridge Twp (Middlesex)
a('Westfield','UNION:Westfield Town','UNION:Mountainside Borough','UNION:Plainfield City','UNION:Scotch Plains Township','UNION:Fanwood Borough')
a('Springfield','UNION:Springfield Township','ESSEX:Millburn Township')
a('New Providence','UNION:New Providence Borough','UNION:Berkeley Heights Township')
u(['Elizabeth','Rahway','Union'],'UNION:Linden City','UNION:Roselle Borough','UNION:Winfield Township')
u(['Springfield','Union','Westfield','Rahway','Elizabeth'],'UNION:Cranford Township','UNION:Garwood Borough','UNION:Kenilworth Borough')
u(['New Providence','Springfield'],'UNION:Summit City')
# --- Sussex County ---
a('Newton','SUSSEX:Andover Borough','SUSSEX:Andover Township','SUSSEX:Hampton Township','SUSSEX:Newton Town')
a('Frankford','SUSSEX:Frankford Township','SUSSEX:Branchville Borough')
a('Byram','SUSSEX:Byram Township','SUSSEX:Hopatcong Borough','SUSSEX:Stanhope Borough')
a('Hardyston','SUSSEX:Hardyston Township','SUSSEX:Franklin Borough')
for x in ['Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage']:a(x,'SUSSEX:%s Township'%x)
a('Wantage','SUSSEX:Sussex Borough')
u(['Byram','Frankford','Hardyston','Newton'],'SUSSEX:Sparta Township','SUSSEX:Ogdensburg Borough')   # Sparta 1845
u(['Frankford','Newton'],'SUSSEX:Lafayette Township')
u(['Newton','Green','Stillwater'],'SUSSEX:Fredon Township')
u(['Green','Newton'],'SUSSEX:Green Township')       # Newton land added 1853
u(['Vernon','Hardyston'],'SUSSEX:Hamburg Borough')
# --- Essex County (1830 townships; Snyder p. 125ff as cited) ---
a('Bloomfield',*['ESSEX:'+x for x in ['Belleville Township','Bloomfield Township','Glen Ridge Borough','Nutley Township']])
a('Caldwell',*['ESSEX:'+x for x in ['Caldwell Borough','Cedar Grove Township','Essex Fells Borough','Fairfield Township','North Caldwell Borough','Verona Township','West Caldwell Township']])
a('Orange','ESSEX:City of Orange Township','ESSEX:East Orange City')
a('Livingston','ESSEX:Livingston Township')
u(['Bloomfield','Acquackanonk','Caldwell'],'ESSEX:Montclair Township')   # 1868 from Bloomfield; 1907 tract from Little Falls (Acquackanonk); Caldwell neighbourhoods
u(['Newark','Orange','Elizabeth','Union'],'ESSEX:Newark City')            # Clinton (1902) and Vailsburg (1905) annexed
u(['Orange','Caldwell','Livingston'],'ESSEX:West Orange Township')        # Fairmount and later additions
u(['Orange','Newark','Elizabeth','Union'],'ESSEX:South Orange Village Township','ESSEX:Maplewood Township','ESSEX:Irvington Township')  # via Clinton Twp (1834)
a('Livingston','ESSEX:Roseland Borough')   # review: from Livingston only
# --- Morris County (1830 townships; Snyder p. 191ff as cited) ---
a('Hanover',*['MORRIS:'+x for x in ['Hanover Township','East Hanover Township','Parsippany-Troy Hills Township','Morris Plains Borough']])
u(['Hanover','Pequannock'],'MORRIS:Boonton Town','MORRIS:Mountain Lakes Borough')   # review 1 Dec: Boonton 1866 from Hanover+Pequannock; Mountain Lakes 1924 from Boonton Twp+Hanover
a('Pequannock',*['MORRIS:'+x for x in ['Pequannock Township','Boonton Township','Butler Borough','Kinnelon Borough','Lincoln Park Borough','Montville Township','Riverdale Borough']])
a('Chatham',*['MORRIS:'+x for x in ['Chatham Borough','Chatham Township','Madison Borough']])
u(['Chatham','Hanover'],'MORRIS:Florham Park Borough')   # review: a note says from Madison and Hanover
a('Morris',*['MORRIS:'+x for x in ['Morris Township','Morristown Town','Long Hill Township','Harding Township']])
a('Chester','MORRIS:Chester Township','MORRIS:Chester Borough')
a('Washington','MORRIS:Washington Township')
a('Randolph',*['MORRIS:'+x for x in ['Randolph Township','Mine Hill Township','Victory Gardens Borough']])
u(['Randolph','Hanover','Pequannock'],'MORRIS:Dover Town')   # review: cited timeline says from Rockaway and Randolph
a('Roxbury',*['MORRIS:'+x for x in ['Roxbury Township','Mount Olive Township','Mount Arlington Borough','Netcong Borough']])
a('Mendham','MORRIS:Mendham Township','MORRIS:Mendham Borough')
a('Jefferson','MORRIS:Jefferson Township')
u(['Hanover','Pequannock'],'MORRIS:Rockaway Township','MORRIS:Rockaway Borough','MORRIS:Denville Township')   # Rockaway Twp 1844
u(['Randolph','Hanover','Pequannock','Roxbury'],'MORRIS:Wharton Borough')   # review: cited timeline says from Roxbury
# --- Warren County (formed 1824 from Sussex) ---
a('Greenwich','WARREN:Greenwich Township','WARREN:Pohatcong Township','WARREN:Alpha Borough')
a('Oxford','WARREN:Oxford Township','WARREN:Belvidere Town','WARREN:White Township')
a('Knowlton','WARREN:Knowlton Township','WARREN:Blairstown Township')
a('Mansfield','WARREN:Mansfield Township','WARREN:Washington Township','WARREN:Washington Borough')
a('Independence','WARREN:Independence Township','WARREN:Allamuchy Township')
a('Hardwick','WARREN:Frelinghuysen Township')
u(['Greenwich','Mansfield','Oxford'],'WARREN:Franklin Township')
u(['Greenwich','Oxford'],'WARREN:Harmony Township','WARREN:Lopatcong Township','WARREN:Phillipsburg Town')
u(['Knowlton','Oxford'],'WARREN:Hope Township','WARREN:Liberty Township')
u(['Hardwick','Pahaquarry'],'WARREN:Hardwick Township')
u(['Independence','Mansfield'],'WARREN:Hackettstown Town')
# --- Somerset County ---
a('Bedminster','SOMERSET:Bedminster Township','SOMERSET:Peapack-Gladstone Borough')
a('Bernards','SOMERSET:Bernards Township','SOMERSET:Bernardsville Borough','SOMERSET:Far Hills Borough')
a('Bridgewater',*['SOMERSET:'+x for x in ['Bridgewater Township','Branchburg Township','Bound Brook Borough','Raritan Borough','Somerville Borough']])
a('Franklin (Somerset)','SOMERSET:Franklin Township','SOMERSET:South Bound Brook Borough')
a('Hillsborough','SOMERSET:Hillsborough Township','SOMERSET:Manville Borough','SOMERSET:Millstone Borough')
a('Montgomery','SOMERSET:Montgomery Township','SOMERSET:Rocky Hill Borough')
a('Warren (Somerset)',*['SOMERSET:'+x for x in ['Warren Township','Green Brook Township','Watchung Borough','North Plainfield Borough']])
# --- Hunterdon County (1830 townships; Snyder p. 155ff as cited) ---
H=lambda *m:['HUNTERDON:'+x for x in m]
a('Alexandria',*H('Alexandria Township','Holland Township','Milford Borough'))
a('Amwell',*H('Delaware Township','East Amwell Township','West Amwell Township','Flemington Borough','Lambertville City','Raritan Township','Stockton Borough'))
a('Bethlehem',*H('Bethlehem Township','Bloomsbury Borough','Union Township'))
a('Kingwood',*H('Kingwood Township','Franklin Township'))   # Franklin 1845 from Kingwood (Wikipedia; not checked in Snyder)
a('Lebanon',*H('Lebanon Township'))
a('Readington',*H('Readington Township'))
u(['Tewksbury','Readington'],*H('Tewksbury Township'))   # took Readington land 1832, 1861
u(['Lebanon','Tewksbury'],*H('Clinton Township','Califon Borough','High Bridge Borough','Lebanon Borough'))   # Clinton Twp gained Tewksbury land 1871, 1891
u(['Lebanon','Kingwood','Bethlehem'],*H('Clinton Town'))
u(['Alexandria','Kingwood'],*H('Frenchtown Borough'))
u(['Lebanon','Bethlehem'],*H('Glen Gardner Borough','Hampton Borough'))
# --- Mercer County (formed 1838 from Hunterdon, Middlesex, Burlington and Somerset) ---
M=lambda *m:['MERCER:'+x for x in m]
a('Hopewell',*M('Hopewell Township','Hopewell Borough','Pennington Borough'))
a('Lawrence',*M('Lawrence Township'))
a('Nottingham',*M('Hamilton Township'))                  # Burlington Co. in 1830
a('East Windsor',*M('East Windsor Township','Hightstown Borough'))   # Middlesex Co. in 1830
a('West Windsor',*M('West Windsor Township'))
u(['East Windsor','Nottingham'],*M('Robbinsville Township'))   # from East Windsor per Wikipedia; Nottingham not ruled out
u(['Trenton','Lawrence'],*M('Ewing Township'))
u(['Trenton','Nottingham','Lawrence'],*M('Trenton City'))
u(['Montgomery','West Windsor'],*M('Princeton'))
# --- Middlesex County ---
X=lambda *m:['MIDDLESEX:'+x for x in m]
a('Woodbridge',*X('Woodbridge Township','Carteret Borough','Metuchen Borough'))
a('Piscataway',*X('Piscataway Township','Dunellen Borough','Middlesex Borough','South Plainfield Borough'))
a('Perth Amboy',*X('Perth Amboy City'))
a('South Brunswick',*X('South Brunswick Township'))
a('South Amboy',*X('Monroe Township','Jamesburg Borough','Old Bridge Township','Sayreville Borough','South Amboy City'))
u(['Piscataway','Woodbridge'],*X('Edison Township'))
u(['Piscataway','Woodbridge','New Brunswick'],*X('Highland Park Borough'))
u(['New Brunswick','North Brunswick','Franklin (Somerset)'],*X('New Brunswick City'))
u(['North Brunswick','South Brunswick','Franklin (Somerset)'],*X('North Brunswick Township'))
u(['North Brunswick','South Amboy'],*X('Milltown Borough','East Brunswick Township','Helmetta Borough','Spotswood Borough','South River Borough'))
u(['South Brunswick','South Amboy','East Windsor'],*X('Cranbury Township','Plainsboro Township'))   # review: where the rest of East Windsor went in 1838 is not stated
# --- Monmouth County (Ocean County, formed 1850 from it, is not drawn) ---
O=lambda *m:['MONMOUTH:'+x for x in m]
a('Middletown',*O('Middletown Township','Atlantic Highlands Borough','Highlands Borough','Hazlet Township','Holmdel Township','Keyport Borough','Union Beach Borough','Keansburg Borough','Aberdeen Township','Matawan Borough'))
a('Freehold',*O('Freehold Township','Freehold Borough','Marlboro Township','Manalapan Township','Englishtown Borough'))
a('Upper Freehold',*O('Upper Freehold Township','Allentown Borough'))
a('Howell',*O('Howell Township','Farmingdale Borough','Wall Township','Belmar Borough','Lake Como Borough','Spring Lake Borough','Spring Lake Heights Borough','Sea Girt Borough','Manasquan Borough','Brielle Borough'))
a('Shrewsbury',*O('Shrewsbury Township','Shrewsbury Borough','Tinton Falls Borough','Red Bank Borough','Little Silver Borough','Fair Haven Borough','Rumson Borough','Ocean Township','Long Branch City','Asbury Park City','Sea Bright Borough','Allenhurst Borough','Deal Borough','Monmouth Beach Borough','Interlaken Borough','Loch Arbour Village','Eatontown Borough','West Long Branch Borough','Oceanport Borough','Neptune Township','Neptune City Borough','Bradley Beach Borough','Avon-by-the-Sea Borough'))
u(['Freehold','Middletown','Shrewsbury'],*O('Colts Neck Township'))
u(['Freehold','Upper Freehold'],*O('Millstone Township','Roosevelt Borough'))
ALL={'PASSAIC','BERGEN','UNION','SUSSEX','ESSEX','MORRIS','WARREN','SOMERSET','HUNTERDON','MERCER','MIDDLESEX','MONMOUTH'}
GENERIC=set()   # neighbours drawn only as "the county" (their own townships are not drawn)
NEW={'Pompton','Hackensack','New Barbadoes','Harrington','Franklin','Saddle River','Lodi','Elizabeth','Union','Rahway','Westfield','Springfield','New Providence',
     'Newton','Frankford','Byram','Hardyston','Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage','Bergen','Green',
     'Acquackanonk','Bloomfield','Caldwell','Orange','Livingston','Newark',
     'Hanover','Pequannock','Chatham','Morris','Chester','Washington','Randolph','Roxbury','Mendham','Jefferson',
     'Greenwich','Oxford','Knowlton','Mansfield','Independence','Hardwick','Pahaquarry',
     'Bedminster','Bernards','Bridgewater','Franklin (Somerset)','Hillsborough','Montgomery','Warren (Somerset)',
     'Alexandria','Amwell','Bethlehem','Kingwood','Lebanon','Readington','Tewksbury','Hopewell','Lawrence','Trenton','Nottingham',
     'East Windsor','West Windsor','Woodbridge','Piscataway','Perth Amboy','New Brunswick','North Brunswick','South Brunswick','South Amboy',
     'Middletown','Freehold','Upper Freehold','Howell','Shrewsbury'}
# labels drawn by TWX (Morris and Essex names are already on the map as TWPL; some phase-1 names ride on record circles)
LABEL={'Pompton','Hackensack','New Barbadoes','Harrington','Lodi','Elizabeth','Union','Rahway','Newton','Frankford','Byram',
       'Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage','Bergen','Washington',
       'Greenwich','Oxford','Knowlton','Mansfield','Independence',
       'Bedminster','Bernards','Bridgewater','Franklin (Somerset)','Hillsborough','Montgomery','Warren (Somerset)',
       'Alexandria','Amwell','Bethlehem','Kingwood','Lebanon','Readington','Hopewell','Lawrence','Nottingham','East Windsor','West Windsor',
       'Woodbridge','Piscataway','Perth Amboy','South Brunswick','South Amboy','Middletown','Freehold','Upper Freehold','Howell','Shrewsbury'}
SKIP_PAIRS={frozenset(x) for x in [('Rahway','Woodbridge'),   # Rahway took Woodbridge land in 1858: today's line is not the 1830 one
            ('Hardyston','Vernon'),     # Hamburg: sources disagree about 1852
            ('Bergen','Elizabeth'),('Bergen','Newark'),   # Newark Bay
            ('Chester','Washington'),
            ('Hopewell','Amwell'),          # review: only 'portions of Hopewell' went to Mercer in 1838
            ('East Windsor','South Amboy'),('East Windsor','South Brunswick'),   # rest of East Windsor (1838) not placed   # Chester gained Washington land in 1840 and 1853
            ]}
# Township lines that were rivers about 1830. The map already draws the river, so no second line is drawn.
RIVER_PAIRS={frozenset(x) for x in [('Hackensack','New Barbadoes'),('Hackensack','Lodi'),('Bergen','Lodi'),
  ('New Barbadoes','Saddle River'),('Lodi','Saddle River'),('Acquackanonk','Lodi'),('Acquackanonk','Saddle River'),
  ('Pequannock','Saddle River'),('Franklin','Harrington'),('Franklin','New Barbadoes'),
  ('Newark','Lodi'),('Bloomfield','Lodi'),
  ('Hanover','Caldwell'),('Pequannock','Caldwell'),('Hanover','Livingston'),('Chatham','Livingston'),('Chatham','Springfield'),
  ('Chatham','New Providence'),('Morris','New Providence'),('New Providence','Warren (Somerset)'),('Morris','Warren (Somerset)')]}
COUNTY_LAB={'HUNTERDON':'HUNTERDON CO.','MIDDLESEX':'MIDDLESEX CO.','MONMOUTH':'MONMOUTH CO.','WARREN':'WARREN CO.','SOMERSET':'SOMERSET CO.','HUDSON':'BERGEN (NOW HUDSON)'}
d=json.load(open(src))
G={};CG={}
for f in d['features']:
    p=f['properties'];c=p['county'];k=c+':'+p['mun_label'];g=shape(f['geometry']).buffer(0)
    t=T.get(k)
    if t is None:
        if c=='HUDSON':t='Bergen';PAR[t]={t}
        elif c in ALL:raise SystemExit('unassigned '+k)
        elif c in GENERIC:t=c;PAR[t]={c}
        else:t='?'+c;PAR[t]={t}
    G.setdefault(t,[]).append(g)
    if c in COUNTY_LAB:CG.setdefault(c,[]).append(g)
U={t:unary_union(v).buffer(0) for t,v in G.items()}
riv=[LineString([(q[1],q[0]) for q in r]) for r in json.load(open(rivf))]
RIV=unary_union(riv).buffer(0.0028)          # about 300 m: an edge this close to a drawn river is the river
def blocked(A,B):
    PA,PB=PAR[A],PAR[B]
    if PA&PB:return True                      # the line could run through land whose 1830 township is unknown
    if not (PA|PB)&NEW:return True
    if any(p.startswith('?') for p in PA|PB):return True
    return any(frozenset((x,y)) in SKIP_PAIRS or frozenset((x,y)) in RIVER_PAIRS for x in PA for y in PB)
names=sorted(U)
lines=[]
for i,A in enumerate(names):
    for B in names[i+1:]:
        if blocked(A,B):continue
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
CLAB_AT={'SOMERSET':(40.585,-74.70),'MONMOUTH':(40.33,-74.24),'HUDSON':(40.70,-74.085)}   # clear of the map's own notes and rivers
MOVE={}
LAB_AT={'Franklin (Somerset)':(40.545,-74.535),'Hillsborough':(40.475,-74.66),'Newton':(41.115,-74.765),'Vernon':(41.165,-74.53),'Stillwater':(41.04,-74.87)}
from shapely.geometry import Point
labs=[]
for t in sorted(LABEL):
    if t not in U:continue
    g=U[t]
    if t in LAB_AT:
        la,lo=LAB_AT[t];assert g.contains(Point(lo,la)),t;labs.append([la,lo,t]);continue
    big=max([g] if g.geom_type=='Polygon' else list(g.geoms),key=lambda x:x.area)
    pt=polylabel(big,0.001);labs.append([round(pt.y,4),round(pt.x,4),t])
labs=[[la,lo,t.split(' (')[0],t] for la,lo,t in labs]   # [lat, lon, name shown, key]
cl=[]
for c,txt in COUNTY_LAB.items():
    g=unary_union(CG[c]);big=max([g] if g.geom_type=='Polygon' else list(g.geoms),key=lambda x:x.area)
    if c in CLAB_AT:la,lo=CLAB_AT[c]
    else:pt=polylabel(big,0.001);la,lo=pt.y,pt.x
    cl.append([round(la,4),round(lo,4),txt])
# check: each stored Morris/Essex label (TWPL) should fall in its 1830 township (or in undivided land that includes it)
if len(sys.argv)>4:
    for la,lo,t,*_ in json.load(open(sys.argv[4]))['TWPL']:
        hit=[k for k,g in U.items() if g.contains(Point(lo,la))]
        ok=any(t in PAR[k] for k in hit)
        print('TWPL',t,'OK' if ok else 'NOT IN its township: lies in '+','.join(hit))
        if not ok and t in U:   # the stored label sits outside the drawn township: show it inside (TWPL itself is not changed)
            g=U[t];big=max([g] if g.geom_type=='Polygon' else list(g.geoms),key=lambda x:x.area)
            pt=polylabel(big,0.001);MOVE[t]=[round(pt.y,4),round(pt.x,4)];print('  label shown at',MOVE[t])
js=('/* Township lines about 1830 for Passaic, Bergen (with Bergen Twp, now Hudson), Union and Sussex counties.\n'
 '   Built by tools/township_geo.py from present-day municipal boundaries (NJOGIS) grouped into the townships they\n'
 '   were part of about 1830; sources in docs/townships-1830.md. l: lines [points, [township, neighbour]];\n'
 '   t: label points [lat, lon, name]. */\n'
 'const TWX='+json.dumps({'b':1,'m':MOVE,'l':[[x['p'],x['a']] for x in lines],'t':labs,'c':cl},separators=(',',':'))+';\n')
open(out,'w').write(js)
print(len(lines),'lines',sum(len(x['p']) for x in lines),'points',len(js),'bytes');print(labs);print(cl)
