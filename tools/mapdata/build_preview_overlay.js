// Builds tools/preview_data.js (PREVIEW ONLY, never the live site) from a map-data JSON file (argument; default essex-markers-s-v.json):
// adds the proposed letters to this page's in-memory copy of R and LBL, or replaces the fields of a letter the live data already has
// (for example a revised note), and sets MAPHG, exactly as data.js writes them once approved in the queue.
const fs=require('fs');const A=JSON.parse(fs.readFileSync(__dirname+'/'+(process.argv[2]||'essex-markers-s-v.json'),'utf8'));
let o='/* PREVIEW ONLY (never on the live site): the proposed map entries from the JSON file given as argument, as data.js writes them once approved in the\n   approval queue. Nothing here is saved. The live data is read unchanged. */\n';
for(const e of A.entries){
  if(e.kind==='letter'){const x={...e.entry},lab=x.lab;delete x.lab;
    o+='{const x='+JSON.stringify(x)+';const i=R.findIndex(r=>r.k===x.k);if(i<0){x.items=[];R.push(x)}else Object.assign(R[i],x)}\nLBL['+JSON.stringify(e.key)+']='+JSON.stringify(lab)+';\n'}
  else if(e.kind==='resident')o+='{const x='+JSON.stringify(e.entry)+';const A=window.OFT_RES||(window.OFT_RES=(typeof MAPRES!=="undefined"?MAPRES:[]));const i=A.findIndex(r=>r.no===x.no);if(i<0)A.push(x);else A[i]=x}\n';
  else if(e.kind==='haplogroup')o+='MAPHG['+JSON.stringify(e.key)+']='+JSON.stringify(e.entry.c)+';\n'}
fs.writeFileSync(__dirname+'/../preview_data.js',o);
