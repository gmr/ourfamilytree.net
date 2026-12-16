// Proposed batch 2 (A4, 46-record review, secondary-source marks) on the real page: only the intended lines change. Usage:
//   node tools/names/test_batch2.js <batch1-dir> <batch2-dir>   (folders from mkdirs.sh)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [d1,d2]=process.argv.slice(2);
function serve(root,port){return new Promise(res=>{const s=http.createServer((q,r)=>{let f=path.join(root,q.url.split('?')[0]==='/names'?'names.html':q.url.split('?')[0]);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(b)})}).listen(port,()=>res(s))})}
const grab=p=>p.evaluate(()=>({n:IDX.length,missing:IDX.missing.length,lines:IDX.flatMap(e=>e.refs.map(r=>({e:e.label,rid:r.rid,uk:r.uk||'',role:r.role||'',q:r.q||'',ss:r.ss?r.ss.k:'',basis:r.basis||''}))),
  quotesBad:NAMEROWS.filter(w=>w.t&&w.b!=='o'&&w.r).filter(w=>{const norm=t=>String(t).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ');const ref=IDX.reg[w.r];return !ref||!norm(ref.t).includes(norm(w.t))}).map(w=>[w.r,w.t])}));
(async()=>{const b=await chromium.launch();const out={checks:[]};let bad=0;const ck=(n,ok,d)=>{out.checks.push({n,ok,d});if(!ok)bad++};
 const s1=await serve(d1,8811),s2=await serve(d2,8812);const errs=[];
 const p1=await b.newPage(),p2=await b.newPage();[p1,p2].forEach(p=>p.on('pageerror',e=>errs.push(e.message)));
 await p1.goto('http://localhost:8811/names');await p2.goto('http://localhost:8812/names');await p1.waitForTimeout(2500);await p2.waitForTimeout(2500);
 const a=await grab(p1),c=await grab(p2);
 ck('no row is missing its record',a.missing===0&&c.missing===0);
 ck('every quotation is in its record',c.quotesBad.length===0,c.quotesBad);
 ck('fifteen new lines (2 on A4, 1 executor, 2 on the 1810 dower release, 2 heirs, 1 chain bearer, 6 baptism and marriage, 1 tax line)',c.lines.length===a.lines.length+15,[a.lines.length,c.lines.length]);
 ck('23 lines carry a secondary-source mark',c.lines.filter(l=>l.ss).length===23,c.lines.filter(l=>l.ss).length);
 const roles={};c.lines.filter(l=>l.role).forEach(l=>roles[l.role]=(roles[l.role]||0)+1);const roles1={};a.lines.filter(l=>l.role).forEach(l=>roles1[l.role]=(roles1[l.role]||0)+1);
 out.roles_before=roles1;out.roles_after=roles;
 const html=await p2.evaluate(()=>{document.getElementById('idxq').value='Agnes';renderIdx();return document.getElementById('idxlist').textContent});
 ck('Agnes: A4 shows the research reference with its citations',/Research reference \(documented in other records\)/.test(html)&&/O 187/.test(html)&&/Former lot holder/.test(html));
 const h2=await p2.evaluate(()=>{document.getElementById('idxq').value='Helmer';renderIdx();return document.getElementById('idxlist').textContent});
 ck('Helmer: A4 shows Former owner',/Former owner:[^]*Helmer Kent Sr\. plantation/.test(h2));
 const h3=await p2.evaluate(()=>{document.getElementById('idxq').value='Lemuel';renderIdx();return document.getElementById('idxlist').textContent});
 ck('Lemuel (Find a Grave) line says Secondary source',/Secondary source \(Find a Grave\)/.test(h3));
 const h4=await p2.evaluate(()=>{const t=[];['Administrator:','Chain bearer:','Remainderman:','Executor:','Heir:'].forEach(l=>t.push([l,(document.getElementById('idxlist').innerHTML.match(new RegExp(l,'g'))||[]).length]));return t});
 const all4=await p2.evaluate(()=>{document.getElementById('idxq').value='';renderIdx();const h=document.getElementById('idxlist').innerHTML;return {adm:(h.match(/Administrator:/g)||[]).length,chain:(h.match(/Chain bearer:/g)||[]).length,rem:(h.match(/Remainderman:/g)||[]).length,exe:(h.match(/Executor:/g)||[]).length,heir:(h.match(/Heir:/g)||[]).length,maria:/Maria \[Kint\]/.test(h),helmer:/Helmer \[Kent\]/.test(h),from:(h.match(/From another record|Research reference<\/b> \(documented in another record\)/g)||[]).length}});
 ck('new labels shown: 2 administrators, 1 chain bearer, 1 remainderman, 3 executors, 6 heirs (4 + 2)',all4.adm===2&&all4.chain===1&&all4.rem===1&&all4.exe===3&&all4.heir===6,all4);
 ck('children named only by the parents: Maria [Kint] and Helmer [Kent] with their evidence',all4.maria&&all4.helmer,all4);
 ck('no page errors',errs.length===0,errs);
 console.log(JSON.stringify(out,null,1));console.log(bad?`FAILED ${bad}`:`ALL ${out.checks.length} CHECKS PASSED`);await b.close();s1.close();s2.close();process.exit(bad?1:0)})();
