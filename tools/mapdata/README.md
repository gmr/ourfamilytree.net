# Map data (Early Residents, haplogroup rings, places, added lettered markers)

Stored in the `map_entry` table and changed only through the connector's approval queue (`save_map_entries`,
`remove_map_entries`; `list_map_entries` reads). data.js writes them as `MAPRES`, `MAPHG`, `MAPPLACES`; an added
lettered marker (kind `letter`) joins `R` and `LBL`. Never load this data through code.

- `approved-map-data.json`: the 43 residents, 7 haplogroup assignments and the Ponds place Michelle approved (18-19 Dec 2026).
- `build_load.js`: makes the `save_map_entries` arguments from it, in the page's shape (`node tools/mapdata/build_load.js`).
- `match_check.js`: compares a served data.js (or any file defining the map data) with the approved file; prints MATCH.
- `rodolphus-kent-1800.json`: marker O (kind letter) and the proposed record fields for Rodolphus Kent to John Old,
  30 Apr 1800 (recited in the 1803 John Old to James Lyle mortgage). Both wait for Michelle's approval in the queue.
