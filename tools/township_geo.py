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
a('Acquackanonk','PASSAIC:Clifton City','PASSAIC:Passaic City','PASSAIC:Woodland Park Borough')
u(['Acquackanonk','Caldwell'],'PASSAIC:Little Falls Township')   # Snyder p. 209: 1837 part of Caldwell added
u(['Acquackanonk','Saddle River'],'PASSAIC:Paterson City')  # Acquackanonk (Essex) and, for most of the First Ward, Saddle River (Bergen)
# --- Bergen County ---
a('Hackensack',*['BERGEN:'+x for x in ['Bergenfield Borough','Bogota Borough','Cliffside Park Borough','Cresskill Borough','Edgewater Borough','Englewood City','Englewood Cliffs Borough','Fairview Borough','Fort Lee Borough','Leonia Borough','New Milford Borough','Palisades Park Borough','Ridgefield Borough','Ridgefield Park Village','Teaneck Township','Tenafly Borough']])
a('New Barbadoes',*['BERGEN:'+x for x in ['Maywood Borough','River Edge Borough','Rochelle Park Township']])
a('Harrington',*['BERGEN:'+x for x in ['Closter Borough','Northvale Borough','Norwood Borough','Old Tappan Borough','Rockleigh Borough','Haworth Borough']])
u(['Harrington','Franklin'],*['BERGEN:'+x for x in ['Harrington Park Borough','Washington Township','Westwood Borough','Hillsdale Borough','Emerson Borough','Park Ridge Borough','Woodcliff Lake Borough','Montvale Borough','River Vale Township']])   # Snyder p. 88: Washington Twp took part of Hohokus (Franklin) 1852, place not given
a('Franklin',*['BERGEN:'+x for x in ['Franklin Lakes Borough','Mahwah Township','Midland Park Borough','Oakland Borough','Ramsey Borough','Wyckoff Township','Allendale Borough','Waldwick Borough']])
u(['Franklin','Harrington'],'BERGEN:Ridgewood Village')   # Snyder pp. 83, 85: 1902 part from Orvil
u(['New Barbadoes','Lodi'],'BERGEN:Hackensack City','BERGEN:Little Ferry Borough')   # Snyder pp. 79-82: 1896 Lodi area to Hackensack; Little Ferry 1894 from both
u(['New Barbadoes','Harrington','Franklin'],'BERGEN:Paramus Borough')   # Snyder pp. 77, 84: 1939 part from Emerson
a('Saddle River',*['BERGEN:'+x for x in ['Elmwood Park Borough','Fair Lawn Borough','Garfield City','Saddle Brook Township']])
a('Lodi',*['BERGEN:'+x for x in ['East Rutherford Borough','Hasbrouck Heights Borough','Wallington Borough','Moonachie Borough','South Hackensack Township','Teterboro Borough','Carlstadt Borough','Wood-Ridge Borough','Rutherford Borough','Lyndhurst Township','North Arlington Borough']])
# mixed parents (review, 1 Dec)
u(['Harrington','New Barbadoes','Hackensack'],'BERGEN:Oradell Borough')   # Snyder pp. 76, 83: 1894 part from Palisades
u(['Franklin','Harrington'],*['BERGEN:'+x for x in ['Upper Saddle River Borough','Ho-Ho-Kus Borough','Saddle River Borough']])  # via Orvil Twp 1886
u(['Lodi','Saddle River'],'BERGEN:Lodi Borough')
u(['Harrington','Hackensack'],*['BERGEN:'+x for x in ['Alpine Borough','Demarest Borough','Dumont Borough']])
u(['Franklin','Saddle River'],'BERGEN:Glen Rock Borough')
# Hudson County: in 1830 Bergen Twp (Bergen Co.); Kearny, Harrison, East Newark were the south of Lodi Twp
a('Lodi','HUDSON:Kearny Town','HUDSON:Harrison Town','HUDSON:East Newark Borough')
# --- Union County (formed 1857; Essex Co. in 1830) ---
u(['Elizabeth','Union','Rahway'],'UNION:Elizabeth City')   # Snyder pp. 238, 241
a('Union','UNION:Hillside Township','UNION:Roselle Park Borough')
u(['Union','Rahway','Elizabeth'],'UNION:Union Township')   # Snyder p. 241: minor parts 1861, 1863
a('Rahway','UNION:Clark Township')
u(['Rahway','Woodbridge'],'UNION:Rahway City')  # 1858 city from Rahway Twp and Woodbridge Twp (Middlesex)
a('Westfield','UNION:Westfield Town','UNION:Mountainside Borough','UNION:Scotch Plains Township','UNION:Fanwood Borough','UNION:Garwood Borough')
u(['Westfield','Piscataway','Warren (Somerset)'],'UNION:Plainfield City')   # Snyder pp. 169, 240, 224: 1871 Piscataway exchange; 1876 North Plainfield
a('Springfield','UNION:Springfield Township','ESSEX:Millburn Township')
a('New Providence','UNION:New Providence Borough','UNION:Berkeley Heights Township')
u(['Elizabeth','Rahway','Union'],'UNION:Linden City','UNION:Roselle Borough')
a('Rahway','UNION:Winfield Township')
u(['Springfield','Union','Westfield','Rahway'],'UNION:Cranford Township')
a('Union','UNION:Kenilworth Borough')
u(['New Providence','Springfield'],'UNION:Summit City')
# --- Sussex County ---
a('Newton','SUSSEX:Andover Borough','SUSSEX:Andover Township','SUSSEX:Hampton Township','SUSSEX:Newton Town')
a('Frankford','SUSSEX:Branchville Borough')
u(['Frankford','Wantage'],'SUSSEX:Frankford Township')   # Snyder pp. 230, 233: 1834 part from Wantage
a('Byram','SUSSEX:Byram Township','SUSSEX:Stanhope Borough')
u(['Byram','Hardyston'],'SUSSEX:Hopatcong Borough')   # Snyder pp. 230-231: 1845 Hardyston land to Byram, 1922 to Hopatcong
a('Hardyston','SUSSEX:Franklin Borough','SUSSEX:Hamburg Borough')
u(['Hardyston','Vernon'],'SUSSEX:Hardyston Township')   # Snyder p. 230: 1852 part from Vernon
for x in ['Montague','Sandyston','Stillwater','Vernon','Wantage']:a(x,'SUSSEX:%s Township'%x)
u(['Walpack','Stillwater'],'SUSSEX:Walpack Township')   # Snyder p. 232: 1935 part from Stillwater
a('Wantage','SUSSEX:Sussex Borough')
u(['Byram','Frankford','Hardyston','Newton'],'SUSSEX:Sparta Township')
a('Hardyston','SUSSEX:Ogdensburg Borough')   # Snyder p. 230 (Map 32 area 20, Hardyston in 1830)   # Sparta 1845
u(['Frankford','Newton'],'SUSSEX:Lafayette Township')
u(['Newton','Green','Stillwater'],'SUSSEX:Fredon Township')
u(['Green','Newton'],'SUSSEX:Green Township')       # Newton land added 1853
# --- Essex County (1830 townships; Snyder p. 125ff as cited) ---
a('Bloomfield',*['ESSEX:'+x for x in ['Belleville Township','Bloomfield Township','Glen Ridge Borough','Nutley Township']])
a('Caldwell',*['ESSEX:'+x for x in ['Caldwell Borough','Cedar Grove Township','Fairfield Township','North Caldwell Borough','Verona Township']])
u(['Caldwell','Livingston'],'ESSEX:Essex Fells Borough')
a('Caldwell','ESSEX:West Caldwell Township')   # Snyder p. 133 (Map 22 areas 92, 93, 95, all Caldwell in 1830)   # Snyder pp. 127, 133: exchanges with Livingston/Roseland
a('Orange','ESSEX:City of Orange Township','ESSEX:East Orange City')
u(['Livingston','Caldwell'],'ESSEX:Livingston Township')   # Snyder pp. 126, 128: 1903-04 parts from Caldwell
u(['Bloomfield','Acquackanonk','Caldwell'],'ESSEX:Montclair Township')   # 1868 from Bloomfield; 1907 tract from Little Falls (Acquackanonk); Caldwell neighbourhoods
u(['Newark','Orange','Elizabeth','Union','Bloomfield'],'ESSEX:Newark City')            # Clinton (1902) and Vailsburg (1905) annexed
u(['Orange','Caldwell','Livingston'],'ESSEX:West Orange Township')        # Fairmount and later additions
u(['Orange','Newark','Elizabeth','Union','Springfield'],'ESSEX:Maplewood Township')
a('Orange','ESSEX:South Orange Village Township')   # Snyder p. 133 (Map 22 areas 62, 76, 79, 108, 109, all Orange in 1830)
u(['Orange','Newark'],'ESSEX:Irvington Township')   # Snyder p. 127 (Map 22 areas 65-68: Orange and Newark in 1830)   # Snyder pp. 129, 131: Millburn part 1863  # via Clinton Twp (1834)
u(['Livingston','Caldwell'],'ESSEX:Roseland Borough')   # Snyder p. 131: parts from Essex Fells
# --- Morris County (1830 townships; Snyder p. 191ff as cited) ---
a('Hanover',*['MORRIS:'+x for x in ['Hanover Township','East Hanover Township','Parsippany-Troy Hills Township','Morris Plains Borough']])
u(['Hanover','Pequannock'],'MORRIS:Boonton Town')
a('Hanover','MORRIS:Mountain Lakes Borough')   # Snyder: areas 49, 50 Hanover   # review 1 Dec: Boonton 1866 from Hanover+Pequannock; Mountain Lakes 1924 from Boonton Twp+Hanover
u(['Pequannock','Hanover'],'MORRIS:Boonton Township')   # Snyder pp. 193, 197: 1892 part from Hanover
a('Pequannock',*['MORRIS:'+x for x in ['Pequannock Township','Butler Borough','Kinnelon Borough','Lincoln Park Borough','Montville Township','Riverdale Borough']])
a('Chatham',*['MORRIS:'+x for x in ['Chatham Borough','Chatham Township','Madison Borough']])
u(['Chatham','Hanover'],'MORRIS:Florham Park Borough')   # review: a note says from Madison and Hanover
a('Morris',*['MORRIS:'+x for x in ['Morris Township','Morristown Town','Long Hill Township','Harding Township']])
a('Chester','MORRIS:Chester Borough')
u(['Chester','Washington'],'MORRIS:Chester Township')   # Snyder p. 192: Washington land 1840, 1853
a('Washington','MORRIS:Washington Township')
a('Randolph',*['MORRIS:'+x for x in ['Randolph Township','Mine Hill Township','Victory Gardens Borough']])
u(['Randolph','Pequannock'],'MORRIS:Dover Town')   # review: cited timeline says from Rockaway and Randolph
a('Roxbury',*['MORRIS:'+x for x in ['Roxbury Township','Mount Arlington Borough','Netcong Borough']])
u(['Roxbury','Washington'],'MORRIS:Mount Olive Township')   # Snyder pp. 195-198: area 5 from Washington
a('Mendham','MORRIS:Mendham Township','MORRIS:Mendham Borough')
a('Jefferson','MORRIS:Jefferson Township')
a('Pequannock','MORRIS:Rockaway Township')   # Snyder: today area 75, Pequannock land
u(['Hanover','Pequannock'],'MORRIS:Rockaway Borough','MORRIS:Denville Township')   # Rockaway Twp 1844
u(['Randolph','Pequannock'],'MORRIS:Wharton Borough')   # review: cited timeline says from Roxbury
# --- Warren County (formed 1824 from Sussex) ---
a('Greenwich','WARREN:Greenwich Township','WARREN:Pohatcong Township','WARREN:Alpha Borough')
a('Oxford','WARREN:Belvidere Town','WARREN:White Township','WARREN:Liberty Township')
u(['Oxford','Mansfield'],'WARREN:Oxford Township')   # Snyder p. 247: 1852, 1871
a('Knowlton','WARREN:Knowlton Township')
u(['Knowlton','Hardwick','Pahaquarry'],'WARREN:Blairstown Township')   # Snyder pp. 245, 247
a('Mansfield','WARREN:Washington Township','WARREN:Washington Borough')
u(['Mansfield','Independence'],'WARREN:Mansfield Township')   # Snyder pp. 246-247: Hackettstown exchanges
a('Independence','WARREN:Independence Township','WARREN:Allamuchy Township')
u(['Hardwick','Independence'],'WARREN:Frelinghuysen Township')   # Snyder p. 246: 1846
u(['Greenwich','Mansfield','Oxford'],'WARREN:Franklin Township')
u(['Greenwich','Oxford'],'WARREN:Harmony Township')
a('Greenwich','WARREN:Lopatcong Township','WARREN:Phillipsburg Town')
u(['Knowlton','Oxford'],'WARREN:Hope Township')
u(['Hardwick','Pahaquarry'],'WARREN:Hardwick Township')
a('Independence','WARREN:Hackettstown Town')   # Snyder: areas 10, 24
# --- Somerset County ---
a('Bedminster','SOMERSET:Bedminster Township','SOMERSET:Peapack-Gladstone Borough')
a('Bernards','SOMERSET:Bernards Township','SOMERSET:Bernardsville Borough','SOMERSET:Far Hills Borough')
a('Bridgewater',*['SOMERSET:'+x for x in ['Bridgewater Township','Branchburg Township','Bound Brook Borough','Raritan Borough','Somerville Borough']])
a('Franklin (Somerset)','SOMERSET:South Bound Brook Borough')
u(['Franklin (Somerset)','North Brunswick','South Brunswick'],'SOMERSET:Franklin Township')   # Snyder pp. 221, 223, 174
a('Hillsborough','SOMERSET:Hillsborough Township','SOMERSET:Manville Borough','SOMERSET:Millstone Borough')
a('Montgomery','SOMERSET:Montgomery Township','SOMERSET:Rocky Hill Borough')
a('Warren (Somerset)',*['SOMERSET:'+x for x in ['Warren Township','Green Brook Township','Watchung Borough','North Plainfield Borough']])
# --- Hunterdon County (1830 townships; Snyder p. 155ff as cited) ---
H=lambda *m:['HUNTERDON:'+x for x in m]
a('Alexandria',*H('Alexandria Township','Holland Township','Milford Borough'))
a('Amwell',*H('Delaware Township','East Amwell Township','West Amwell Township','Flemington Borough','Lambertville City','Raritan Township','Stockton Borough'))
a('Bethlehem',*H('Union Township'))
u(['Bethlehem','Alexandria'],*H('Bethlehem Township','Bloomsbury Borough'))   # Snyder pp. 153-154: 1859
a('Kingwood',*H('Kingwood Township','Franklin Township'))   # Franklin 1845 from Kingwood (Wikipedia; not checked in Snyder)
a('Lebanon',*H('Lebanon Township'))
a('Readington',*H('Readington Township'))
u(['Tewksbury','Readington'],*H('Tewksbury Township'))   # took Readington land 1832, 1861
u(['Lebanon','Tewksbury'],*H('Clinton Township','Califon Borough'))
a('Lebanon',*H('High Bridge Borough','Lebanon Borough'))   # Clinton Twp gained Tewksbury land 1871, 1891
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
a('East Windsor',*M('Robbinsville Township'))   # Snyder pp. 161, 165
u(['Trenton','Lawrence'],*M('Ewing Township'))
u(['Trenton','Nottingham','Lawrence'],*M('Trenton City'))
u(['Montgomery','West Windsor'],*M('Princeton'))
# --- Middlesex County ---
X=lambda *m:['MIDDLESEX:'+x for x in m]
a('Woodbridge',*X('Woodbridge Township','Carteret Borough'))
u(['Woodbridge','Piscataway'],*X('Metuchen Borough'))
a('Piscataway',*X('Piscataway Township','Middlesex Borough','South Plainfield Borough','Highland Park Borough'))
u(['Piscataway','Westfield'],*X('Dunellen Borough'))   # Snyder pp. 170, 172, 240: 1871
a('Perth Amboy',*X('Perth Amboy City'))
a('South Brunswick',*X('Plainsboro Township'))
a('North Brunswick',*X('North Brunswick Township','Milltown Borough','South River Borough'))
u(['South Brunswick','North Brunswick','Franklin (Somerset)'],*X('South Brunswick Township'))   # Snyder pp. 172, 174: 1856, 1858
u(['South Amboy','East Windsor'],*X('Monroe Township'))   # Snyder pp. 161, 171: East Windsor remainder 1838
a('South Amboy',*X('Helmetta Borough','Spotswood Borough','Jamesburg Borough','Old Bridge Township','Sayreville Borough','South Amboy City'))
u(['Piscataway','Woodbridge'],*X('Edison Township'))
u(['New Brunswick','North Brunswick','Franklin (Somerset)'],*X('New Brunswick City'))
u(['North Brunswick','South Amboy'],*X('East Brunswick Township'))
u(['South Brunswick','South Amboy'],*X('Cranbury Township'))
# --- Monmouth County (Ocean County, formed 1850 from it, is not drawn) ---
O=lambda *m:['MONMOUTH:'+x for x in m]
a('Middletown',*O('Middletown Township','Atlantic Highlands Borough','Highlands Borough','Hazlet Township','Holmdel Township','Keyport Borough','Union Beach Borough','Keansburg Borough','Aberdeen Township'))
u(['Middletown','South Amboy'],*O('Matawan Borough'))   # Snyder pp. 169, 182: 1939
a('Freehold',*O('Freehold Township','Freehold Borough','Marlboro Township','Manalapan Township','Englishtown Borough'))
a('Upper Freehold',*O('Upper Freehold Township','Allentown Borough'))
u(['Howell','Shrewsbury'],*O('Belmar Borough','Avon-by-the-Sea Borough'))   # Snyder p. 178: 1931 Neptune part; Avon 1921 unclear
a('Howell',*O('Howell Township','Farmingdale Borough','Wall Township','Lake Como Borough','Spring Lake Borough','Spring Lake Heights Borough','Sea Girt Borough','Manasquan Borough','Brielle Borough'))
a('Shrewsbury',*O('Shrewsbury Township','Shrewsbury Borough','Tinton Falls Borough','Red Bank Borough','Little Silver Borough','Fair Haven Borough','Rumson Borough','Ocean Township','Long Branch City','Asbury Park City','Sea Bright Borough','Allenhurst Borough','Deal Borough','Monmouth Beach Borough','Interlaken Borough','Loch Arbour Village','Eatontown Borough','West Long Branch Borough','Oceanport Borough','Neptune Township','Neptune City Borough','Bradley Beach Borough'))
u(['Freehold','Middletown','Shrewsbury'],*O('Colts Neck Township'))
u(['Freehold','Upper Freehold','East Windsor'],*O('Millstone Township'))   # Snyder p. 182: 1847 Monroe land
u(['Freehold','Upper Freehold'],*O('Roosevelt Borough'))

# ---- New York (14 counties). Shapes: Census 2020 county subdivisions (cb_2020_36_cousub_500k). Keys 'NY:<County>:<name>'.
# Sources: French, Gazetteer of the State of New York (1860), via genealogy.bio page transcriptions, and Wikipedia
# (secondary) for changes after 1860; see docs/townships-1830.md. 1830 town keys carry ' (NY)'.
NYT={}
def na(twp,county,*m):
    for x in m:T['NY:%s:%s'%(county,x)]=twp+' (NY)';PAR[twp+' (NY)']={twp+' (NY)'};NYT[twp+' (NY)']=1
def nu(parents,county,*m):
    for x in m:k='U:NY:%s:%s'%(county,x);T['NY:%s:%s'%(county,x)]=k;PAR[k]={p if p.startswith('?') else p+' (NY)' for p in parents}
# Orange (French pp. 504-511; Wikipedia for Highlands, Tuxedo, Woodbury, Palm Tree, Newburgh city)
for x in ['Blooming Grove','Cornwall','Crawford','Deerpark','Goshen','Hamptonburgh','Minisink','Monroe','Montgomery','Mount Hope','New Windsor','Newburgh','Wallkill','Warwick']:na(x,'Orange',x+' town')
na('Newburgh','Orange','Newburgh city');na('Minisink','Orange','Greenville town','Wawayanda town');na('Cornwall','Orange','Highlands town')
na('Monroe','Orange','Tuxedo town','Woodbury town','Palm Tree town');na('Deerpark','Orange','Port Jervis city')   # French p. 506: Port Jervis village in Deerpark
nu(['Goshen','Warwick','Blooming Grove','Monroe'],'Orange','Chester town')   # French p. 505
nu(['Wallkill','?Middletown'],'Orange','Middletown city')   # city 1888; land beyond the 1860 village (Wallkill) not given
# Rockland (Wikipedia: Stony Point 1865 from Haverstraw)
for x in ['Clarkstown','Haverstraw','Orangetown','Ramapo']:na(x,'Rockland',x+' town')
na('Haverstraw','Rockland','Stony Point town')
# Putnam (French pp. 540-543: Putnam Valley 1839 from Philipstown)
for x in ['Carmel','Kent','Patterson','Philipstown','Southeast']:na(x,'Putnam',x+' town')
na('Philipstown','Putnam','Putnam Valley town')
# Dutchess (French pp. 269-277; Wikipedia: Wappinger 1875 and Beacon 1913 from Fishkill)
for x in ['Amenia','Beekman','Clinton','Dover','Fishkill','Hyde Park','LaGrange','Milan','North East','Pawling','Pine Plains','Pleasant Valley','Poughkeepsie','Red Hook','Rhinebeck','Stanford','Union Vale','Washington']:na(x,'Dutchess',x+' town')
na('Fishkill','Dutchess','East Fishkill town','Wappinger town','Beacon city');na('Poughkeepsie','Dutchess','Poughkeepsie city')
# Ulster (French pp. 662-668; Wikipedia: Ulster town 1879 from Kingston)
for x in ['Hurley','Kingston','Marbletown','Marlborough','Plattekill','Rochester','Shandaken','Shawangunk','Wawarsing']:na(x,'Ulster',x+' town')
na('Kingston','Ulster','Kingston city','Ulster town')   # French p. 663: Kingston and Rondout villages in Kingston town
na('Shandaken','Ulster','Denning town','Hardenburgh town');na('New Paltz','Ulster','Lloyd town')
nu(['Saugerties','Kingston'],'Ulster','Saugerties town')                # 1832 part of Kingston annexed
nu(['Esopus','New Paltz'],'Ulster','Esopus town','New Paltz town')       # 1842 exchange, direction unclear
nu(['Olive','Woodstock','Hurley'],'Ulster','Olive town','Woodstock town')  # 1853 exchanges
nu(['Marbletown','New Paltz','Hurley'],'Ulster','Rosendale town')
nu(['Rochester','New Paltz','Shawangunk'],'Ulster','Gardiner town')
# Sullivan (French pp. 642-648)
for x in ['Bethel','Cochecton','Lumberland','Mamakating','Neversink','Rockland']:na(x,'Sullivan',x+' town')
na('Fallsburgh','Sullivan','Fallsburg town');na('Lumberland','Sullivan','Highland town','Tusten town')
nu(['Liberty','Thompson'],'Sullivan','Liberty town','Thompson town','Callicoon town','Fremont town')   # 1842: "Callicoon and a part of Thompson were taken off"
nu(['Thompson','Mamakating'],'Sullivan','Forestburgh town')
na('Cochecton','Sullivan','Delaware town')   # 1869 from Cochecton (Wikipedia, secondary)
# Westchester (French pp. 697-708; Wikipedia for the cities and Mount Kisco)
for x in ['Bedford','Cortlandt','Eastchester','Greenburgh','Harrison','Mamaroneck','Mount Pleasant','New Rochelle','North Castle','North Salem','Pelham','Pound Ridge','Rye','Scarsdale','Somers','White Plains','Yonkers','Yorktown']:na(x,'Westchester',x+' town')
for t,c in [('Mount Pleasant','Ossining town'),('Eastchester','Mount Vernon city'),('New Rochelle','New Rochelle city'),('Rye','Rye city'),('Cortlandt','Peekskill city'),('Yonkers','Yonkers city'),('White Plains','White Plains city')]:na(t,'Westchester',c)
nu(['South Salem','North Salem'],'Westchester','Lewisboro town')   # 1844 part of North Salem annexed; 1830 name South Salem
nu(['New Castle','Somers'],'Westchester','New Castle town')        # 1846 part of Somers annexed
nu(['Bedford','New Castle'],'Westchester','Mount Kisco town')
# New York City: one shape per borough, so no line is drawn inside them
nu(['Westchester','Yonkers','Eastchester','Pelham'],'Bronx','Bronx borough')   # 1874, 1895 annexations
na('New York','New York','Manhattan borough')
nu(['Brooklyn','Bushwick','Flatbush','Flatlands','Gravesend','New Utrecht'],'Kings','Brooklyn borough')
nu(['Newtown','Flushing','Jamaica','Hempstead'],'Queens','Queens borough')     # 1898: Rockaway part of Hempstead
nu(['Castleton','Northfield','Southfield','Westfield'],'Richmond','Staten Island borough')
# Long Island: Nassau formed 1899 from Hempstead, North Hempstead, Oyster Bay
for x in ['Hempstead','North Hempstead','Oyster Bay']:na(x,'Nassau',x+' town')
nu(['?Glen Cove'],'Nassau','Glen Cove city');nu(['?Long Beach'],'Nassau','Long Beach city')   # parents not stated in the sources read
for x in ['Brookhaven','East Hampton','Islip','Riverhead','Shelter Island','Smithtown','Southampton','Southold']:na(x,'Suffolk',x+' town')
na('Huntington','Suffolk','Babylon town')
nu(['Huntington','Oyster Bay'],'Suffolk','Huntington town')   # 1886 Lloyd's Neck from Oyster Bay
nu(['?Poospatuck'],'Suffolk','Poospatuck Reservation');nu(['?Shinnecock'],'Suffolk','Shinnecock Reservation')
NYC={'005':'Bronx','061':'New York','047':'Kings','081':'Queens','085':'Richmond','059':'Nassau','103':'Suffolk','071':'Orange','087':'Rockland','079':'Putnam','119':'Westchester','027':'Dutchess','111':'Ulster','105':'Sullivan'}

# ---- Connecticut (Fairfield, Hartford, Litchfield, Middlesex, New Haven). Shapes: Census 2020 county subdivisions
# (cb_2020_09_cousub_500k). Sources: CT State Library, "CT Towns & Counties" (https://portal.ct.gov/csl/research/ct-towns-counties)
# and the State Register and Manual, "Connecticut Towns in the Order of their Establishment"; see docs/townships-1830.md.
def ca(twp,county,*m):
    for x in m:T['CT:%s:%s town'%(county,x)]=twp+' (CT)';PAR[twp+' (CT)']={twp+' (CT)'}
def cu(parents,county,*m):
    for x in m:k='U:CT:%s:%s town'%(county,x);T['CT:%s:%s town'%(county,x)]=k;PAR[k]={p if p.startswith('?') else p+' (CT)' for p in parents}
for x in ['Brookfield','Danbury','Darien','Fairfield','Greenwich','Monroe','New Canaan','New Fairfield','Newtown','Norwalk','Redding','Ridgefield','Sherman','Stamford','Stratford','Trumbull','Weston','Wilton']:ca(x,'Fairfield',x)
ca('Huntington','Fairfield','Shelton');ca('Danbury','Fairfield','Bethel');ca('Weston','Fairfield','Easton')
cu(['Fairfield','Norwalk','Weston'],'Fairfield','Westport')
cu(['Bridgeport','?Bridgeport'],'Fairfield','Bridgeport')   # later annexations (e.g. Black Rock from Fairfield, 1870) not fully sourced
for x in ['Avon','Berlin','Bristol','Burlington','Canton','East Hartford','East Windsor','Enfield','Farmington','Glastonbury','Granby','Hartford','Hartland','Manchester','Marlborough','Simsbury','Southington','Suffield','Wethersfield','Windsor']:ca(x,'Hartford',x)
ca('Wethersfield','Hartford','Newington','Rocky Hill');ca('Farmington','Hartford','Plainville');ca('East Windsor','Hartford','South Windsor')
ca('Hartford','Hartford','West Hartford');ca('Windsor','Hartford','Windsor Locks')
cu(['Windsor','Farmington','Simsbury'],'Hartford','Bloomfield')   # CSL parent column names all three; its history says Windsor
cu(['Granby','Windsor'],'Hartford','East Granby')                 # 1858 from Granby and Windsor Locks
cu(['Berlin','Farmington'],'Hartford','New Britain')              # CSL: Berlin; Wikipedia: Berlin and Farmington
for x in ['Barkhamsted','Bethlehem','Canaan','Colebrook','Cornwall','Goshen','Harwinton','Kent','Litchfield','New Hartford','New Milford','Norfolk','Plymouth','Roxbury','Salisbury','Sharon','Torrington','Warren','Washington','Watertown','Winchester','Woodbury']:ca(x,'Litchfield',x)
ca('New Milford','Litchfield','Bridgewater');ca('Litchfield','Litchfield','Morris');ca('Canaan','Litchfield','North Canaan');ca('Plymouth','Litchfield','Thomaston')
for x in ['Durham','East Haddam','Haddam','Killingworth','Middletown']:ca(x,'Middlesex',x)
ca('Saybrook','Middlesex','Deep River','Chester','Westbrook','Essex','Old Saybrook');ca('Killingworth','Middlesex','Clinton')
ca('Middletown','Middlesex','Cromwell','Middlefield');ca('Chatham','Middlesex','East Hampton','Portland')
for x in ['Branford','Cheshire','Derby','East Haven','Guilford','Hamden','Madison','Meriden','Middlebury','Milford','New Haven','North Haven','Orange','Oxford','Prospect','Southbury','Wallingford','Waterbury','Wolcott','Woodbridge']:ca(x,'New Haven',x)
ca('Branford','New Haven','North Branford');ca('Woodbridge','New Haven','Bethany');ca('Derby','New Haven','Seymour','Ansonia');ca('Orange','New Haven','West Haven')
cu(['Waterbury','Woodbridge','Oxford'],'New Haven','Naugatuck')            # 1844 from Waterbury, Bethany, Oxford
cu(['Woodbridge','Oxford','Derby','Waterbury'],'New Haven','Beacon Falls')  # 1871 from Bethany, Seymour, Oxford, Naugatuck
# fresh review 1 Dec 2026: land moved between existing towns after 1830
cu(['New Haven','East Haven'],'New Haven','New Haven')    # 1881 Fair Haven East from East Haven (History of New Haven County I)
cu(['Guilford','Branford'],'New Haven','Guilford')        # 1860, 1885 acts annexing Branford land
cu(['Derby','Oxford'],'New Haven','Seymour')              # 1854 small part of Oxford
cu(['Avon','Burlington'],'Hartford','Avon')               # 1845 Burlington east of Farmington River (Memorial History of Hartford County)
cu(['Canton','Burlington'],'Hartford','Canton')           # 1845 block of about 80 rods square
cu(['Bristol','Southington'],'Hartford','Bristol')        # 1875 one Southington farm
CTC={'001':'Fairfield','003':'Hartford','005':'Litchfield','007':'Middlesex','009':'New Haven'}

# ---- Pennsylvania: only the townships inside the map's frame (Bucks, Northampton, Monroe, Pike, Wayne). Shapes: Census
# 2020 county subdivisions (cb_2020_42_cousub_500k). Source: Pennsylvania State Archives, "Incorporation Dates for
# Municipalities" (https://www.phmc.state.pa.us/bah/dam/rg/di/IncorporationDatesForMunicipalities/pdfs/<county>.pdf).
def pk(twp,county):return twp+(' (PA2)' if (county,twp)==('Wayne','Palmyra') else ' (PA)')
def pa_(twp,county,*m):
    for x in m:k=pk(twp,county);T['PA:%s:%s'%(county,x)]=k;PAR[k]={k}
def pu(parents,county,*m):
    for x in m:k='U:PA:%s:%s'%(county,x);T['PA:%s:%s'%(county,x)]=k;PAR[k]={p if p.startswith('?') else pk(p,county) for p in parents}
# Bucks (pp. 24-25)
for x in ['Bedminster','Buckingham','Doylestown','Durham','Haycock','Hilltown','New Britain','Nockamixon','Plumstead','Solebury','Springfield','Tinicum','Upper Makefield','Wrightstown']:pa_(x,'Bucks',x+' township')
pa_('Nockamixon','Bucks','Bridgeton township');pa_('Rockhill','Bucks','East Rockhill township');pa_('Solebury','Bucks','New Hope borough')
pa_('Durham','Bucks','Riegelsville borough');pa_('New Britain','Bucks','Chalfont borough');pa_('Doylestown','Bucks','Doylestown borough')
pu(['Bedminster','Hilltown'],'Bucks','Dublin borough');pu(['Doylestown','New Britain'],'Bucks','New Britain borough')
# Northampton (pp. 102-103)
for x in ['Forks','Lower Mount Bethel','Upper Mount Bethel','Plainfield','Washington','Williams']:pa_(x,'Northampton',x+' township')
pa_('Forks','Northampton','Palmer township','West Easton borough','Tatamy borough');pa_('Williams','Northampton','Glendon borough')
pa_('Upper Mount Bethel','Northampton','Portland borough');pa_('Plainfield','Northampton','Pen Argyl borough');pa_('Washington','Northampton','Bangor borough','Roseto borough')
pu(['Easton','?Easton'],'Northampton','Easton city')        # borough 1789; later growth not given
pu(['?Wilson'],'Northampton','Wilson borough');pu(['?Stockertown'],'Northampton','Stockertown borough');pu(['?East Bangor'],'Northampton','East Bangor borough')   # "Wilson Township", "Stockertown Township", "Mount Bethel Township": not placeable
# Monroe (p. 97; formed 1836 from Northampton and Pike: its lines with both are not drawn)
for x in ['Smithfield','Stroud','Pocono','Price']:pa_(x,'Monroe',x+' township')   # Price: the source gives "1830" only, no day
pu(['?Hamilton'],'Monroe','Hamilton township')   # its date and parent are blank in the source
pa_('Price','Monroe','Paradise township','Barrett township');pa_('Stroud','Monroe','East Stroudsburg borough')
pu(['Stroudsburg','?Stroudsburg'],'Monroe','Stroudsburg borough');pu(['?Middle Smithfield'],'Monroe','Middle Smithfield township');pu(['?Delaware Water Gap'],'Monroe','Delaware Water Gap borough')
# Pike (p. 109)
for x in ['Delaware','Lackawaxen','Lehman','Palmyra']:pa_(x,'Pike',x+' township')
pa_('Upper Smithfield','Pike','Dingman township','Milford township','Westfall township','Matamoras borough');pa_('Palmyra','Pike','Greene township')
pu(['Delaware','Lehman'],'Pike','Porter township');pu(['Lackawaxen','Upper Smithfield'],'Pike','Shohola township');pu(['Lackawaxen','Palmyra'],'Pike','Blooming Grove township')
pa_('Upper Smithfield','Pike','Milford borough')   # lies in Milford township, which was made from Upper Smithfield in 1832
# Wayne (pp. 132-133)
for x in ['Berlin','Damascus','Dyberry','Palmyra']:pa_(x,'Wayne',x+' township')
pa_('Palmyra','Wayne','Paupack township','Hawley borough');pa_('Dyberry','Wayne','Texas township')
pu(['Damascus','Berlin'],'Wayne','Oregon township');pu(['Dyberry','Palmyra','Canaan'],'Wayne','Cherry Ridge township');pu(['?Honesdale'],'Wayne','Honesdale borough')
PAC={'017':'Bucks','095':'Northampton','089':'Monroe','103':'Pike','127':'Wayne'}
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
NEW|={x for v in PAR.values() for x in v if x.endswith((' (NY)',' (CT)',' (PA)',' (PA2)'))}
# labels drawn by TWX (Morris and Essex names are already on the map as TWPL; some phase-1 names ride on record circles)
LABEL={'Green','Hardwick','Pahaquarry','Tewksbury','Trenton','Pompton','Hackensack','New Barbadoes','Harrington','Lodi','Elizabeth','Union','Rahway','Newton','Frankford','Byram',
       'Montague','Sandyston','Stillwater','Vernon','Walpack','Wantage','Bergen','Washington',
       'Greenwich','Oxford','Knowlton','Mansfield','Independence',
       'Bedminster','Bernards','Bridgewater','Franklin (Somerset)','Hillsborough','Montgomery','Warren (Somerset)',
       'Alexandria','Amwell','Bethlehem','Kingwood','Lebanon','Readington','Hopewell','Lawrence','Nottingham','East Windsor','West Windsor',
       'Woodbridge','Piscataway','Perth Amboy','South Brunswick','North Brunswick','South Amboy','Middletown','Freehold','Upper Freehold','Howell','Shrewsbury'}
SKIP_PAIRS={frozenset(x) for x in [('Rahway','Woodbridge'),   # Rahway took Woodbridge land in 1858: today's line is not the 1830 one
            ('Hardyston','Vernon'),     # Hamburg: sources disagree about 1852
            ('Bergen','Elizabeth'),('Bergen','Newark'),   # Newark Bay
            ('Chester','Washington'),   # Chester gained Washington land in 1840 and 1853
            ('New Providence','Westfield'),('Springfield','Livingston'),   # Snyder: 1841 minor part, 1965 alteration; places not given
            ]}
# Township lines that were rivers about 1830. The map already draws the river, so no second line is drawn.
RIVER_PAIRS={frozenset(x) for x in [('Hackensack','New Barbadoes'),('Hackensack','Lodi'),('Bergen','Lodi'),
  ('New Barbadoes','Saddle River'),('Lodi','Saddle River'),('Acquackanonk','Lodi'),('Acquackanonk','Saddle River'),
  ('Pequannock','Saddle River'),('Franklin','Harrington'),('Franklin','New Barbadoes'),
  ('Newark','Lodi'),('Bloomfield','Lodi'),('Caldwell','Saddle River'),   # Passaic River (Snyder Map 29); a 0.8 km piece of modern line was drawn here before 1 Dec 2026
  ('Hanover','Caldwell'),('Pequannock','Caldwell'),('Hanover','Livingston'),('Chatham','Livingston'),('Chatham','Springfield'),
  ('Chatham','New Providence'),('Morris','New Providence'),('New Providence','Warren (Somerset)'),('Morris','Warren (Somerset)')]}
HIDE=['Paterson']   # stored TWPL names not shown on the 1830 layer: Paterson Twp was formed 11 Apr 1831 (Snyder p. 210); the stored data is unchanged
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
import os
NYK=set();UCO={}
if os.environ.get('NYSHP'):
    import shapefile
    r=shapefile.Reader(os.environ['NYSHP']);fl=[x[0] for x in r.fields[1:]]
    for sr in r.iterShapeRecords():
        p=dict(zip(fl,sr.record))
        if p['COUNTYFP'] not in NYC:continue
        k='NY:%s:%s'%(NYC[p['COUNTYFP']],p['NAMELSAD'])
        if k not in T:raise SystemExit('unassigned '+k)
        t=T[k];G.setdefault(t,[]).append(shape(sr.shape.__geo_interface__).buffer(0));NYK.add(t);UCO.setdefault(t,set()).add(NYC[p['COUNTYFP']])
CTK=set()
if os.environ.get('CTSHP'):
    r=shapefile.Reader(os.environ['CTSHP']);fl=[x[0] for x in r.fields[1:]]
    for sr in r.iterShapeRecords():
        p=dict(zip(fl,sr.record))
        if p['COUNTYFP'] not in CTC:continue
        k='CT:%s:%s'%(CTC[p['COUNTYFP']],p['NAMELSAD'])
        if k not in T:raise SystemExit('unassigned '+k)
        t=T[k];G.setdefault(t,[]).append(shape(sr.shape.__geo_interface__).buffer(0));CTK.add(t)
PAK=set()
if os.environ.get('PASHP'):
    from shapely.geometry import box as _box
    FR=_box(-75.25,40.30,-73.0,41.65)
    r=shapefile.Reader(os.environ['PASHP']);fl=[x[0] for x in r.fields[1:]]
    for sr in r.iterShapeRecords():
        p=dict(zip(fl,sr.record))
        if p['COUNTYFP'] not in PAC:continue
        g=shape(sr.shape.__geo_interface__).buffer(0)
        if not g.intersects(FR):continue
        k='PA:%s:%s'%(PAC[p['COUNTYFP']],p['NAMELSAD'])
        if k not in T:raise SystemExit('unassigned '+k)
        t=T[k];G.setdefault(t,[]).append(g);PAK.add(t);UCO.setdefault(t,set()).add(PAC[p['COUNTYFP']])
U={t:unary_union(v).buffer(0) for t,v in G.items()}
# The Delaware River (the state line with Pennsylvania): the western edge of New Jersey's municipalities (NJOGIS) and,
# above Port Jervis, the western edge of the New York towns (Census). The historical map drew no Delaware, so with
# Pennsylvania's townships shown the two states would run together without it.
DEL=[]
if PAK:
    from shapely.geometry import box as _box2
    def _west(polys,bx):
        e=unary_union(polys).buffer(0).exterior if unary_union(polys).buffer(0).geom_type=='Polygon' else max(unary_union(polys).buffer(0).geoms,key=lambda g:g.area).exterior
        return e.intersection(bx)
    njw=_west([g for t,v in G.items() if t not in NYK and t not in CTK and t not in PAK for g in v],_box2(-75.3,40.2,-74.69,41.358))
    nyw=_west([g for t,v in G.items() if t in NYK for g in v],_box2(-75.3,41.355,-74.68,41.70))
    from shapely.ops import linemerge
    m=linemerge(unary_union([njw,nyw]))
    for ln in (m.geoms if hasattr(m,'geoms') else [m]):
        ln=ln.simplify(0.0004)
        if ln.length<0.01:continue
        DEL.append([[round(y,4),round(x,4)] for x,y in ln.coords])
    print('Delaware pieces',len(DEL),[len(x) for x in DEL])
riv=[LineString([(q[1],q[0]) for q in r]) for r in json.load(open(rivf))]
RIV=unary_union(riv).buffer(0.0028)          # about 300 m: an edge this close to a drawn river is the river
def blocked(A,B):
    PA,PB=PAR[A],PAR[B]
    if (A in NYK)!=(B in NYK) or (A in CTK)!=(B in CTK) or (A in PAK)!=(B in PAK):return True      # state lines: drawn by the map itself
    if A in PAK and B in PAK and 'Monroe' in UCO[A]^UCO[B] and UCO[A]!=UCO[B]:return True   # Monroe County lines date from 1836
    if A in NYK and B in NYK:                  # lines in open water: the Hudson, East and Harlem Rivers, Peconic Bay
        ca,cb=UCO[A],UCO[B];E,W={'Dutchess','Putnam','Westchester','Bronx','New York'},{'Ulster','Orange','Rockland'}
        if (ca<=E and cb<=W) or (ca<=W and cb<=E):return True
        if ca|cb in ({'Bronx','Queens'},{'New York','Kings'},{'New York','Queens'},{'New York','Bronx'},{'Kings','Queens'}):return True   # Kings-Queens line redrawn 1915, 1925
        if 'Shelter Island (NY)' in (A,B):return True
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
LAB_AT={'Monroe (NY)':(41.33,-74.17),'Lower Mount Bethel (PA)':(40.80,-75.19),'Easton (PA)':(40.69,-75.23),'Franklin (Somerset)':(40.545,-74.535),'Hillsborough':(40.475,-74.66),'Newton':(41.115,-74.765),'Vernon':(41.165,-74.53),'Stillwater':(41.04,-74.87),
        'Hardwick':(40.99,-74.92),'Pahaquarry':(41.03,-75.03)}   # Pahaquarry (Snyder Map 33 areas 1, 2) is now the west part of Hardwick Twp
from shapely.geometry import Point
labs=[]
LAB_UNIT={'Frankford':'U:SUSSEX:Frankford Township','Walpack':'U:SUSSEX:Walpack Township','Elizabeth':'U:UNION:Elizabeth City','Union':'U:UNION:Union Township',
          'Mansfield':'U:WARREN:Mansfield Township','Oxford':'U:WARREN:Oxford Township','Franklin (Somerset)':'U:SOMERSET:Franklin Township',
          'South Brunswick':'U:MIDDLESEX:South Brunswick Township','Bethlehem':'U:HUNTERDON:Bethlehem Township',
          'Green':'U:SUSSEX:Green Township','Hardwick':'U:WARREN:Hardwick Township','Pahaquarry':'U:WARREN:Hardwick Township',
          'Tewksbury':'U:HUNTERDON:Tewksbury Township','Trenton':'U:MERCER:Ewing Township'}   # last five added 1 Dec 2026 (Snyder pp. 230, 246, 247, 157, 164)   # label the 1830 name in its namesake land
NYPT={'Brooklyn':(40.693,-73.990),'Bushwick':(40.705,-73.925),'Flatbush':(40.645,-73.958),'Flatlands':(40.620,-73.925),'Gravesend':(40.595,-73.975),
      'New Utrecht':(40.615,-74.010),'Newtown':(40.735,-73.880),'Flushing':(40.760,-73.810),'Jamaica':(40.695,-73.790),'Castleton':(40.630,-74.105),
      'Northfield':(40.620,-74.165),'Southfield':(40.585,-74.090),'Westfield':(40.525,-74.200),'Westchester':(40.845,-73.855)}   # approximate places
LAB_UNIT['Huntington (NY)']='U:NY:Suffolk:Huntington town'
for t in sorted({x for v in PAR.values() for x in v if x.endswith((' (NY)',' (CT)',' (PA)',' (PA2)'))}):
    b=t.split(' (')[0];LABEL.add(t)
    if t in U or t in LAB_UNIT:continue
    if b in NYPT:
        k=[k for k in U if k.startswith('U:') and t in PAR[k]][0];LAB_UNIT[t]=k;LAB_AT[t]=NYPT[b];continue
    k=[k for k in U if k.startswith(('U:NY:','U:CT:','U:PA:')) and t in PAR[k] and k.split(':')[-1].rsplit(' ',1)[0]==b]
    if k:LAB_UNIT[t]=k[0]
    elif b=='South Salem':LAB_UNIT[t]='U:NY:Westchester:Lewisboro town'
    else:print('no label place for',t)
for t in sorted(LABEL):
    if t not in U and t not in LAB_UNIT:continue
    g=U[LAB_UNIT[t]] if t in LAB_UNIT else U[t]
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
 'const TWX='+json.dumps({'b':1,'h':HIDE,'m':MOVE,'l':[[x['p'],x['a']] for x in lines],'t':labs,'c':cl,**({'r':DEL} if DEL else {})},separators=(',',':'))+';\n')
open(out,'w').write(js)
print(len(lines),'lines',sum(len(x['p']) for x in lines),'points',len(js),'bytes');print(labs);print(cl)
