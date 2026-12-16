// Name Index rows: parity and review-batch checks on the real page (Chromium). Usage:
//   node tools/names/test_rows.js <fallback-dir> <initial-dir> <batch-dir>   (folders from mkdirs.sh)
// Exit code 1 if any check fails. Prints a JSON report of what was checked.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [fb,ini,bat]=process.argv.slice(2);
function serve(root){return new Promise(res=>{const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];let f=path.join(root,u==='/names'||u==='/'?'names.html':u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.svg')?'image/svg+xml':'text/html'});r.end(b)})}).listen(0,()=>res(s))})}
const KEYS=['rid','k','tab','a','y','t','dt','x','pl','so','role','fs','basis','src','q','uk','fo'];
async function load(b,dir){const s=await serve(dir);const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:'+s.address().port+'/names');await p.waitForTimeout(2500);return {p,s,errs}}
const grab=p=>p.evaluate(K=>({rowsMode:IDX.rowsMode,missing:IDX.missing.length,n:IDX.length,refs:IDX.reduce((n,e)=>n+e.refs.length,0),html:document.getElementById('idxlist').innerHTML,az:document.getElementById('azbar').innerHTML,
  entries:IDX.map(e=>({label:e.label,sk:e.sk,g:e.g,sp:[...e.sp],wife:!!e.wife,widow:!!e.widow,unc:!!e.unc,rq:(e.rq||[]).map(x=>[x.s,x.k,x.n]),refs:e.refs.map(r=>{const o={};K.forEach(k=>{if(r[k]!==undefined&&r[k]!=='')o[k]=r[k]});return o})}))}),KEYS);
(async()=>{const b=await chromium.launch();const rep={checks:[]};let bad=0;
 const ck=(name,ok,detail)=>{rep.checks.push({name,ok,detail});if(!ok)bad++};
 const A=await load(b,fb),B=await load(b,ini),C=await load(b,bat);
 const a=await grab(A.p),i=await grab(B.p),c=await grab(C.p);
 ck('fallback page is in list mode',a.rowsMode===false);ck('initial rows page is in rows mode',i.rowsMode===true&&c.rowsMode===true);
 ck('no row is missing its record',i.missing===0&&c.missing===0,{initial:i.missing,batch:c.missing});
 ck('initial rows: same entries, lines, rendered HTML and A-Z bar as the list-built index',JSON.stringify(a.entries)===JSON.stringify(i.entries)&&a.html===i.html&&a.az===i.az,{entries:i.n,lines:i.refs});
 ck('batch: same number of entries and lines',a.n===c.n&&a.refs===c.refs,{entries:c.n,lines:c.refs});
 // exactly the expected differences
 const diffs=[];c.entries.forEach((e,ix)=>{const o=a.entries[ix];if(o.label!==e.label){diffs.push(['label',o.label,e.label]);return}e.refs.forEach((r,j)=>{const q=o.refs[j];const ch=[...new Set([...Object.keys(r),...Object.keys(q)])].filter(k=>JSON.stringify(r[k])!==JSON.stringify(q[k]));if(ch.length)diffs.push([e.label,(r.rid||'').slice(0,10),ch.sort().join('+')])});['sp','rq','wife','widow','unc','sk','g'].forEach(k=>{if(JSON.stringify(e[k])!==JSON.stringify(o[k]))diffs.push([e.label,'entry',k])})});
 const count=f=>diffs.filter(f).length;
 ck('batch changes: 3 role labels (2 devisee, 1 allottee)',count(d=>/role/.test(d[2]))===3,diffs.filter(d=>/role/.test(d[2])));
 ck('batch changes: 8 workbook lines marked as research references',count(d=>d[2]==='basis+src')===8);
 ck('batch changes: alias wording on the 10 May 1807 deed shown as from another record, not as written',count(d=>/fo/.test(d[2])&&/fs/.test(d[2]))===1,diffs.filter(d=>/fo/.test(d[2])));
 ck('batch changes: Swine Field note text only',count(d=>/^(dt|k|pl|so|t|uk|x|rid|tab|y|a)/.test(d[2])&&d[0]==='Kent, Simon')>=1,diffs.filter(d=>d[0]==='Kent, Simon'));
 ck('batch changes: nothing else',diffs.length===3+8+diffs.filter(d=>d[0]==='Kent, Simon').length,diffs.length);
 const ev=await C.p.evaluate(()=>{const norm=t=>String(t).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ');const bad=[];
   NAMEROWS.forEach(w=>{if(w.t&&w.b!=='o'&&w.r){const ref=IDX.reg[w.r];if(!ref||!norm(ref.t).includes(norm(w.t)))bad.push([w.r,w.t])}});
   const refsOther=IDX.flatMap(e=>e.refs.filter(r=>r.basis==='other').map(r=>[e.label,r.src.n]));
   const swine=IDX.find(e=>e.label==='Kent, Simon').refs.filter(r=>r.uk==='swine');
   const html=document.getElementById('idxlist').innerHTML;
   return {quotesNotInRecord:bad,otherLines:refsOther,swineLines:swine.length,swineRid:swine[0]&&swine[0].rid,swineText:SWINE,hasAllottee:/Allottee:/.test(html),hasDevisee:(html.match(/Devisee or legatee:/g)||[]).length,hasRef:(html.match(/Research reference<\/b> \(compiler's workbook list\)/g)||[]).length,hasSeen:(html.match(/Underlying record not seen\./g)||[]).length}});
 ck('quoted words are in the record text',ev.quotesNotInRecord.length===0,ev.quotesNotInRecord);
 ck('8 research-reference lines, each marked "Underlying record not seen."',ev.otherLines.length===8&&ev.otherLines.every(x=>x[1]==='Underlying record not seen.')&&ev.hasRef===8&&ev.hasSeen===8,ev);
 ck('Swine Field note tied to the 1766 record, with the approved wording',ev.swineLines===1&&ev.swineRid==='s3583dee9bb96fa7f'&&ev.swineText==='Swine Field, Essex County: the place named in NJ Supreme Court No. 29971, Parker v. Simon Kent (1766–1770). The position on the map is approximate.',{rid:ev.swineRid,text:ev.swineText});
 ck('labels shown: Allottee x1, Devisee or legatee x2',ev.hasAllottee&&ev.hasDevisee===2,ev.hasDevisee);
 // interaction: search, open a record, keyboard
 await C.p.fill('#idxq','Anna');await C.p.waitForTimeout(300);
 const sr=await C.p.evaluate(()=>({n:document.getElementById('idxn').textContent,al:/Allottee:/.test(document.getElementById('idxlist').innerHTML)}));
 ck('search "Anna" finds the entry and shows Allottee',sr.al,sr);
 await C.p.fill('#idxq','');await C.p.waitForTimeout(200);
 await C.p.fill('#idxq','Rhoda');await C.p.waitForTimeout(300);
 const rs=await C.p.evaluate(()=>({det:document.querySelectorAll('#idxlist details').length,txt:document.getElementById('idxlist').textContent.includes('Underlying record not seen.')}));
 ck('search "Rhoda" finds the research reference',rs.det>=1&&rs.txt,rs);
 await C.p.fill('#idxq','Simon');await C.p.waitForTimeout(300);
 const sw=await C.p.evaluate(()=>{const b=[...document.querySelectorAll('#idxlist li')].find(l=>l.textContent.includes('Swine Field, Essex County'));return b?{rid:b.querySelector('button.go').dataset.rid,tab:b.querySelector('button.go').dataset.tab}:null});
 ck('Swine Field line opens the 1766 record',sw&&sw.rid==='s3583dee9bb96fa7f',sw);
 // keyboard: summary toggles with Enter
 await C.p.fill('#idxq','Anna');await C.p.waitForTimeout(300);
 const kb=await C.p.evaluate(async()=>{const s=document.querySelector('#idxlist details summary');s.focus();return document.activeElement===s});
 ck('entries are reachable by keyboard (summary takes focus)',kb);
 // coverage report (not a failure): records with a Kent spelling in their text and no name row
 const cov=await C.p.evaluate(()=>{const used=new Set(NAMEROWS.map(r=>r.r));const out=[];Object.keys(IDX.reg).forEach(id=>{const r=IDX.reg[id];if(/\b(Kent|Kint|Kindt|Kintt)\b/.test(String(r.t))&&!used.has(id))out.push(id)});return {records:Object.keys(IDX.reg).length,withRows:used.size,spellingNoRow:out.length,ids:out.slice(0,60)}});
 rep.coverage=cov;
 ck('no page errors',[A,B,C].every(x=>x.errs.length===0),[A,B,C].map(x=>x.errs));
 rep.diffs=diffs;await b.close();[A,B,C].forEach(x=>x.s.close());
 console.log(JSON.stringify(rep,null,1));console.log(bad?`FAILED ${bad}`:`ALL ${rep.checks.length} CHECKS PASSED`);process.exit(bad?1:0)})();
