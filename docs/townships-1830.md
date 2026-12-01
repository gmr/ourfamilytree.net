# Township lines about 1830: Passaic, Bergen, Union and Sussex

What the map's Township boundaries layer draws for these four counties, and where each line comes from.
The Morris and Essex lines (stored map data, "Township line, c. 1830") are not changed.

## Method

1. **Shapes.** Present-day municipal boundaries of New Jersey, NJ Office of GIS, "Municipal Boundaries of NJ":
   https://njogis-newjersey.opendata.arcgis.com/datasets/municipal-boundaries-of-nj-hosted-3857
   (copy used: npm package `@njam-data/new-jersey-municipalities` 1.3.0, `data/new-jersey-municipalities.geojson`,
   https://www.npmjs.com/package/@njam-data/new-jersey-municipalities). Simplified to about 100 m.
2. **Grouping.** Each present-day municipality is assigned to the township its land lay in about 1830, from its
   formation history (date and parent township). The formation histories come from the municipal articles on
   Wikipedia, which cite John P. Snyder, *The Story of New Jersey's Civil Boundaries, 1606-1968* (NJ Bureau of
   Geology and Topography, Bulletin 67, 1969), https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf.
   **Secondary source:** Wikipedia was read, not Snyder; Snyder's county chapters (Bergen p. 75, Passaic p. 209,
   Sussex p. 229, Union p. 237) could not be opened from the build workspace. Page numbers below are as cited by
   Wikipedia and have not been checked against the book.
3. **Lines.** A line is drawn only where two 1830 townships meet along a present-day municipal line that is known
   to be the 1830 line. No line is drawn:
   - inside a present-day municipality formed from more than one 1830 township ("undivided" below), because no
     source gives where the old line ran through it;
   - where the 1830 line was a river the map already draws (Hackensack, Saddle, Passaic, Pompton);
   - along state lines, the Hudson, Newark Bay, and the Essex townships whose 1830 extent is not established here;
   - where the line may have moved since 1830 (Hardyston-Vernon: the sources disagree about an 1852 change;
     Rahway-Woodbridge, 1858);
   - where the stored Essex drawing already has the line (Springfield's line with Livingston and Orange).
4. **Labels** are placed inside each township's assigned land. Names already on the map, or carried by a township's
   record circle (Saddle River, Springfield, Acquackanonk, Pequannock, Franklin, Westfield, New Providence,
   Hardyston), are not repeated.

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
