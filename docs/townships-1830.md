# Township lines about 1830

What the map's Township boundaries layer draws for Passaic, Bergen, Union and Sussex (first set, published
1 Dec 2026) and Essex, Morris, Warren, Somerset and Hudson (second set), and where each line comes from.
The second set redraws Morris and Essex the same way. The earlier sketched Morris and Essex lines (stored map data
BOUNDS, "Township line, c. 1830") are not drawn while frontend/townships.js has `"b":1`, but they are not changed
or deleted; the stored names (TWPL) are still shown, and record circles still use their stored points.

## Method

1. **Shapes.** Present-day municipal boundaries of New Jersey, NJ Office of GIS, "Municipal Boundaries of NJ":
   https://njogis-newjersey.opendata.arcgis.com/datasets/municipal-boundaries-of-nj-hosted-3857
   (copy used: npm package `@njam-data/new-jersey-municipalities` 1.3.0, `data/new-jersey-municipalities.geojson`,
   https://www.npmjs.com/package/@njam-data/new-jersey-municipalities). Simplified to about 100 m.
2. **Grouping.** Each present-day municipality is assigned to the township its land lay in about 1830, from its
   formation history (date and parent township). The formation histories come from the municipal articles on
   Wikipedia, which cite John P. Snyder, *The Story of New Jersey's Civil Boundaries, 1606-1968* (NJ Bureau of
   Geology and Topography, Bulletin 67, 1969), https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf.
   **Secondary source:** Wikipedia was read, not Snyder; Snyder's county chapters (Bergen p. 75, Essex p. 125, Hudson p. 145,
   Morris p. 191, Passaic p. 209, Somerset p. 221, Sussex p. 229, Union p. 237, Warren p. 245) could not be opened from the build workspace. Page numbers below are as cited by
   Wikipedia and have not been checked against the book.
3. **Lines.** A line is drawn only where two 1830 townships meet along a present-day municipal line that is known
   to be the 1830 line. No line is drawn:
   - inside a present-day municipality formed from more than one 1830 township ("undivided" below), because no
     source gives where the old line ran through it; nor along its edge with any of those townships (it is drawn
     against a township that was not one of its parents);
   - where the 1830 line was a river the map already draws (Hackensack, Saddle, Passaic, Pompton);
   - along state lines, the Hudson, Newark Bay;
   - where the line may have moved since 1830 (Hardyston-Vernon: the sources disagree about an 1852 change;
     Rahway-Woodbridge, 1858; Chester-Washington, Chester gained Washington land in 1840 and 1853;
     Montgomery-Princeton, changed when Mercer County was formed in 1838).
   Hunterdon, Middlesex and Mercer are drawn only as whole counties (their townships are not drawn).
4. **Labels** are placed inside each township's assigned land. Names already on the map, or carried by a township's
   record circle (the stored Morris and Essex names, Saddle River, Springfield, Acquackanonk, Pequannock, Franklin,
   Westfield, New Providence, Hardyston), are not repeated. The stored name Jefferson lay just inside today's Sparta,
   so it is shown inside Jefferson Township instead (stored point unchanged; no record circle uses it). The stored
   name Paterson (Paterson Township, 1831) is kept; its sketched line is no longer drawn. County names added:
   WARREN CO., SOMERSET CO., BERGEN (NOW HUDSON).

Positions are approximate, like the rest of the historical map (rivers there are schematic).

## Passaic County (formed 1837 from Bergen and Essex)

| Present municipality | About 1830 | Basis |
|---|---|---|
| West Milford, Ringwood, Wanaque, Bloomingdale, Pompton Lakes | Pompton Twp, Bergen Co. | Pompton formed 1797 from Saddle River and Franklin; West Milford taken 1834, Pompton Lakes 1895, Bloomingdale/Ringwood/Wanaque 1918 (Snyder p. 211 cited) https://en.wikipedia.org/wiki/Pompton_Township,_New_Jersey |
| Wayne, Totowa, Haledon, North Haledon, Prospect Park, Hawthorne | Saddle River Twp, Bergen Co. | Manchester formed 1837 from Saddle River; Wayne 1847 from Manchester; Totowa 1898 from Wayne and Manchester; North Haledon 1901 (Snyder pp. 210-211 cited) https://en.wikipedia.org/wiki/Manchester_Township,_Passaic_County,_New_Jersey , https://en.wikipedia.org/wiki/Wayne,_New_Jersey , https://en.wikipedia.org/wiki/Totowa,_New_Jersey , https://en.wikipedia.org/wiki/North_Haledon,_New_Jersey |
| Clifton, Passaic, Little Falls, Woodland Park | Acquackanonk Twp, Essex Co. (already on the map) | https://en.wikipedia.org/wiki/Acquackanonk_Township,_New_Jersey (Snyder p. 209 cited); Woodland Park (West Paterson) 1914 from Little Falls https://en.wikipedia.org/wiki/Woodland_Park,_New_Jersey |
| Paterson | undivided: Acquackanonk (Paterson Twp 1831) and, for most of the First Ward, Saddle River (via Manchester) | https://en.wikipedia.org/wiki/Paterson,_New_Jersey , Manchester article above |

County history: https://www.usgenwebsites.org/NJPassaic/boundaries.html (secondary).

## Bergen County

1830 townships: Hackensack (east of the Hackensack River), New Barbadoes (between the Hackensack and the Saddle and
Passaic), Harrington (north, 1775 from the northern parts of New Barbadoes and Hackensack), Franklin (1771/72; its
east line was the Saddle River), Saddle River (between the Saddle and the Passaic), Lodi (1826 from New Barbadoes),
Pompton (above) and Bergen (now Hudson County).

Pompton's origin is given two ways: 1797 from Saddle River and Franklin (Pompton article) or 1796 from Franklin alone
(Franklin article). The Franklin-Saddle River line along Wyckoff and Franklin Lakes (against Wayne, North Haledon and
Hawthorne) is inferred to be the 1837 county line: Manchester came from Saddle River alone, but no source says so.

| Present municipality | About 1830 | Basis |
|---|---|---|
| Bergenfield, Bogota, Cliffside Park, Cresskill, Edgewater, Englewood, Englewood Cliffs, Fairview, Fort Lee, Leonia, New Milford, Palisades Park, Ridgefield, Ridgefield Park, Teaneck, Tenafly | Hackensack | Palisades, Englewood and Ridgefield Twps formed 1871 from Hackensack; the rest from those (Snyder p. 79 cited) https://en.wikipedia.org/wiki/Hackensack_Township,_New_Jersey (chains through each municipality's article; several inferred) |
| Hackensack, Maywood, Paramus, River Edge, Rochelle Park | New Barbadoes | Midland Twp 1871 from New Barbadoes (Snyder pp. 79-82, 81, 86 cited) https://en.wikipedia.org/wiki/New_Barbadoes_Township,_New_Jersey , https://en.wikipedia.org/wiki/Rochelle_Park,_New_Jersey |
| Closter, Harrington Park, Northvale, Norwood, Old Tappan, Rockleigh, Washington Twp, Westwood, Hillsdale, Emerson, Park Ridge, Woodcliff Lake, Montvale, River Vale | Harrington | Washington Twp 1840 from Harrington (Snyder pp. 79, 88 cited) https://en.wikipedia.org/wiki/Harrington_Township,_New_Jersey , https://en.wikipedia.org/wiki/Washington_Township,_Bergen_County,_New_Jersey |
| Franklin Lakes, Mahwah, Midland Park, Oakland, Ramsey, Wyckoff, Ridgewood | Franklin | Hohokus 1849 from Franklin (Snyder pp. 78, 81 cited) https://en.wikipedia.org/wiki/Franklin_Township,_Bergen_County,_New_Jersey , https://en.wikipedia.org/wiki/Hohokus_Township,_New_Jersey |
| Elmwood Park, Fair Lawn, Garfield, Saddle Brook, Wallington | Saddle River | Saddle Brook article (Saddle River Twp, renamed 1955; Snyder p. 86 cited) https://en.wikipedia.org/wiki/Saddle_Brook,_New_Jersey |
| East Rutherford, Hasbrouck Heights, Little Ferry, Moonachie, South Hackensack, Teterboro, Carlstadt, Wood-Ridge, Rutherford, Lyndhurst, North Arlington; Kearny, Harrison, East Newark (Hudson) | Lodi | Lodi Twp 1826; Union Twp 1852; Harrison Twp (Hudson) 1840 from Lodi (Snyder pp. 80, 87 cited) https://en.wikipedia.org/wiki/Lodi_Township,_New_Jersey , https://en.wikipedia.org/wiki/Lyndhurst,_New_Jersey |
| Other Hudson County municipalities | Bergen Twp | https://en.wikipedia.org/wiki/Bergen_Township,_New_Jersey_(1661%E2%80%931862) |
| Oradell | undivided: Harrington and New Barbadoes (sources disagree) | Harrington and Rochelle Park articles above |
| Allendale, Upper Saddle River, Ho-Ho-Kus, Saddle River, Waldwick | undivided: Franklin and Harrington (through Orvil Twp, 1886, whose parents the sources give differently) | Hohokus and Washington articles above |
| Lodi borough | undivided: Lodi or Saddle River (sources disagree) | Lodi and Saddle Brook articles above |
| Dumont, Demarest | undivided: Harrington and Hackensack (via Palisades Twp) | https://en.wikipedia.org/wiki/Palisades_Township,_New_Jersey |
| Haworth | undivided: from Dumont and Harrington (inferred) | https://en.wikipedia.org/wiki/Haworth,_New_Jersey |
| Alpine | undivided: Harrington, plus land from Cresskill (Hackensack) in 1904 (inferred) | https://en.wikipedia.org/wiki/Alpine,_New_Jersey |
| Glen Rock | undivided: Ridgewood (Franklin) and Saddle River, 1894 | https://en.wikipedia.org/wiki/Glen_Rock,_New_Jersey |

## Union County (formed 1857 from Essex)

| Present municipality | About 1830 | Basis |
|---|---|---|
| Elizabeth | Elizabeth Twp | https://en.wikipedia.org/wiki/Elizabeth_Township,_New_Jersey (Snyder p. 238 cited) |
| Union, Hillside, Roselle Park | Union Twp (1808 from Elizabeth) | https://en.wikipedia.org/wiki/Union_Township,_Union_County (Snyder p. 241 cited) |
| Clark | Rahway Twp (1804 from Elizabeth and Westfield) | https://en.wikipedia.org/wiki/Rahway_Township,_New_Jersey , https://en.wikipedia.org/wiki/Clark,_New_Jersey (Snyder p. 237 cited) |
| Westfield, Mountainside, Plainfield, Scotch Plains, Fanwood | Westfield Twp (1794 from Elizabeth) | https://en.wikipedia.org/wiki/Westfield,_New_Jersey , https://en.wikipedia.org/wiki/Scotch_Plains,_New_Jersey , https://en.wikipedia.org/wiki/Fanwood,_New_Jersey |
| Springfield; Millburn (Essex) | Springfield Twp (1794 from Elizabeth and Newark) | https://en.wikipedia.org/wiki/Springfield_Township,_Union_County,_New_Jersey , https://en.wikipedia.org/wiki/Millburn,_New_Jersey |
| New Providence, Berkeley Heights | New Providence Twp (1809 from Springfield) | https://en.wikipedia.org/wiki/New_Providence,_New_Jersey |
| Rahway city | undivided: Rahway Twp and Woodbridge Twp (Middlesex), 1858 | Rahway Township article above |
| Linden, Roselle, Winfield | undivided: Elizabeth, Rahway, Union | https://en.wikipedia.org/wiki/Linden,_New_Jersey , https://en.wikipedia.org/wiki/Roselle,_New_Jersey , https://en.wikipedia.org/wiki/Winfield_Township,_New_Jersey |
| Cranford, Garwood, Kenilworth | undivided: Springfield, Union, Westfield (and Rahway, Elizabeth through Clark and Linden); Kenilworth 1907 from Cranford and Union | https://en.wikipedia.org/wiki/Cranford,_New_Jersey , https://en.wikipedia.org/wiki/Garwood,_New_Jersey , https://en.wikipedia.org/wiki/Kenilworth,_New_Jersey |
| Summit | undivided: New Providence and Springfield | https://en.wikipedia.org/wiki/Summit,_New_Jersey |

County history: https://ucnj.org/county-clerk/history-of-union-county/ (gives Springfield as 1793; Wikipedia 1794).

## Sussex County (Warren split off 1824)

| Present municipality | About 1830 | Basis |
|---|---|---|
| Andover borough, Andover Twp, Hampton, Newton | Newton Twp | Andover and Hampton 1864 from Newton (Snyder pp. 230-231 cited) https://en.wikipedia.org/wiki/Newton_Township,_Sussex_County,_New_Jersey |
| Frankford, Branchville | Frankford (1797 from Newton) | https://en.wikipedia.org/wiki/Frankford_Township,_New_Jersey , https://en.wikipedia.org/wiki/Branchville,_New_Jersey |
| Byram, Hopatcong, Stanhope | Byram (1798) | https://en.wikipedia.org/wiki/Byram_Township,_New_Jersey (Snyder p. 229 cited), https://en.wikipedia.org/wiki/Hopatcong,_New_Jersey , https://en.wikipedia.org/wiki/Stanhope,_New_Jersey |
| Hardyston, Franklin | Hardyston (1762) | https://en.wikipedia.org/wiki/Hardyston_Township,_New_Jersey , https://en.wikipedia.org/wiki/Franklin,_New_Jersey |
| Montague, Sandyston, Stillwater, Vernon, Walpack, Wantage; Sussex borough (from Wantage) | the same township | https://en.wikipedia.org/wiki/List_of_municipalities_in_Sussex_County,_New_Jersey (Snyder pp. 229-235 cited), https://en.wikipedia.org/wiki/Sussex,_New_Jersey |
| Sparta, Ogdensburg | undivided: Byram, Frankford, Hardyston, Newton (Sparta 1845) | https://en.wikipedia.org/wiki/Sparta_Township,_New_Jersey , https://en.wikipedia.org/wiki/Ogdensburg,_New_Jersey |
| Lafayette | undivided: Frankford and Newton (1845) | https://en.wikipedia.org/wiki/Lafayette_Township,_New_Jersey |
| Fredon | undivided: Newton, Green, Stillwater (1904) | https://en.wikipedia.org/wiki/Fredon_Township,_New_Jersey |
| Green | undivided: Green, plus land added from Newton in 1853 | https://en.wikipedia.org/wiki/Green_Township,_Sussex_County,_New_Jersey |
| Hamburg | undivided: in Vernon 1793-1852, then Hardyston (Hamburg article; the Vernon article says Vernon's borders have not changed since 1793) | https://en.wikipedia.org/wiki/Hamburg,_New_Jersey , https://en.wikipedia.org/wiki/Vernon_Township,_New_Jersey |

## Essex County (1830 townships)

| Today | 1830 township | Source |
|---|---|---|
| Belleville, Bloomfield, Glen Ridge, Nutley | Bloomfield (1812 from Newark) | https://en.wikipedia.org/wiki/Bloomfield,_New_Jersey , https://en.wikipedia.org/wiki/Belleville,_New_Jersey , https://en.wikipedia.org/wiki/Glen_Ridge,_New_Jersey , https://en.wikipedia.org/wiki/Nutley,_New_Jersey |
| Caldwell, Cedar Grove, Essex Fells, Fairfield, North Caldwell, Verona, West Caldwell | Caldwell (1798) | https://en.wikipedia.org/wiki/Caldwell,_New_Jersey , https://en.wikipedia.org/wiki/Cedar_Grove,_New_Jersey , https://en.wikipedia.org/wiki/Essex_Fells,_New_Jersey , https://en.wikipedia.org/wiki/Fairfield_Township,_Essex_County,_New_Jersey , https://en.wikipedia.org/wiki/North_Caldwell,_New_Jersey , https://en.wikipedia.org/wiki/Verona,_New_Jersey , https://en.wikipedia.org/wiki/West_Caldwell,_New_Jersey |
| City of Orange, East Orange | Orange (1806 from Newark) | https://en.wikipedia.org/wiki/Orange_Township,_New_Jersey , https://en.wikipedia.org/wiki/East_Orange,_New_Jersey |
| Livingston, Roseland | Livingston (1813) | https://en.wikipedia.org/wiki/Livingston,_New_Jersey , https://en.wikipedia.org/wiki/Roseland,_New_Jersey |
| Millburn | Springfield (see Union) | |
| Montclair | undivided: Bloomfield; Acquackanonk and Caldwell kept as possible parents (an earlier reading found a 1907 Little Falls tract; the review found the article says Bloomfield only), so no line is drawn on its edges with them | https://en.wikipedia.org/wiki/Montclair,_New_Jersey |
| Newark | undivided: Newark, plus Clinton (1902) and Vailsburg (1905) annexations from Orange, Elizabeth, Union land | https://en.wikipedia.org/wiki/Newark,_New_Jersey , https://en.wikipedia.org/wiki/Clinton_Township,_Essex_County,_New_Jersey |
| West Orange | undivided: Orange, Caldwell, Livingston | https://en.wikipedia.org/wiki/West_Orange,_New_Jersey |
| South Orange, Maplewood, Irvington | undivided: Orange, Newark, and through Clinton Twp (1834) Elizabeth and Union land | https://en.wikipedia.org/wiki/South_Orange,_New_Jersey , https://en.wikipedia.org/wiki/Maplewood,_New_Jersey , https://en.wikipedia.org/wiki/Irvington,_New_Jersey , https://en.wikipedia.org/wiki/Clinton_Township,_Essex_County,_New_Jersey |

## Morris County (1830 townships)

| Today | 1830 township | Source |
|---|---|---|
| Hanover, East Hanover, Parsippany-Troy Hills, Morris Plains | Hanover | https://en.wikipedia.org/wiki/Hanover_Township,_New_Jersey , https://en.wikipedia.org/wiki/Parsippany-Troy_Hills_Township,_New_Jersey |
| Pequannock, Boonton Twp, Butler, Kinnelon, Lincoln Park, Montville, Riverdale | Pequannock | https://en.wikipedia.org/wiki/Pequannock_Township,_New_Jersey |
| Chatham borough and township, Madison | Chatham | https://en.wikipedia.org/wiki/Chatham_Township,_New_Jersey |
| Morris Twp, Morristown, Long Hill, Harding | Morris | https://en.wikipedia.org/wiki/Morris_Township,_New_Jersey , https://en.wikipedia.org/wiki/Harding_Township,_New_Jersey , https://en.wikipedia.org/wiki/Long_Hill_Township,_New_Jersey |
| Chester Twp, Chester borough | Chester | https://en.wikipedia.org/wiki/Chester_Township,_New_Jersey |
| Washington Twp | Washington | https://en.wikipedia.org/wiki/Washington_Township,_Morris_County,_New_Jersey |
| Randolph, Mine Hill, Victory Gardens | Randolph | https://en.wikipedia.org/wiki/Randolph_Township,_New_Jersey |
| Roxbury, Mount Olive, Mount Arlington, Netcong | Roxbury | https://en.wikipedia.org/wiki/Roxbury_Township,_New_Jersey |
| Mendham Twp, Mendham borough | Mendham | https://en.wikipedia.org/wiki/Mendham_Township,_New_Jersey |
| Jefferson | Jefferson | https://en.wikipedia.org/wiki/Jefferson_Township,_New_Jersey |
| Rockaway Twp, Rockaway borough, Denville | undivided: Hanover, Pequannock (Rockaway Twp 1844) | https://en.wikipedia.org/wiki/Rockaway_Township,_New_Jersey , https://en.wikipedia.org/wiki/Denville_Township,_New_Jersey |
| Wharton | undivided: Randolph, Hanover, Pequannock, Roxbury (article body: Randolph and Rockaway; cited timeline: Roxbury) | https://en.wikipedia.org/wiki/Wharton,_New_Jersey |
| Boonton town, Mountain Lakes | undivided: Hanover, Pequannock | https://en.wikipedia.org/wiki/Boonton,_New_Jersey , https://en.wikipedia.org/wiki/Mountain_Lakes,_New_Jersey |
| Dover | undivided: Randolph, Hanover, Pequannock (cited timeline: from Rockaway and Randolph) | https://en.wikipedia.org/wiki/Dover,_New_Jersey |
| Florham Park | undivided: Chatham, Hanover (article body: Chatham; a note: Madison and Hanover) | https://en.wikipedia.org/wiki/Florham_Park,_New_Jersey |
| (all) | | https://en.wikipedia.org/wiki/List_of_municipalities_in_Morris_County,_New_Jersey |

## Warren County (formed 1824 from Sussex)

| Today | 1830 township | Source |
|---|---|---|
| Greenwich, Pohatcong, Alpha | Greenwich | https://en.wikipedia.org/wiki/Greenwich_Township,_Warren_County,_New_Jersey , https://en.wikipedia.org/wiki/Pohatcong_Township,_New_Jersey , https://en.wikipedia.org/wiki/Alpha,_New_Jersey |
| Oxford, Belvidere, White | Oxford | https://en.wikipedia.org/wiki/Oxford_Township,_New_Jersey , https://en.wikipedia.org/wiki/Belvidere,_New_Jersey , https://en.wikipedia.org/wiki/White_Township,_New_Jersey |
| Knowlton, Blairstown | Knowlton | https://en.wikipedia.org/wiki/Knowlton_Township,_New_Jersey , https://en.wikipedia.org/wiki/Blairstown_Township,_New_Jersey |
| Mansfield, Washington Twp, Washington borough | Mansfield | https://en.wikipedia.org/wiki/Mansfield_Township,_Warren_County,_New_Jersey , https://en.wikipedia.org/wiki/Washington_Township,_Warren_County,_New_Jersey , https://en.wikipedia.org/wiki/Washington,_New_Jersey |
| Independence, Allamuchy | Independence | https://en.wikipedia.org/wiki/Independence_Township,_New_Jersey , https://en.wikipedia.org/wiki/Allamuchy_Township,_New_Jersey |
| Frelinghuysen | Hardwick | https://en.wikipedia.org/wiki/Frelinghuysen_Township,_New_Jersey |
| Hardwick (today) | undivided: Hardwick, Pahaquarry (joined 1997) | https://en.wikipedia.org/wiki/Hardwick_Township,_New_Jersey , https://en.wikipedia.org/wiki/Pahaquarry_Township,_New_Jersey |
| Franklin | undivided: Greenwich, Mansfield, Oxford | https://en.wikipedia.org/wiki/Franklin_Township,_Warren_County,_New_Jersey |
| Harmony, Lopatcong, Phillipsburg | undivided: Greenwich, Oxford | https://en.wikipedia.org/wiki/Harmony_Township,_New_Jersey , https://en.wikipedia.org/wiki/Lopatcong_Township,_New_Jersey , https://en.wikipedia.org/wiki/Phillipsburg,_New_Jersey |
| Hope, Liberty | undivided: Knowlton, Oxford | https://en.wikipedia.org/wiki/Hope_Township,_New_Jersey , https://en.wikipedia.org/wiki/Liberty_Township,_New_Jersey |
| Hackettstown | undivided: Independence, Mansfield | https://en.wikipedia.org/wiki/Hackettstown,_New_Jersey |
| (all) | | https://en.wikipedia.org/wiki/List_of_municipalities_in_Warren_County,_New_Jersey , https://en.wikipedia.org/wiki/Warren_County,_New_Jersey |

## Somerset County (1830 townships)

| Today | 1830 township | Source |
|---|---|---|
| Bedminster, Peapack-Gladstone | Bedminster | https://en.wikipedia.org/wiki/Bedminster_Township,_New_Jersey |
| Bernards, Bernardsville, Far Hills | Bernards | https://en.wikipedia.org/wiki/Bernards_Township,_New_Jersey |
| Bridgewater, Branchburg, Bound Brook, Raritan, Somerville | Bridgewater | https://en.wikipedia.org/wiki/Bridgewater_Township,_New_Jersey |
| Franklin, South Bound Brook | Franklin | https://en.wikipedia.org/wiki/Franklin_Township,_Somerset_County,_New_Jersey |
| Hillsborough, Manville, Millstone | Hillsborough | https://en.wikipedia.org/wiki/Hillsborough_Township,_New_Jersey , https://en.wikipedia.org/wiki/Millstone,_New_Jersey |
| Montgomery, Rocky Hill | Montgomery | https://en.wikipedia.org/wiki/Montgomery_Township,_New_Jersey , https://en.wikipedia.org/wiki/Rocky_Hill,_New_Jersey |
| Warren, Green Brook, Watchung, North Plainfield | Warren (1806) | https://en.wikipedia.org/wiki/Warren_Township,_New_Jersey , https://en.wikipedia.org/wiki/Green_Brook_Township,_New_Jersey , https://en.wikipedia.org/wiki/Watchung,_New_Jersey , https://en.wikipedia.org/wiki/North_Plainfield,_New_Jersey |
| (all) | | https://en.wikipedia.org/wiki/List_of_municipalities_in_Somerset_County,_New_Jersey , https://en.wikipedia.org/wiki/Somerset_County,_New_Jersey |

## Hudson County (formed 1840 from Bergen)

All of today's Hudson County was Bergen Township, Bergen County, about 1830, except Kearny, Harrison and East Newark
(Lodi Township, see Bergen). The City of Jersey (1820) lay within Bergen Township, but its bounds are not given,
so it is not drawn. https://en.wikipedia.org/wiki/Bergen_Township,_New_Jersey_(1661%E2%80%931862) , https://en.wikipedia.org/wiki/Hudson_County,_New_Jersey ,
https://en.wikipedia.org/wiki/Jersey_City,_New_Jersey

## Hunterdon County (1830 townships: Alexandria, Amwell, Bethlehem, Hopewell, Kingwood, Lawrence, Lebanon, Readington, Tewksbury, Trenton)

| Today | 1830 township | Source |
|---|---|---|
| Alexandria, Holland, Milford | Alexandria | https://en.wikipedia.org/wiki/Alexandria_Township,_New_Jersey , https://en.wikipedia.org/wiki/Holland_Township,_New_Jersey , https://en.wikipedia.org/wiki/Milford,_New_Jersey |
| Delaware, East Amwell, West Amwell, Flemington, Lambertville, Raritan, Stockton | Amwell | https://en.wikipedia.org/wiki/Delaware_Township,_Hunterdon_County,_New_Jersey , https://en.wikipedia.org/wiki/East_Amwell_Township,_New_Jersey , https://en.wikipedia.org/wiki/West_Amwell_Township,_New_Jersey , https://en.wikipedia.org/wiki/Raritan_Township,_New_Jersey , https://en.wikipedia.org/wiki/Lambertville,_New_Jersey |
| Bethlehem, Bloomsbury, Union | Bethlehem | https://en.wikipedia.org/wiki/Bethlehem_Township,_New_Jersey , https://en.wikipedia.org/wiki/Union_Township,_Hunterdon_County,_New_Jersey |
| Kingwood, Franklin | Kingwood (Franklin 1845) | https://en.wikipedia.org/wiki/Kingwood_Township,_New_Jersey , https://en.wikipedia.org/wiki/Franklin_Township,_Hunterdon_County,_New_Jersey |
| Lebanon Twp | Lebanon | https://en.wikipedia.org/wiki/Lebanon_Township,_New_Jersey |
| Readington | Readington | https://en.wikipedia.org/wiki/Readington_Township,_New_Jersey |
| Tewksbury | undivided: Tewksbury, Readington (1832, 1861) | https://en.wikipedia.org/wiki/Tewksbury_Township,_New_Jersey |
| Clinton Twp, Califon, High Bridge, Lebanon borough | undivided: Lebanon, Tewksbury | https://en.wikipedia.org/wiki/Clinton_Township,_New_Jersey , https://en.wikipedia.org/wiki/Califon,_New_Jersey , https://en.wikipedia.org/wiki/High_Bridge,_New_Jersey , https://en.wikipedia.org/wiki/Lebanon,_New_Jersey |
| Clinton town | undivided: Lebanon, Kingwood, Bethlehem | https://en.wikipedia.org/wiki/Clinton,_New_Jersey |
| Frenchtown | undivided: Alexandria, Kingwood | https://en.wikipedia.org/wiki/Frenchtown,_New_Jersey |
| Glen Gardner, Hampton | undivided: Lebanon, Bethlehem | https://en.wikipedia.org/wiki/Glen_Gardner,_New_Jersey , https://en.wikipedia.org/wiki/Hampton,_New_Jersey |

## Mercer County (formed 1838)

| Today | 1830 township | Source |
|---|---|---|
| Hopewell Twp, Hopewell borough, Pennington | Hopewell (Hunterdon); its line with Amwell is not drawn, because only "portions of Hopewell" went to Mercer | https://en.wikipedia.org/wiki/Hopewell_Township,_Mercer_County,_New_Jersey , https://en.wikipedia.org/wiki/Mercer_County,_New_Jersey |
| Lawrence | Lawrence (Maidenhead until 1816), Hunterdon | https://en.wikipedia.org/wiki/Lawrence_Township,_Mercer_County,_New_Jersey |
| Hamilton | Nottingham (Burlington) | https://en.wikipedia.org/wiki/Hamilton_Township,_Mercer_County,_New_Jersey |
| East Windsor, Hightstown | East Windsor (Middlesex) | https://en.wikipedia.org/wiki/East_Windsor_Township,_New_Jersey , https://en.wikipedia.org/wiki/Hightstown,_New_Jersey |
| West Windsor | West Windsor (Middlesex) | https://en.wikipedia.org/wiki/West_Windsor_Township,_New_Jersey |
| Robbinsville | undivided: East Windsor, Nottingham not ruled out | https://en.wikipedia.org/wiki/Robbinsville_Township,_New_Jersey |
| Ewing | undivided: Trenton, Lawrence | https://en.wikipedia.org/wiki/Ewing_Township,_New_Jersey |
| Trenton | undivided: Trenton, Nottingham, Lawrence | https://en.wikipedia.org/wiki/Trenton,_New_Jersey |
| Princeton | undivided: Montgomery (Somerset), West Windsor | https://en.wikipedia.org/wiki/Princeton,_New_Jersey |

## Middlesex County

| Today | 1830 township | Source |
|---|---|---|
| Woodbridge, Carteret, Metuchen | Woodbridge | https://en.wikipedia.org/wiki/Woodbridge_Township,_New_Jersey , https://en.wikipedia.org/wiki/Metuchen,_New_Jersey |
| Piscataway, Dunellen, Middlesex borough, South Plainfield | Piscataway | https://en.wikipedia.org/wiki/Piscataway,_New_Jersey |
| Perth Amboy | Perth Amboy | https://en.wikipedia.org/wiki/Perth_Amboy,_New_Jersey |
| South Brunswick | South Brunswick | https://en.wikipedia.org/wiki/South_Brunswick,_New_Jersey |
| Monroe, Jamesburg, Old Bridge, Sayreville, South Amboy | South Amboy | https://en.wikipedia.org/wiki/Monroe_Township,_Middlesex_County,_New_Jersey , https://en.wikipedia.org/wiki/Old_Bridge_Township,_New_Jersey , https://en.wikipedia.org/wiki/South_Amboy,_New_Jersey |
| Edison | undivided: Piscataway, Woodbridge (Raritan Twp 1870) | https://en.wikipedia.org/wiki/Edison,_New_Jersey |
| Highland Park | undivided: Piscataway, Woodbridge, New Brunswick | https://en.wikipedia.org/wiki/Highland_Park,_New_Jersey |
| New Brunswick | undivided: New Brunswick, North Brunswick, Franklin (Somerset) | https://en.wikipedia.org/wiki/New_Brunswick,_New_Jersey |
| North Brunswick | undivided: North Brunswick, South Brunswick, Franklin (Somerset) | https://en.wikipedia.org/wiki/North_Brunswick,_New_Jersey |
| East Brunswick, Milltown, Helmetta, Spotswood, South River | undivided: North Brunswick, South Amboy | https://en.wikipedia.org/wiki/East_Brunswick,_New_Jersey , https://en.wikipedia.org/wiki/Milltown,_New_Jersey , https://en.wikipedia.org/wiki/Spotswood,_New_Jersey |
| Cranbury, Plainsboro | undivided: South Brunswick, South Amboy, East Windsor | https://en.wikipedia.org/wiki/Cranbury,_New_Jersey , https://en.wikipedia.org/wiki/Plainsboro_Township,_New_Jersey |

## Monmouth County (Ocean County, then part of Monmouth, is not drawn)

In 1830 Freehold, Howell and Upper Freehold ran south into what is now Ocean County (formed 1850; Snyder pp. 179, 180, 186).
The map stops them at today's Ocean County line, so those three are shown incomplete, not wrong (Michelle's choice, 1 Dec 2026).

| Today | 1830 township | Source |
|---|---|---|
| Middletown, Atlantic Highlands, Highlands, Hazlet, Holmdel, Keyport, Union Beach, Keansburg, Aberdeen, Matawan | Middletown | https://en.wikipedia.org/wiki/Middletown_Township,_New_Jersey , https://en.wikipedia.org/wiki/Hazlet,_New_Jersey , https://en.wikipedia.org/wiki/Holmdel_Township,_New_Jersey , https://en.wikipedia.org/wiki/Aberdeen_Township,_New_Jersey , https://en.wikipedia.org/wiki/Keansburg,_New_Jersey |
| Freehold Twp and borough, Marlboro, Manalapan, Englishtown | Freehold | https://en.wikipedia.org/wiki/Freehold_Township,_New_Jersey , https://en.wikipedia.org/wiki/Marlboro_Township,_New_Jersey , https://en.wikipedia.org/wiki/Manalapan_Township,_New_Jersey |
| Upper Freehold, Allentown | Upper Freehold | https://en.wikipedia.org/wiki/Upper_Freehold_Township,_New_Jersey |
| Howell, Farmingdale, Wall and its boroughs | Howell | https://en.wikipedia.org/wiki/Howell_Township,_New_Jersey , https://en.wikipedia.org/wiki/Wall_Township,_New_Jersey |
| Shrewsbury Twp and borough, Tinton Falls, Red Bank, Little Silver, Fair Haven, Rumson, Ocean Twp and the shore towns from it, Eatontown, Neptune and its boroughs, Avon | Shrewsbury | https://en.wikipedia.org/wiki/Shrewsbury_Township,_New_Jersey , https://en.wikipedia.org/wiki/Ocean_Township,_Monmouth_County,_New_Jersey , https://en.wikipedia.org/wiki/Eatontown,_New_Jersey , https://en.wikipedia.org/wiki/Neptune_Township,_New_Jersey |
| Colts Neck | undivided: Freehold, Middletown, Shrewsbury | https://en.wikipedia.org/wiki/Colts_Neck_Township,_New_Jersey |
| Millstone, Roosevelt | undivided: Freehold, Upper Freehold | https://en.wikipedia.org/wiki/Millstone_Township,_New_Jersey , https://en.wikipedia.org/wiki/Roosevelt,_New_Jersey |

A separate check (1 Dec 2026) confirmed these four counties against the articles, and led to leaving out the
Hopewell-Amwell line and East Windsor's lines with South Amboy and South Brunswick (where the rest of East Windsor
went in 1838 is not stated). Not checked: whether each county's 1830 township list is complete; Snyder itself.

## Open questions for Snyder's text

- Bergen: Oradell, Orvil Twp (Allendale, Upper Saddle River, Ho-Ho-Kus, Saddle River, Waldwick) and Lodi borough parents.
- Union: Springfield 1793 or 1794.
- Sussex: whether the Hardyston-Vernon line changed in 1852, and how far.
- Passaic: whether Pompton in 1830 included any land now in Bergen (Oakland, Franklin Lakes) or Morris.

## Review

A separate check of every assignment against the cited articles was made on 1 Dec 2026 before the preview. It
moved Dumont, Demarest, Haworth, Alpine, Glen Rock and Rahway city to undivided, removed the Hackensack-Harrington
and Franklin-Harrington/New Barbadoes lines (the latter were the Saddle River), and confirmed the Passaic and Sussex
assignments; the Stillwater-Hampton and Sandyston-Walpack lines follow the 1743 Lawrence Line
(https://en.wikipedia.org/wiki/List_of_municipalities_in_Sussex_County,_New_Jersey). Green's 1824 parents were
Hardwick and Independence (https://en.wikipedia.org/wiki/Green_Township,_Sussex_County,_New_Jersey).

Second set (Essex, Morris, Warren, Somerset, Hudson), 1 Dec 2026: a separate check moved Boonton town, Mountain
Lakes, Dover and Florham Park to undivided, added Roxbury to Wharton's possible parents, put Roseland wholly in
Livingston, and confirmed the Clinton Township (1834) parents behind Newark, Irvington, Maplewood and South Orange,
Fairmount (Livingston) in West Orange, and the Warren County sets. Not rechecked in that pass (reading limit
reached): Glen Ridge and the Caldwell group (Essex); Victory Gardens, Mendham borough, Washington, Roxbury, Mount
Olive, Lincoln Park (Morris); Independence, Allamuchy, Belvidere, Lopatcong, Oxford, Knowlton, Greenwich, Mansfield
(Warren); Peapack-Gladstone, Bernardsville, Branchburg, Bound Brook, Raritan, Somerville, South Bound Brook,
Manville, Green Brook, Franklin (Somerset); and whether the Hunterdon, Middlesex and Sussex county lines moved after
1830.

## Check against Snyder's text (1 Dec 2026)

Snyder's Bulletin 67 (text supplied by the site owner; copy at /mnt/project-files/map-townships/research/snyder-bulletin67.txt)
was read county by county, following the numbered map areas in his "Extent" columns. Where this list differs from
the tables above, this list is what the map uses. Page numbers are Snyder's printed pages.

- Bergen/Passaic: Hackensack City and Little Ferry undivided New Barbadoes/Lodi (1894, 1896; pp. 79-82); Wallington is
  Lodi land (pp. 75, 87); Paramus undivided with Harrington and Franklin (1939 part from Emerson; pp. 77, 84); Oradell
  adds Hackensack (pp. 76, 83); the towns from Washington Twp (Harrington Park, Washington, Westwood, Hillsdale,
  Emerson, Park Ridge, Woodcliff Lake, Montvale, River Vale) undivided Harrington/Franklin, because Washington took
  an unplaced part of Hohokus (Franklin) in 1852 (p. 88); Ridgewood undivided Franklin/Harrington (pp. 83, 85);
  Haworth Harrington, Allendale and Waldwick Franklin; Little Falls undivided Acquackanonk/Caldwell (1837; p. 209).
- Sussex: Frankford Twp undivided Frankford/Wantage (1834; pp. 230, 233); Walpack undivided Walpack/Stillwater (1935;
  p. 232); Hopatcong undivided Byram/Hardyston (pp. 230-231); Hardyston Twp undivided Hardyston/Vernon (1852; p. 230);
  Hamburg Hardyston.
- Essex/Union: Newark adds Bloomfield (Woodside 1871; pp. 129-133); South Orange, Maplewood, Irvington add
  Springfield (Millburn part 1863; pp. 129, 131); Livingston, Roseland, Essex Fells, West Caldwell undivided
  Livingston/Caldwell (pp. 126-133); Elizabeth City undivided Elizabeth/Union/Rahway and Union Twp undivided with
  Rahway/Elizabeth (pp. 238, 241); Plainfield undivided Westfield/Piscataway/Warren (1871, 1876; pp. 169, 224, 240);
  Winfield Rahway, Garwood Westfield, Kenilworth Union; New Providence-Westfield (1841) and Springfield-Livingston
  (1965) lines left out.
- Morris: Boonton Twp undivided Pequannock/Hanover (1892; pp. 193, 197); Mount Olive undivided Roxbury/Washington
  (pp. 195-198); Chester Twp undivided Chester/Washington (p. 192); Mountain Lakes Hanover; Rockaway Twp Pequannock;
  Dover and Wharton undivided Randolph/Pequannock.
- Warren: Mansfield Twp undivided Mansfield/Independence, Oxford Twp undivided Oxford/Mansfield, Blairstown
  undivided Knowlton/Hardwick/Pahaquarry, Frelinghuysen undivided Hardwick/Independence (pp. 245-247); Hackettstown
  Independence; Lopatcong and Phillipsburg Greenwich; Liberty Oxford.
- Somerset/Middlesex/Mercer: Franklin Twp (Somerset) and South Brunswick Twp undivided Franklin/North Brunswick/South
  Brunswick (1855-58; pp. 172, 174, 221, 223); Monroe undivided South Amboy/East Windsor (the rest of East Windsor
  went to South Amboy in 1838; pp. 161, 171); Metuchen undivided Woodbridge/Piscataway; Dunellen undivided
  Piscataway/Westfield (1871); Highland Park, North Brunswick, Milltown, South River, Helmetta, Spotswood,
  Plainsboro each from one township; Robbinsville East Windsor (pp. 161, 165); the Hopewell-Amwell line is drawn
  (all of Hopewell went to Mercer by 1839; pp. 153, 162-163).
- Hunterdon: Bethlehem Twp and Bloomsbury undivided Bethlehem/Alexandria (1859; pp. 153-154); High Bridge and Lebanon
  borough Lebanon.
- Monmouth: Matawan undivided Middletown/South Amboy (1939; pp. 169, 182); Belmar and Avon undivided Howell/Shrewsbury
  (p. 178); Millstone adds East Windsor (1847; p. 182).
- Confirmed by Snyder: each county's list of 1830 townships; the remaining assignments.

## New York (14 counties, added 1 Dec 2026)

Shapes: U.S. Census Bureau 2020 cartographic county subdivisions, `cb_2020_36_cousub_500k`
(https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_36_cousub_500k.zip). Run the generator with
`NYSHP=<path to cb_2020_36_cousub_500k>`. Lines between New York and New Jersey are not drawn (the map draws the state
line), nor lines in open water (Hudson, East and Harlem Rivers, Peconic Bay round Shelter Island).

Main source: J. H. French, *Gazetteer of the State of New York* (1860), read in the page transcriptions at
genealogy.bio (`https://genealogy.bio/reference/New_York/new_york<page>.html`, printed page = number in the URL) and,
for Putnam, https://sites.rootsweb.com/~nyputnam/FrenchPut.htm (pp. 540-543). Changes after 1860 come from Wikipedia
(**secondary**) and the NYG&B page https://newyorkfamilyhistory.org/blog/five-borough-city-old-cities-towns-and-villages-came-together-form-greater-new-york .
Also used: https://www.wikiwand.com/en/articles/Timeline_of_town_creation_in_the_Hudson_Valley ,
https://www.wikiwand.com/en/articles/Timeline_of_town_creation_in_Downstate_New_York ,
https://sites.rootsweb.com/~nyqueen2/History.htm (secondary).

| County | 1830 towns | Later towns and cities (land from) | Left undivided (no line inside or along shared edges) |
|---|---|---|---|
| Orange (French pp. 504-511) | Blooming Grove, Cornwall, Crawford, Deerpark, Goshen, Hamptonburgh (Apr 1830), Minisink, Monroe, Montgomery, Mount Hope (Calhoun), New Windsor, Newburgh, Wallkill, Warwick | Greenville 1853, Wawayanda 1849 (Minisink); Highlands 1872 (Cornwall, [Wikipedia](https://en.wikipedia.org/wiki/Highlands,_New_York)); Tuxedo 1890, Woodbury 1889, Palm Tree 2019 (Monroe, [Wikipedia](https://en.wikipedia.org/wiki/Tuxedo,_New_York), [Woodbury](https://en.wikipedia.org/wiki/Woodbury,_Orange_County,_New_York), [Palm Tree](https://en.wikipedia.org/wiki/Palm_Tree,_New_York)); Newburgh city 1865 (Newburgh, [Wikipedia](https://en.wikipedia.org/wiki/Newburgh,_New_York)); Port Jervis city (village in Deerpark, p. 506) | Chester 1845 (Goshen, Warwick, Blooming Grove, Monroe; p. 505); Middletown city 1888 (village in Wallkill, p. 510; city's other land not given) |
| Rockland | Clarkstown, Haverstraw, Orangetown, Ramapo | Stony Point 1865 (Haverstraw, [Wikipedia](https://en.wikipedia.org/wiki/Stony_Point,_New_York)) | none |
| Putnam (French pp. 540-543) | Carmel, Kent, Patterson, Philipstown, Southeast | Putnam Valley 1839 (Philipstown) | none |
| Dutchess (French pp. 269-277) | Amenia, Beekman, Clinton, Dover, Fishkill, Hyde Park, LaGrange (Freedom), Milan, North East, Pawling, Pine Plains, Pleasant Valley, Poughkeepsie, Red Hook, Rhinebeck, Stanford, Union Vale, Washington | East Fishkill 1849 (Fishkill, p. 271); Wappinger 1875 and Beacon 1913 (Fishkill, [Wappinger](https://en.wikipedia.org/wiki/Wappinger,_New_York), [Beacon](https://en.wikipedia.org/wiki/Beacon,_New_York)); Poughkeepsie city 1854 (p. 274) | none |
| Ulster (French pp. 662-668) | Esopus, Hurley, Kingston, Marbletown, Marlborough, New Paltz, Olive, Plattekill, Rochester, Saugerties, Shandaken, Shawangunk, Wawarsing, Woodstock | Lloyd 1845 (New Paltz); Denning 1849, Hardenburgh 1859 (Shandaken, Denning); Ulster 1879 (Kingston, [Wikipedia](https://en.wikipedia.org/wiki/Ulster,_New_York)); Kingston city 1872 (villages of Kingston and Rondout, both in Kingston town, p. 663) | Saugerties (1832 part of Kingston); Esopus and New Paltz (1842 exchange, direction unclear in the text); Olive and Woodstock (1853 exchanges with Hurley); Rosendale 1844 (Marbletown, New Paltz, Hurley); Gardiner 1853 (Rochester, New Paltz, Shawangunk) |
| Sullivan (French pp. 642-648) | Bethel, Cochecton, Fallsburgh, Liberty, Lumberland, Mamakating, Neversink, Rockland, Thompson | Highland, Tusten 1853 (Lumberland); Delaware 1869 (Cochecton, [Wikipedia](https://en.wikipedia.org/wiki/Delaware,_New_York)) | Liberty, Thompson, Callicoon 1842, Fremont 1851 ("Callicoon and a part of Thompson were taken off" Liberty in 1842; who got the Thompson part is not said); Forestburgh 1837 (Thompson, Mamakating) |
| Westchester (French pp. 697-708) | Bedford, Cortlandt, Eastchester, Greenburgh, Harrison, Mamaroneck, Mount Pleasant, New Castle, New Rochelle, North Castle, North Salem, Pelham, Pound Ridge, Rye, Scarsdale, Somers, South Salem (now Lewisboro), Westchester, White Plains, Yonkers, Yorktown | Ossining 1845 (Mount Pleasant, p. 704); Mount Vernon 1892 (Eastchester), New Rochelle city 1899, Rye city 1942, Peekskill 1940 (Cortlandt), Yonkers city 1872, White Plains city 1916 (Wikipedia, each city's article) | Lewisboro (1844 part of North Salem); New Castle (1846 part of Somers); Mount Kisco 1978 (Bedford, New Castle, [Wikipedia](https://en.wikipedia.org/wiki/Mount_Kisco,_New_York)); Bronx (Westchester town 1874/1895, Kingsbridge part of Yonkers 1874, parts of Eastchester and Pelham 1895) |
| New York City | New York (Manhattan); Kings: Brooklyn, Bushwick, Flatbush, Flatlands, Gravesend, New Utrecht; Richmond: Castleton, Northfield, Southfield, Westfield | Queens borough 1898 (Newtown, Flushing, Jamaica, Rockaway part of Hempstead) | each borough is one census shape, so the 1830 towns are named (at approximate places) but no line is drawn inside a borough |
| Nassau and Suffolk | Queens: Hempstead, North Hempstead, Oyster Bay; Suffolk: Brookhaven, East Hampton, Huntington, Islip, Riverhead, Shelter Island, Smithtown, Southampton, Southold | Babylon 1872 (Huntington) | Huntington (1886 Lloyd's Neck from Oyster Bay); Glen Cove and Long Beach cities and the two reservations (parents not stated in the sources read) |

Not drawn: the Kings–Queens line (moved 1915 and 1925: https://forgotten-ny.com/?p=128567, secondary), Middletown city edges, and the Oyster Bay–Huntington line (Lloyd's Neck). Many 1788
towns have no parent in French; they were towns before 1830, so only changes after 1830 matter here.

Fresh review (1 Dec 2026): confirmed the Orange, Sullivan, Dutchess, Putnam and Westchester assignments against French; found the Kings–Queens line had moved (now left out) and Delaware's parent (Cochecton). Wikipedia says Stony Point came from Haverstraw; the Hudson Valley timeline's table layout suggests Orangetown, but the article text does not say so.

## Connecticut (Fairfield, Hartford, Litchfield, Middlesex, New Haven; added 1 Dec 2026)

Shapes: U.S. Census Bureau 2020 county subdivisions, `cb_2020_09_cousub_500k`
(https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_09_cousub_500k.zip); run with `CTSHP=<path>`. Which town:
CT State Library, "CT Towns & Counties" (https://portal.ct.gov/csl/research/ct-towns-counties), checked against the State
Register and Manual, "Connecticut Towns in the Order of their Establishment"
(https://portal.ct.gov/sots/register-manual/section-vii/connecticut-towns-in-the-order-of-their-establishment). Both
list when each town was made and from which towns; neither lists later land moved between existing towns.

| County | Towns made after 1830 (from) | Left undivided |
|---|---|---|
| Fairfield | Bethel 1855 (Danbury); Easton 1845 (Weston). Shelton = Huntington (renamed 1919) | Westport 1835 (Fairfield, Norwalk, Weston); Bridgeport (later annexations, e.g. Black Rock from Fairfield 1870, not fully sourced) |
| Hartford | Avon (1830, Farmington); Newington 1871, Rocky Hill 1843 (Wethersfield); Plainville 1869 (Farmington); South Windsor 1845 (East Windsor); West Hartford 1854 (Hartford); Windsor Locks 1854 (Windsor) | Bloomfield 1835 (CSL lists Windsor, Farmington, Simsbury); East Granby 1858 (Granby, Windsor Locks); New Britain 1850 (Berlin; Wikipedia adds Farmington) |
| Litchfield | Bridgewater 1856 (New Milford); Morris 1859 (Litchfield); North Canaan 1858 (Canaan); Thomaston 1875 (Plymouth) | none |
| Middlesex | Chester 1836, Westbrook 1840, Essex 1852, Old Saybrook 1854 (Saybrook; the rest of Saybrook is Deep River); Clinton 1838 (Killingworth); Cromwell 1851, Middlefield 1866 (Middletown); Portland 1841 (Chatham, now East Hampton) | none |
| New Haven | North Branford 1831 (Branford); Bethany 1832 (Woodbridge); Seymour 1850, Ansonia 1889 (Derby); West Haven 1921 (Orange) | Naugatuck 1844 (Waterbury, Bethany, Oxford); Beacon Falls 1871 (Bethany, Seymour, Oxford, Naugatuck) |

Lines with New York and with the Connecticut counties not on the map are not drawn.

Fresh review (1 Dec 2026) found land moved between existing towns after 1830, so these are also left undivided:
New Haven (1881, Fair Haven East from East Haven: https://ldsgenealogy.com/CT/books/History-of-New-Haven-County-Connecticut-Volume-I-part-23.htm );
Guilford (1860 and 1885 acts annexing Branford land: https://ecode360.com/8893711 ); Seymour (1854, part of Oxford:
https://ldsgenealogy.com/CT/books/History-of-New-Haven-County-Connecticut-Volume-II-part-65.htm ); Avon and Canton (1845,
Burlington land) and Bristol (1875, a Southington farm), *Memorial History of Hartford County* (1886):
https://prdext3.cga.ct.gov/hco/books/Memorial_History_of_Hartford_County_1886.pdf . County lines: no changes after 1825
(Newberry Atlas, https://publications.newberry.org/ahcb/documents/CT_Individual_County_Chronologies.htm ). Bloomfield
(about seven-tenths Windsor, two-tenths Simsbury, the rest Farmington: https://bloomfieldcthistory.org/?p=106 ). Not yet
checked for later land moves: several town pairs, listed in the review notes; Connecticut special acts may hold more.

## Pennsylvania (Bucks, Northampton, Monroe, Pike, Wayne; added 1 Dec 2026)

Only the part of each county inside the map's frame is drawn. Lehigh, Montgomery and Lackawanna lie wholly off the map.
Shapes: U.S. Census Bureau 2020 county subdivisions, `cb_2020_42_cousub_500k`
(https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_42_cousub_500k.zip); run with `PASHP=<path>`. Which township:
Pennsylvania State Archives, "Incorporation Dates for Municipalities", one PDF per county:
https://www.phmc.state.pa.us/bah/dam/rg/di/IncorporationDatesForMunicipalities/pdfs/bucks.pdf (pp. 24-25),
.../northampton.pdf (pp. 102-103), .../monroe.pdf (p. 97), .../pike.pdf (p. 109), .../wayne.pdf (pp. 132-133).

| County | Made after 1830 (from) | Left undivided or not placed |
|---|---|---|
| Bucks | Bridgeton 1890 (Nockamixon); East Rockhill (Rockhill); New Hope 1837 (Solebury); Riegelsville 1916 (Durham); Chalfont 1901 (New Britain); Doylestown borough 1838 (Doylestown Twp.) | Dublin 1912 (Bedminster, Hilltown); New Britain borough 1928 (Doylestown, New Britain) |
| Northampton | Palmer 1857, Tatamy 1893, West Easton 1900 (Forks); Glendon 1867 (Williams); Portland 1876 (Upper Mt. Bethel); Pen Argyl 1882 (Plainfield); Bangor 1875, Roseto 1910 (Washington) | Easton (borough 1789; later growth not given); Wilson, Stockertown, East Bangor (parents "Wilson Twp.", "Stockertown Twp.", "Mount Bethel Twp.": not placeable) |
| Monroe (formed 1836) | Paradise 1848, Barrett 1859 (Price); East Stroudsburg 1870 (Stroud) | Hamilton (date and parent blank); Middle Smithfield (not in the table); Stroudsburg borough (1815, limits since not given); Delaware Water Gap 1889 (parent blank) |
| Pike | Dingman 1832, Milford Twp. 1832, Westfall 1839, Matamoras 1905 (Upper Smithfield); Greene 1839 (Palmyra) | Porter 1851 (Delaware, Lehman); Shohola 1852 (Lackawaxen, Upper Smithfield via Westfall and Milford); Blooming Grove 1850 (Lackawaxen, Palmyra) |
| Wayne | Paupack 1850, Hawley 1884 (Palmyra); Texas 1837 (Dyberry) | Oregon 1847 (Damascus, Berlin); Cherry Ridge 1843/44 (Texas, Palmyra, Canaan); Honesdale 1831 (parent blank) |

Notes: Price is given as "1830" with no day (from Smithfield); it is drawn as an 1830 township. Milford borough (1874, parent
blank) lies inside Milford Township, made from Upper Smithfield in 1832, so it is placed in Upper Smithfield. Palmyra was
split between Pike and Wayne in 1814, so there are two 1830 townships of that name. Monroe's lines with Northampton and
Pike date from 1836 and are not drawn; lines with New Jersey and New York are the Delaware River.

The historical map drew no Delaware below Port Jervis, so with these townships shown the two states would run together. The
river is now drawn from the western edge of New Jersey's municipalities (NJOGIS) and, above Port Jervis, of the New York
towns (Census) (`TWX.r`); the schematic Delaware stored in NYRIV is not drawn while it is (the stored data is unchanged).

Fresh review (1 Dec 2026) checked all 72 municipalities in the frame against the Archives pages; its findings led to the
Hamilton and Milford borough calls above.

## Check against Snyder (1 Dec 2026)

All 80 New Jersey townships drawn were checked against Snyder, Bulletin 67
(https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf): each existed on 1 June 1830 under that name in that county.
Report: https://claude.ai/artifact/6ByrUrExB1HSr8vCMpqK3C ; omitted lines: https://claude.ai/artifact/Pt6xpZu4nQke5yW9B2EuV4 .
Changes Michelle chose (1 Dec 2026):

| Change | Evidence |
|---|---|
| Stored name "Paterson" not shown on the 1830 layer (`TWX.h`); TWPL data unchanged | Paterson Twp formed 11 Apr 1831 (p. 210); in 1830 the land was Acquackanonk and Saddle River |
| 0.8 km Caldwell - Saddle River piece removed (pair added to RIVER_PAIRS) | the 1830 line was the Passaic River (Map 29, p. 213) |
| Labels added: Green, Hardwick, Pahaquarry, Tewksbury, Trenton | pp. 230, 246, 247, 157, 164; Pahaquarry (Map 33 areas 1, 2) is now the west part of Hardwick Twp; Trenton labelled in Ewing (Map 24 area 7) |
| Ogdensburg = Hardyston | Map 32 area 20 (p. 230) |
| West Caldwell = Caldwell | Map 22 areas 92, 93, 95 (p. 133) |
| South Orange village = Orange | Map 22 areas 62, 76, 79, 108, 109 (p. 133) |
| Irvington = Orange and Newark only (undivided) | Map 22 areas 65-68 (p. 127); adds its line with Union Twp |

frontend/townships.js was updated with only these pieces from a run of township_geo.py: a full run with the seed's
RIVERS as the rivers file differs slightly from the published file where lines meet rivers (Passaic, Hudson Valley),
so the rest of the file was left as published.

### Lines traced from Snyder's county maps (1 Dec 2026, decision 7)

High-confidence omitted lines (report 2, lines 1-83) that run inside present-day towns are traced from Snyder's
*Civil Outlines* county maps (Bulletin 67, https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf).
Method: each map page was fitted to the present-day NJOGIS municipal lines printed on it (affine plus a smooth
warp); 95% of those lines fall within about 80-200 m after fitting (Morris about 500 m). The township of each
numbered area (from Snyder's county chapter, as of 1 June 1830) seeds a partition of the map image, and the edge
between two townships is taken from it. Where that edge runs within about 130 m of a present-day line, the
present-day line is used (TWX.l, dotted); otherwise the traced edge is used inside the undivided town only
(TWX.a, dashed, "documented, drawn approximately"). TWX.s holds the map/page and error for each TWX.a line.

Not traced (listed for review): Morris lines 34 Hanover-Pequannock, 36 Chester-Washington, 37 Roxbury-Washington
(Snyder's Morris map is too schematic there: local fit errors 0.5-1.5 km); Bergen line 3 Lodi-New Barbadoes and
the Oradell piece of line 1 (too crowded to trace); line 65 Hopewell-Trenton was already drawn. Medium and
Medium-High lines are not drawn (decision 5).

| 1830 line | Snyder map and page | Follows present-day line (km) | Traced, dashed (km) | Error |
|---|---|---|---|---|
| Franklin – Saddle River | Snyder Map 17, p. 91 | 0.0 | 4.3 | about 300 m |
| Hackensack – Harrington | Snyder Map 17, p. 91 | 0.0 | 10.3 | about 300 m |
| Bloomfield – Caldwell | Snyder Map 22, p. 135 | 5.8 | 0.0 | about 150 m |
| Bloomfield – Newark | Snyder Map 22, p. 135 | 0.0 | 2.7 | about 150 m |
| Bloomfield – Orange | Snyder Map 22, p. 135 | 3.3 | 0.0 | about 150 m |
| Caldwell – Livingston | Snyder Map 22, p. 135 | 1.8 | 2.1 | about 150 m |
| Caldwell – Orange | Snyder Map 22, p. 135 | 0.0 | 3.6 | about 150 m |
| Elizabeth – Newark | Snyder Map 22, p. 135 | 0.0 | 4.7 | about 150 m |
| Elizabeth – Rahway | Snyder Map 22, p. 135 | 0.0 | 6.3 | about 150 m |
| Elizabeth – Union | Snyder Map 22, p. 135 | 4.4 | 4.5 | about 150 m |
| Livingston – Orange | Snyder Map 22, p. 135 | 6.2 | 3.1 | about 150 m |
| New Providence – Springfield | Snyder Map 22, p. 135 | 7.2 | 0.0 | about 150 m |
| Newark – Orange | Snyder Map 22, p. 135 | 2.7 | 5.2 | about 150 m |
| Newark – Union | Snyder Map 22, p. 135 | 1.0 | 1.5 | about 150 m |
| Orange – Springfield | Snyder Map 22, p. 135 | 0.0 | 4.9 | about 150 m |
| Rahway – Union | Snyder Map 22, p. 135 | 0.0 | 3.3 | about 150 m |
| Rahway – Westfield | Snyder Map 22, p. 135 | 0.0 | 2.1 | about 150 m |
| Rahway – Woodbridge | Snyder Map 22, p. 135 | 0.0 | 5.1 | about 150 m |
| Union – Westfield | Snyder Map 22, p. 135 | 0.0 | 2.6 | about 150 m |
| Alexandria – Bethlehem | Snyder Map 23, p. 159 | 7.6 | 0.0 | about 150 m |
| Alexandria – Kingwood | Snyder Map 23, p. 159 | 0.0 | 2.5 | about 150 m |
| Bethlehem – Kingwood | Snyder Map 23, p. 159 | 0.7 | 0.4 | about 150 m |
| Bethlehem – Lebanon | Snyder Map 23, p. 159 | 0.8 | 5.2 | about 150 m |
| Kingwood – Lebanon | Snyder Map 23, p. 159 | 1.3 | 1.0 | about 150 m |
| Lebanon – Tewksbury | Snyder Map 23, p. 159 | 3.5 | 5.7 | about 150 m |
| Lawrence – Trenton | Snyder Map 24, p. 167 | 6.3 | 2.0 | about 200 m |
| Montgomery – West Windsor | Snyder Map 24, p. 167 | 0.0 | 8.2 | about 200 m |
| East Windsor – South Amboy | Snyder Map 25, p. 175 | 0.7 | 5.5 | about 150 m |
| North Brunswick – South Amboy | Snyder Map 25, p. 175 | 4.5 | 4.7 | about 150 m |
| Piscataway – Woodbridge | Snyder Map 25, p. 175 | 2.9 | 11.7 | about 150 m |
| South Amboy – South Brunswick | Snyder Map 25, p. 175 | 1.7 | 6.3 | about 150 m |
| Freehold – Middletown | Snyder Map 26, p. 189 | 0.0 | 2.3 | about 200 m |
| Freehold – Shrewsbury | Snyder Map 26, p. 189 | 0.0 | 8.3 | about 200 m |
| Freehold – Upper Freehold | Snyder Map 26, p. 189 | 0.6 | 13.5 | about 200 m |
| Chatham – Hanover | Snyder Map 27, p. 199 | 5.2 | 0.9 | about 300 m |
| Acquackanonk – Caldwell | Snyder Map 29, p. 213 | 0.0 | 0.6 | about 150 m |
| Byram – Hardyston | Snyder Map 32, p. 235 | 0.0 | 9.3 | about 200 m |
| Frankford – Newton | Snyder Map 32, p. 235 | 0.0 | 6.2 | about 200 m |
| Frankford – Wantage | Snyder Map 32, p. 235 | 0.5 | 8.4 | about 200 m |
| Green – Newton | Snyder Map 32, p. 235 | 0.0 | 9.9 | about 200 m |
| Green – Stillwater | Snyder Map 32, p. 235 | 0.0 | 6.8 | about 200 m |
| Hardyston – Newton | Snyder Map 32, p. 235 | 0.0 | 5.9 | about 200 m |
| Hardyston – Vernon | Snyder Map 32, p. 235 | 1.4 | 9.5 | about 200 m |
| Newton – Stillwater | Snyder Map 32, p. 235 | 0.0 | 2.7 | about 200 m |
| Stillwater – Walpack | Snyder Map 32, p. 235 | 5.1 | 6.9 | about 200 m |
| Greenwich – Mansfield | Snyder Map 33, p. 249 | 0.0 | 7.6 | about 150 m |
| Greenwich – Oxford | Snyder Map 33, p. 249 | 0.0 | 10.4 | about 150 m |
| Hardwick – Independence | Snyder Map 33, p. 249 | 5.5 | 4.7 | about 150 m |
| Hardwick – Knowlton | Snyder Map 33, p. 249 | 7.9 | 3.9 | about 150 m |
| Hardwick – Pahaquarry | Snyder Map 33, p. 249 | 0.0 | 4.2 | about 150 m |
| Independence – Mansfield | Snyder Map 33, p. 249 | 5.7 | 2.2 | about 150 m |
| Knowlton – Oxford | Snyder Map 33, p. 249 | 0.5 | 9.0 | about 150 m |
| Knowlton – Pahaquarry | Snyder Map 33, p. 249 | 1.5 | 7.5 | about 150 m |
| Mansfield – Oxford | Snyder Map 33, p. 249 | 1.2 | 8.7 | about 150 m |

### Medium-High lines (2 Dec 2026, decision B, private preview)

Report 2's Medium-High lines are drawn dashed in TWX.a ("drawn approximately"), each with a note on its change
after 1830 (the optional 4th element of the TWX.a entry). All of each line is dashed, including stretches that
follow a present-day town line, because one side changed after 1830. The other 20 omitted lines stay listed only.
Sources: Snyder, Bulletin 67 (https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf), county maps and
chronologies as cited.

| Line | 1830 line | Snyder map and page | km | Error | Change after 1830 (Snyder chronology) |
|---|---|---|---|---|---|
| 30 | New Providence – Westfield | Map 22, p. 135 | 5.9 | about 150 m | 1841 (P.L. p. 92): part of New Providence to Westfield, no change of mapped area. The line follows today's Berkeley Heights/Summit – Mountainside/Scotch Plains line; Snyder's map agrees within 130 m. |
| 35 | Pequannock – Randolph | Map 27, p. 199 | 7.0 | about 300 m | 1831 (P.L. p. 41): Pequannock areas 72, 73 (now in Dover) to Randolph. Drawn along Snyder's green earlier-boundary line through Wharton and Dover; the page was fitted to six present-day corners there (Wharton, Dover, Mine Hill, Victory Gardens), within about 150 m. |
| 63 | Readington – Tewksbury | Map 23, p. 159 | 16.2 | about 150 m | 1832 (p. 177): 15 acres (area 35) and 1861 (p. 228): area 34, Readington to Tewksbury. West and south of Snyder's straight line between area 15 and areas 34-35 the line is today's Tewksbury – Readington line; that straight line is extended to the Lamington River (traced edge within 190 m). |

Not drawn:
- Line 2 Harrington – New Barbadoes (Map 17, p. 91): the Bergen page fit is off by up to about 1.5 km around
  Oradell and Snyder's areas there are under 1 km across, so a drawn line could fall in the wrong area. Needs a
  hand fit to present-day corners first.
- Lines 69 Franklin (Somerset) – North Brunswick, 70 Franklin – South Brunswick and 83 Middletown – South Amboy
  were county lines in 1830. The "Historical counties, 1 June 1830" layer already draws them (Newberry Atlas), and
  Snyder records the Somerset – Middlesex line changing in 1850, 1855, 1858 and 1878, so a line traced from his
  present-day map would not place the 1830 line better. No separate township line is added.
