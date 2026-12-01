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

Not yet drawn: township and county lines about 1830 (stage 2), mountains and valleys from GNIS (stage 3).
