// Compare the map data a site serves with approved-map-data.json: residents, record links, haplogroups, places.
// Usage: node match_check.js <file>   (a data.js that defines MAPRES / MAPHG / MAPPLACES, or a file setting OFT_RES / OFT_HG / OFT_PLACES)
const fs=require('fs'),vm=require('vm');
const A=JSON.parse(fs.readFileSync(__dirname+'/approved-map-data.json','utf8'));
const src=fs.readFileSync(process.argv[2],'utf8');
const ctx={window:{},document:{createElement:()=>({style:{},addEventListener(){}}),body:{appendChild(){}}}};ctx.window=ctx;vm.createContext(ctx);
try{vm.runInContext(src.replace(/\bconst\s+/g,'var '),ctx)}catch(e){}
const R=ctx.OFT_RES||ctx.MAPRES||[],H=ctx.OFT_HG||ctx.MAPHG||{},P=ctx.OFT_PLACES||ctx.MAPPLACES||[];let bad=0;const say=(ok,m)=>{if(!ok)bad++;console.log((ok?'ok   ':'DIFF ')+m)};
const by=new Map();R.forEach(q=>by.set(q.no,(by.get(q.no)||0)+1));
const dup=[...by].filter(([,n])=>n>1).map(([k])=>k);say(!dup.length,`duplicates: ${dup.join(' ')||'none'}`);
const miss=A.residents.filter(e=>!by.has(e.no)).map(e=>e.no);say(!miss.length,`residents missing: ${miss.join(' ')||'none'}`);
const extra=R.filter(q=>!A.residents.some(e=>e.no===q.no)).map(q=>q.no);say(!extra.length,`residents not approved: ${extra.join(' ')||'none'}`);
const ch=[];A.residents.forEach(e=>{const q=R.find(x=>x.no===e.no);if(!q)return;for(const k of ['n','pl','yr','lv','tk','ck','mk','lat','lon','lab'])if((e[k]??'')!==(q[k]??''))ch.push(e.no+'.'+k);
  if(JSON.stringify(e.record_ids)!==JSON.stringify(q.rids||[]))ch.push(e.no+'.records')});say(!ch.length,`changed fields: ${ch.join(' ')||'none'}`);
say(R.length===A.counts.residents,`resident count ${R.length} (approved ${A.counts.residents})`);
const hk=Object.keys(H);const hd=A.haplogroups.filter(h=>H[h.target]!==h.code).map(h=>h.target).concat(hk.filter(k=>!A.haplogroups.some(h=>h.target===k)));say(!hd.length,`haplogroups ${hk.length} (approved ${A.counts.haplogroup_assignments}); differences: ${hd.join(' ')||'none'}`);
const pd=A.places.filter(p=>!P.some(q=>q.n===p.n&&q.lat===p.lat&&q.lon===p.lon));say(!pd.length&&P.length===A.places.length,`places ${P.length} (approved ${A.counts.places})`);
console.log(bad?`${bad} difference(s)`:'MATCH: the served map data equals the approved data');process.exit(bad?1:0);
