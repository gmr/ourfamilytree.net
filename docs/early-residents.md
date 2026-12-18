# Early Residents and Known Haplogroups: how the real data would be loaded

Status: private preview only (18 Dec 2026). Nothing here is published, and no resident or lineage is assigned in code.

The map code (`frontend/app.js`, end of file) reads two plain objects. In the preview they hold clearly labelled
demonstration data from `tools/preview_extra.js`, which is never part of the live site. On the live site both are
empty, so the Early Residents layer lists nobody and no haplogroup ring is drawn.

```
window.OFT_RES = [{ id, n, by, lv, lat, lon, tk, ck, hg, src, rids }]
  id    unique id of this documented residence (one entry per person per documented residence)
  n     the person's name as the record gives it
  by    earliest year of the documentation; an entry is ignored unless by < 1800
  lv    'place' (a particular place; lat, lon) | 'twp' (old-township key in tk) | 'cty' (county label in ck)
  hg    optional 'R' | 'EA' | 'EB' | 'O', only when Michelle has assigned it
  src   short source wording shown in the panel
  rids  record ids (UUIDs) that establish the residence; they feed "Open the full list"
window.OFT_HG  = { 'm:<property letter>': code, 'r:<resident id>': code }
```

Loading the real inventory (a decision for Michelle, not built): the inventory and the assignments are data, so they go in
through the OurFamilyTree connector and the approval queue, never through code. That needs a new dataset (one row per
residence, linked to existing record ids) written into `/data.js` like `RID`. Until then the preview can read a file of
the same shape, after Michelle approves the inventory from Duet.
