# Builds frontend/region2-lines.js: county and town/township lines about 1830 for the second map region
# (Upper Susquehanna & Southern Finger Lakes). Method, as for the first region (tools/township_geo.py): each present-day
# town, city, township or borough (U.S. Census Bureau 2020 county subdivisions, cb_2020_36_cousub_500k and
# cb_2020_42_cousub_500k, https://www2.census.gov/geo/tiger/GENZ2020/shp/) is placed in the 1830 town or township it lay
# in, from the formation dates below; a line is drawn only where two present-day places lay in different 1830 units.
# A place made after 1830 from more than one 1830 unit is "undivided": no line is drawn through it (no source for the
# old line inside it). Lines moved by land transfers after 1830 are not drawn (SKIP). Sources (secondary compilations):
#   New York: NYG&B "<County> County, New York Cities, Towns, and Villages" pages,
#     https://www.newyorkfamilyhistory.org/knowledgebase/ (one per county; URLs in docs/region2.md)
#   Pennsylvania: Pennsylvania State Archives, "Incorporation Dates for Municipalities" (bradford.pdf pp. 22-23,
#     susquehanna.pdf pp. 120-121, tioga.pdf pp. 122-123),
#     https://www.phmc.state.pa.us/bah/dam/rg/di/IncorporationDatesForMunicipalities/pdfs/
# Run: python3 tools/region2_lines.py <dir with cb_2020_36_cousub_500k.*> <dir with cb_2020_42_cousub_500k.*>
#      frontend/region2-lines.js   (needs shapely and pyshp)
import json,sys,os
import shapefile
from shapely.geometry import shape,box,MultiLineString
from shapely.ops import unary_union,linemerge,polylabel
nydir,padir,out=sys.argv[1:4]
A={}   # (statefp, countyfp, Census NAMELSAD) -> (1830 unit, 1830 county) | ('U', parents, 1830 county) | None
def a(st,cf,cty,unit,*names):
    for n in names:A[(st,cf,n)]=(unit,cty)
def u(st,cf,cty,parents,*names):
    for n in names:A[(st,cf,n)]=('U',frozenset(parents),cty)
def x(st,cf,cty,*names):   # not placed in an 1830 town; its county line is drawn
    for n in names:A[(st,cf,n)]=('X',None,cty)
# ---- Pennsylvania (State Archives tables; townships formed by the end of 1830 count as 1830 townships)
B='015'   # Bradford
for t in ['Albany','Asylum','Athens','Burlington','Canton','Columbia','Franklin','Litchfield','Monroe','Orwell','Pike','Ridgebury',
          'Sheshequin','Smithfield','Springfield','Towanda','Troy','Tuscarora','Ulster','Warren','Wells','Windham','Wyalusing','Wysox']:
    a('42',B,'Bradford',t,t+' township')
a('42',B,'Bradford','Franklin','Barclay township');a('42',B,'Bradford','Towanda','North Towanda township','Towanda borough')
a('42',B,'Bradford','Pike','Stevens township','LeRaysville borough');a('42',B,'Bradford','Asylum','Terry township','Wilmot township')
a('42',B,'Bradford','Burlington','West Burlington township','Burlington borough');a('42',B,'Bradford','Canton','Alba borough','Canton borough')
a('42',B,'Bradford','Athens','Athens borough','Sayre borough','South Waverly borough');a('42',B,'Bradford','Monroe','Monroe borough')
a('42',B,'Bradford','Albany','New Albany borough');a('42',B,'Bradford','Columbia','Sylvania borough');a('42',B,'Bradford','Troy','Troy borough')
a('42',B,'Bradford','Wyalusing','Wyalusing borough')
u('42',B,'Bradford',['Canton','Troy'],'Armenia township');u('42',B,'Bradford',['Canton','Troy','Burlington','Franklin'],'Granville township')
u('42',B,'Bradford',['Pike','Wysox','Orwell'],'Herrick township','Standing Stone township');u('42',B,'Bradford',['Canton','Franklin'],'Leroy township')
u('42',B,'Bradford',['Albany','Franklin','Monroe'],'Overton township');u('42',B,'Bradford',['Orwell','Sheshequin'],'Rome township','Rome borough')
u('42',B,'Bradford',['Wells','Ridgebury'],'South Creek township')
S='115'   # Susquehanna
for t in ['Auburn','Bridgewater','Brooklyn','Choconut','Clifford','Gibson','Great Bend','Harford','Harmony','Herrick','Jackson','Lenox',
          'Middletown','New Milford','Rush','Silver Lake','Springville']:
    a('42',S,'Susquehanna',t,t+' township')
a('42',S,'Susquehanna','Lawsville','Liberty township');a('42',S,'Susquehanna','Springville','Dimock township')
a('42',S,'Susquehanna','Brooklyn','Lathrop township','Hop Bottom borough');a('42',S,'Susquehanna','Harmony','Oakland township','Oakland borough','Susquehanna Depot borough','Lanesboro borough')
a('42',S,'Susquehanna','Jackson','Thompson township','Thompson borough');a('42',S,'Susquehanna','Clifford','Forest City borough')
a('42',S,'Susquehanna','Great Bend','Great Bend borough','Hallstead borough');a('42',S,'Susquehanna','Bridgewater','Montrose borough')
a('42',S,'Susquehanna','New Milford','New Milford borough');a('42',S,'Susquehanna','Herrick','Union Dale borough')
u('42',S,'Susquehanna',['Herrick','Jackson','Gibson'],'Ararat township');u('42',S,'Susquehanna',['Middletown','Bridgewater','Silver Lake'],'Forest Lake township')
u('42',S,'Susquehanna',['Bridgewater','Lawsville'],'Franklin township');u('42',S,'Susquehanna',['Bridgewater','Rush','Middletown'],'Jessup township')
x('42',S,'Susquehanna','Apolacon township','Little Meadows borough','Friendsville borough')
T='117'   # Tioga, Pa.
for t in ['Brookfield','Charleston','Chatham','Covington','Deerfield','Delmar','Elkland','Farmington','Jackson','Lawrence','Liberty',
          'Middlebury','Morris','Richmond','Rutland','Shippen','Sullivan','Tioga','Union','Westfield']:
    a('42',T,'Tioga (PA)',t,t+' township')
a('42',T,'Tioga (PA)','Covington','Bloss township','Blossburg borough');a('42',T,'Tioga (PA)','Westfield','Clymer township','Westfield borough')
a('42',T,'Tioga (PA)','Shippen','Gaines township');a('42',T,'Tioga (PA)','Elkland','Nelson township','Osceola township','Elkland borough')
a('42',T,'Tioga (PA)','Deerfield','Knoxville borough');a('42',T,'Tioga (PA)','Lawrence','Lawrenceville borough');a('42',T,'Tioga (PA)','Liberty','Liberty borough')
a('42',T,'Tioga (PA)','Richmond','Mansfield borough');a('42',T,'Tioga (PA)','Rutland','Roseville borough');a('42',T,'Tioga (PA)','Tioga','Tioga borough')
a('42',T,'Tioga (PA)','Delmar','Wellsboro borough')
u('42',T,'Tioga (PA)',['Delmar','Charleston','Morris'],'Duncan township');u('42',T,'Tioga (PA)',['Delmar','Morris'],'Elk township')
u('42',T,'Tioga (PA)',['Covington','Sullivan','Union'],'Hamilton township');u('42',T,'Tioga (PA)',['Sullivan','Union'],'Ward township')
x('42',T,'Tioga (PA)','Putnam township')
# ---- New York (NYG&B county pages). 1830 counties: Chemung (1836) and Schuyler (1854) did not exist yet.
def ny(cf,cty,unit,*n):a('36',cf,cty,unit,*[m+' town' if not m.endswith((' city',' town')) else m for m in n])
def nyu(cf,cty,par,*n):u('36',cf,cty,par,*[m+' town' if not m.endswith((' city',' town')) else m for m in n])
BR='007'
for t in ['Chenango','Colesville','Conklin','Lisle','Sanford','Union','Vestal','Windsor']:ny(BR,'Broome',t,t)
ny(BR,'Broome','Chenango','Binghamton','Binghamton city','Fenton','Dickinson');ny(BR,'Broome','Conklin','Kirkwood')
ny(BR,'Broome','Lisle','Barker','Nanticoke','Triangle');ny(BR,'Broome','Union','Maine')
TI='107'
for t in ['Barton','Berkshire','Candor','Nichols','Owego','Spencer','Tioga']:ny(TI,'Tioga (NY)',t,t)
ny(TI,'Tioga (NY)','Newark','Newark Valley');ny(TI,'Tioga (NY)','Berkshire','Richford')
CH='015'
for t in ['Big Flats','Catlin','Chemung','Elmira','Erin','Southport','Veteran']:ny(CH,'Tioga (NY)',t,t)
ny(CH,'Tioga (NY)','Chemung','Baldwin');ny(CH,'Tioga (NY)','Elmira','Horseheads')
nyu(CH,'Tioga (NY)',['Chemung','Elmira','Southport'],'Ashland');nyu(CH,'Tioga (NY)',['Elmira','Southport'],'Elmira city')
nyu(CH,'Tioga (NY)',['Cayuta','Erin'],'Van Etten')
SC='097'
ny(SC,'Tioga (NY)','Catharine','Catharine','Montour');ny(SC,'Tioga (NY)','Cayuta','Cayuta');ny(SC,'Tioga (NY)','Catlin','Dix')
ny(SC,'Tompkins','Hector','Hector');ny(SC,'Steuben','Jersey','Orange');ny(SC,'Steuben','Reading','Reading');ny(SC,'Steuben','Tyrone','Tyrone')
TO='109'
for t in ['Caroline','Danby','Dryden','Enfield','Groton','Ithaca','Lansing','Newfield','Ulysses']:ny(TO,'Tompkins',t,t)
ny(TO,'Tompkins','Ithaca','Ithaca city')
CO='023'
for t in ['Cincinnatus','Cortlandville','Freetown','Homer','Marathon','Preble','Scott','Solon','Truxton','Virgil','Willet']:ny(CO,'Cortland',t,t)
ny(CO,'Cortland','Cortlandville','Cortland city');ny(CO,'Cortland','Truxton','Cuyler');ny(CO,'Cortland','Virgil','Harford','Lapeer')
ny(CO,'Cortland','Solon','Taylor')
CA='011'
for t in ['Aurelius','Brutus','Cato','Conquest','Fleming','Genoa','Ira','Ledyard','Locke','Mentz','Owasco','Scipio','Sempronius','Sennett',
          'Springport','Sterling','Venice','Victory']:ny(CA,'Cayuga',t,t)
ny(CA,'Cayuga','Auburn','Auburn city');ny(CA,'Cayuga','Locke','Summerhill');ny(CA,'Cayuga','Mentz','Montezuma')
ny(CA,'Cayuga','Sempronius','Moravia','Niles');nyu(CA,'Cayuga',['Aurelius','Mentz','Sennett'],'Throop')
SE='099'
for t in ['Covert','Fayette','Junius','Lodi','Ovid','Romulus','Seneca Falls','Tyre','Varick','Waterloo']:ny(SE,'Seneca',t,t)
x('36',SE,'Seneca','Geneva city')
CN='017'
for t in ['Bainbridge','Columbus','Coventry','German','Greene','Guilford','Lincklaen','McDonough','New Berlin','Norwich','Otselic','Oxford',
          'Pharsalia','Pitcher','Plymouth','Preston','Sherburne','Smithville','Smyrna']:ny(CN,'Chenango',t,t)
ny(CN,'Chenango','Bainbridge','Afton');ny(CN,'Chenango','Norwich','North Norwich','Norwich city')
OURS={('42',B),('42',S),('42',T),('36',BR),('36',TI),('36',CH),('36',SC),('36',TO),('36',CO),('36',CA),('36',SE),('36',CN)}
# Lines between these present-day places moved after 1830 (land transfers in the sources): not drawn.
SKIP={frozenset(p) for p in [('Hector town','Dix town'),('Hector town','Reading town'),('Catharine town','Cayuta town'),('Montour town','Cayuta town'),
  ('Caroline town','Danby town'),('Danby town','Dryden town'),('Barker town','Greene town'),('Coventry town','Greene town'),
  ('Coventry town','Oxford town'),('Lincklaen town','Pitcher town'),('New Berlin town','Sherburne town'),('Freetown town','Virgil town'),
  ('Auburn city','Aurelius town')]}
# Neighbouring counties: taken as their own 1830 county (Pa.: Wyoming 1842 and Lackawanna 1878 were Luzerne; Sullivan 1847 was Lycoming).
NB={('42','131'):'Luzerne',('42','069'):'Luzerne',('42','079'):'Luzerne',('42','113'):'Lycoming',('42','081'):'Lycoming',('42','105'):'Potter',
    ('42','127'):'Wayne (PA)',('36','101'):'Steuben'}
# Neighbouring towns in the same 1830 county as a town of ours (Steuben): which shared lines are 1830 town lines.
NBTOWN={'Bradford town':'Jersey'}   # Bradford, Steuben Co., was made from Jersey (now Orange) in 1836
G=[]
for d,st in ((nydir,'36'),(padir,'42')):
    r=shapefile.Reader(os.path.join(d,f'cb_2020_{st}_cousub_500k'));fl=[f[0] for f in r.fields[1:]]
    for sr in r.iterShapeRecords():
        p=dict(zip(fl,sr.record));G.append((st,p['COUNTYFP'],p['NAMELSAD'],p['NAME'],shape(sr.shape.__geo_interface__).buffer(0)))
ours=[g for g in G if (g[0],g[1]) in OURS]
missing=[(s,c,n) for s,c,n,_,_ in ours if (s,c,n) not in A and not n.startswith('County subdivisions not defined')]
assert not missing,missing
ou=unary_union([g[4] for g in ours]);x0,y0,x1,y1=ou.bounds;ZONE=box(x0-.3,y0-.3,x1+.3,y1+.3)
nbrs=[g for g in G if (g[0],g[1]) not in OURS and g[4].intersects(ZONE.buffer(0)) and g[4].distance(ou)<0.002]
def info(g):
    s,c,n,nm,geo=g
    if (s,c) in OURS:return A.get((s,c,n),None)
    cty=NB.get((s,c),'NB'+s+c)
    if n in NBTOWN:return (NBTOWN[n],'Steuben')
    return ('NB:'+s+c+':'+n,cty)
def same_county(i,j):return i[-1]==j[-1]
def different_unit(i,j):
    if i is None or j is None:return False
    if i[0]=='U' and j[0]=='U':return not (i[1]&j[1]) if same_county(i,j) else True
    if i[0]=='U':return (not same_county(i,j)) or j[0] not in i[1]
    if j[0]=='U':return (not same_county(i,j)) or i[0] not in j[1]
    return i!=j
tl=[];cl=[];allp=ours+nbrs
from shapely.strtree import STRtree
tree=STRtree([g[4] for g in allp])
for ia,ga in enumerate(allp):
    if (ga[0],ga[1]) not in OURS:continue
    for ib in tree.query(ga[4].buffer(0.0005)):
        ib=int(ib)
        if ib<=ia and (allp[ib][0],allp[ib][1]) in OURS:continue
        gb=allp[ib]
        if ib==ia:continue
        e=ga[4].boundary.intersection(gb[4].buffer(0.0004))
        if e.is_empty or e.length<0.003:continue
        i,j=info(ga),info(gb)
        cty_line=i is not None and j is not None and not same_county(i,j)
        if i is None or j is None:continue
        if frozenset((ga[2],gb[2])) in SKIP:continue
        if not cty_line and (i[0]=='X' or j[0]=='X'):continue   # not placed: no town line
        if cty_line:cl.append(e)
        elif (gb[0],gb[1]) in OURS and different_unit(i,j):tl.append(e)
        elif (gb[0],gb[1]) not in OURS and i[-1]=='Steuben' and different_unit(i,j) and gb[2] not in NBTOWN:tl.append(e)
def lines(gs,tol):
    flat=[]
    for g in gs:
        for q in ([g] if g.geom_type=='LineString' else list(getattr(g,'geoms',[]))):
            if q.geom_type=='LineString':flat.append(q)
            elif q.geom_type=='MultiLineString':flat+=list(q.geoms)
    m=linemerge(unary_union(flat))
    res=[]
    for q in ([m] if m.geom_type=='LineString' else list(m.geoms)):
        q=q.simplify(tol)
        if q.length>0.004:res.append([[round(y,4),round(x,4)] for x,y in q.coords])
    return res
# labels: one per 1830 unit, at the inside point of its largest piece
UN={}
for g in ours:
    i=info(g)
    if i and i[0] not in('U','X'):UN.setdefault(i,[]).append(g[4])
lab=[]
for (t,c),gs in UN.items():
    U_=unary_union(gs);big=max([U_] if U_.geom_type=='Polygon' else list(U_.geoms),key=lambda q:q.area);pt=polylabel(big,0.002)
    name='Spring Hill' if (t,c)==('Tuscarora','Bradford') else t
    lab.append([round(pt.y,4),round(pt.x,4),name,c])
# 1830 county names: one per 1830 county, at the inside point of its part of the region
CU={}
for g in ours:
    i=info(g)
    if i:CU.setdefault(i[-1],[]).append(g[4])
KAT={'Tioga (NY)':(42.255,-76.62)}   # 1830 Tioga, N.Y.: placed in Erin and Spencer, clear of today's Chemung and Tioga names
klab=[]
for c,gs in CU.items():
    U_=unary_union(gs);big=max([U_] if U_.geom_type=='Polygon' else list(U_.geoms),key=lambda q:q.area);pt=polylabel(big,0.002)
    ya,xa=KAT.get(c,(pt.y,pt.x))
    klab.append([round(ya,4),round(xa,4),c.replace(' (NY)','').replace(' (PA)','')+' Co.'])
TL=lines(tl,0.0012);CL=lines(cl,0.0012)
js=('/* Lines about 1830 for the second map region: town and township lines (t) and county lines (c), with one name per 1830\n'
    '   town or township (n: [lat, lon, 1830 name, 1830 county]) and per 1830 county (k: [lat, lon, name]). Built by tools/region2_lines.py from present-day Census\n'
    '   county subdivisions grouped by formation dates (sources and method: docs/region2.md). Approximate: lines inside\n'
    '   places made from more than one 1830 town, and lines moved by later land transfers, are not drawn. */\n'
    'const R2L='+json.dumps({'t':TL,'c':CL,'n':sorted(lab,key=lambda q:(q[3],q[2])),'k':sorted(klab,key=lambda q:q[2])},separators=(',',':'))+';\n')
open(out,'w').write(js)
print(len(js),'bytes',len(TL),'town line pieces',len(CL),'county line pieces',len(lab),'names')
