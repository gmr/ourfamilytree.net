# Second map region: Upper Susquehanna & Southern Finger Lakes

Plan approved by Michelle on 1 Dec 2026 (date of historical lines: about 1830; switch: two buttons above the map).
Plan document: https://claude.ai/artifact/SDah1PnneHc9HopXDgELtj

Counties: Bradford, Susquehanna and Tioga, Pa.; Broome, Tioga, Tompkins, Chemung, Schuyler, Cortland, Cayuga, Seneca
and Chenango, N.Y. Tioga is a county in both states, so its record keys are `Tioga (PA)` and `Tioga (NY)`
(EXTRA_COUNTIES in `frontend/app.js` and `crates/oft-domain/src/records.rs`).

## Stage 1 (base map)

- `frontend/region2.js` (`const R2G`), built by `tools/region2_geo.py`. Present-day geography only.
- `frontend/region2-map.js`: the switch, the region's own `<svg id="map2">`, its zoom and pan. The Northern NJ & NY
  map (`#map`) is not drawn or changed by it; the zoom buttons act on `#map2` only while the region is shown.
- The region is kept in the address as `?region=susq`.

| Source | Used for |
| --- | --- |
| U.S. Census Bureau 2020 cartographic boundary file `cb_2020_us_county_500k`, https://www2.census.gov/geo/tiger/GENZ2020/shp/cb_2020_us_county_500k.zip | County outlines (present-day), the New York-Pennsylvania line, the locator map |
| USGS National Hydrography Dataset, high resolution, HU8 shapefiles 02050101-02050106, 02050205, 04140201, https://prd-tnm.s3.amazonaws.com/StagedProducts/Hydrography/NHD/HU8/Shape/ (about the dataset: https://www.usgs.gov/national-hydrography/national-hydrography-dataset) | Rivers, creeks and natural lakes, chosen by GNIS name; modern reservoirs left out |

Not yet drawn: mountains and valleys from GNIS (stage 3).

## Stage 2 (lines about 1830)

`frontend/region2-lines.js` (`const R2L`), built by `tools/region2_lines.py`. Run:
`python3 tools/region2_lines.py <dir with cb_2020_36_cousub_500k.*> <dir with cb_2020_42_cousub_500k.*> frontend/region2-lines.js`.

Method, as for the first region's townships: each present-day town, city, township or borough (Census 2020 county
subdivisions) is placed in the town or township it lay in about 1830, from the formation dates in the sources below. A line
is drawn only where two present-day places lay in different 1830 units, so every line is a present-day line. County lines
about 1830 are drawn the same way. Towns and townships formed by the end of 1830 count as 1830 units (Varick, N.Y., and
Farmington, Union and Tuscarora, Pa., were all formed in 1830).

| Source | Used for |
| --- | --- |
| U.S. Census Bureau 2020 county subdivisions, `cb_2020_36_cousub_500k` and `cb_2020_42_cousub_500k`, https://www2.census.gov/geo/tiger/GENZ2020/shp/ | The shape of every line |
| NYG&B, "Cities, Towns, and Villages" page for each New York county (a compilation; it names no sources): [Broome](https://www.newyorkfamilyhistory.org/knowledgebase/broome%C2%A0county-new-york-cities-towns-and%C2%A0villages), [Tioga](https://www.newyorkfamilyhistory.org/knowledgebase/tioga-county-new-york-cities-towns-and%C2%A0villages), [Tompkins](https://www.newyorkfamilyhistory.org/knowledgebase/tompkins%C2%A0county-new-york-cities-towns-and%C2%A0villages), [Chemung](https://www.newyorkfamilyhistory.org/knowledgebase/chemung-county-new-york-cities-towns-and%C2%A0villages), [Schuyler](https://www.newyorkfamilyhistory.org/knowledgebase/schuyler%C2%A0county-new-york-cities-towns-and%C2%A0villages), [Cortland](https://www.newyorkfamilyhistory.org/knowledgebase/cortland-county-new-york-cities-towns-and%C2%A0villages), [Cayuga](https://www.newyorkfamilyhistory.org/knowledgebase/cayuga%C2%A0county-new-york-cities-towns-and%C2%A0villages), [Seneca](https://www.newyorkfamilyhistory.org/knowledgebase/seneca-county-new-york-cities-towns-and%C2%A0villages), [Chenango](https://www.newyorkfamilyhistory.org/knowledgebase/chenango-county-new-york-cities-towns-and%C2%A0villages) | Which 1830 town each New York place lay in; later land transfers; 1830 counties |
| Pennsylvania State Archives, "Incorporation Dates for Municipalities": https://www.phmc.state.pa.us/bah/dam/rg/di/IncorporationDatesForMunicipalities/pdfs/bradford.pdf (pp. 22-23), .../susquehanna.pdf (pp. 120-121), .../tioga.pdf (pp. 122-123) | Which 1830 township each Pennsylvania place lay in |

1830 counties: Chemung (1836) and Schuyler (1854) did not exist. Chemung's towns and Catharine, Cayuta and Dix were in Tioga
County, N.Y.; Hector was in Tompkins; Orange (then Jersey), Reading and Tyrone were in Steuben. The Pennsylvania counties
are taken as unchanged since 1812 (the Newberry Atlas of Historical County Boundaries could not be reached to check small
changes). Neighbouring counties are taken as they are now, except Wyoming and Lackawanna (then Luzerne) and Sullivan
(then Lycoming).

Not drawn, because the line moved after 1830 (land transfers in the sources): Hector with Dix and Reading (1869), Catharine
and Montour with Cayuta (1854), Caroline-Danby (1839), Danby-Dryden (1856), Barker-Greene (1840, also the Broome-Chenango
county line there), Coventry with Greene and Oxford (1843), Lincklaen-Pitcher (1833), New Berlin-Sherburne (1852),
Freetown-Virgil (1850), Auburn-Aurelius (1869).

Undivided (made after 1830 from more than one 1830 unit; no line drawn inside): N.Y.: Ashland (Chemung, Elmira,
Southport), Elmira city (Elmira, Southport), Van Etten (Cayuta, Erin), Throop (Aurelius, Mentz, Sennett). Pa.: Armenia,
Granville, Herrick, Standing Stone, Leroy, Overton, Rome Twp. and borough, South Creek (Bradford); Ararat, Forest Lake,
Franklin, Jessup (Susquehanna); Duncan, Elk, Hamilton, Ward (Tioga).

Not placed: Apolacon, Little Meadows and Friendsville (the Archives give Apolacon's parent as Rush, which does not touch it);
Putnam, Pa. (no date or parent given); Geneva city's part in Seneca County. Only their county lines are drawn.

Sources disagree: Jessup, Pa. (1806 in Godcharles, 1846 in Blackman and Stocker; drawn as 1846, undivided); the NYG&B
Tioga page gives the Owego-Tioga name swap as 1813 on one entry and 1831 on another (drawn with today's names).
Names shown are 1830 names: Jersey (now Orange), Newark (now Newark Valley), Lawsville (now Liberty, Pa.), Spring Hill (now
Tuscarora, Pa.).

## Third region: Virginia (Hampshire) (27 Dec 2026, private preview only, not published)
Stage 1: `tools/region3_lines.py` builds `frontend/region3-lines.js` (`R3L`): county polygons at 1 July 1810 and 1 July 1830
from the Newberry Atlas (VA, WV, MD, PA files; see /mnt/project-files/source-data/README.md), each with its start and end
date, the change and the act cited. Not yet wired into the map.

Stage 3 (28 Dec 2026): landforms, `frontend/region3-terrain.js` (`R3T`) built by `tools/region3_terrain.py`: shaded relief (USGS 3DEP 1 arc-second
elevation), named ridges (USGS GNIS Domestic Names, by feature id), GNIS gaps (major crossings chosen for review), and USGS WBD HUC8 watersheds
(own layer, Map Layers > Watersheds, off by default). Relief, ridge names and gaps follow the Terrain layer. County lines/fills come from
the Newberry Atlas files (see `tools/region3_lines.py`). Physiographic province outlines (Allegheny Front, Blue Ridge) are not drawn: no source file yet.
