// Builds tools/preview_data.js (PREVIEW ONLY, never the live site) from essex-markers-s-v.json: adds the proposed markers
// to this page's in-memory copy of R, LBL and MAPHG, exactly as data.js writes them once approved in the queue.
const fs=require('fs');const A=JSON.parse(fs.readFileSync(__dirname+'/'+(process.argv[2]||'essex-markers-s-v.json'),'utf8'));
let o='/* PREVIEW ONLY (never on the live site): the proposed markers named in the JSON file given as argument (default S-V), as data.js writes them once approved in the\n   approval queue. Nothing here is saved. The live data (52 map entries, 1,116 records) is read unchanged. */\n';
for(const e of A.entries){
  if(e.kind==='letter'){const x={...e.entry},lab=x.lab;delete x.lab;x.items=[];
    o+='R.push('+JSON.stringify(x)+');\nLBL['+JSON.stringify(e.key)+']='+JSON.stringify(lab)+';\n'}
  else if(e.kind==='haplogroup')o+='MAPHG['+JSON.stringify(e.key)+']='+JSON.stringify(e.entry.c)+';\n'}
fs.writeFileSync(__dirname+'/../preview_data.js',o);
