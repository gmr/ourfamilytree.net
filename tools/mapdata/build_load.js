// Builds the connector load file (save_map_entries arguments) from approved-map-data.json, in the page's shape.
// Usage: node tools/mapdata/build_load.js > /tmp/load.json   (Michelle approved the data 18-19 Dec 2026; data only
// reaches the live site through the approval queue, never through code)
const fs=require('fs');const A=JSON.parse(fs.readFileSync(__dirname+'/approved-map-data.json','utf8'));
const KEYS=['no','n','pl','cls','yr','lv','mk','rids','tk','ck','lab','lat','lon','approx','html'];
const entries=[];
for(const e of A.residents){const q={...e,cls:'R',rids:e.record_ids};if(e.note_html)q.html=e.note_html;
  const o={};for(const k of KEYS)if(q[k]!==undefined&&q[k]!==null&&q[k]!=='')o[k]=q[k];if(!o.rids)o.rids=[];
  entries.push({kind:'resident',key:e.no,entry:o})}
for(const p of A.places)entries.push({kind:'place',key:p.n.toLowerCase().replace(/[^a-z0-9]+/g,'-'),entry:{n:p.n,lat:p.lat,lon:p.lon,approx:!!p.approx,html:p.html}});
for(const h of A.haplogroups)entries.push({kind:'haplogroup',key:h.target,entry:{c:h.code}});
process.stdout.write(JSON.stringify({batch:'Approved map data (Early Residents, haplogroups, Ponds)',entries},null,1)+'\n');
