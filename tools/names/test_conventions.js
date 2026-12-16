// Surname conventions and the three views (Name Index preview, 16 Dec 2026). Usage:
//   node tools/names/test_conventions.js <demo-dir> [screens-dir]   (demo-dir: mkdirs.sh with rows-initial + demonstration rows)
// The demonstration rows use example names on real record ids; they are for testing only and are never loaded into the data.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [dir,shots]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];const f=path.join(dir,u==='/names'||u==='/'?'names.html':u);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(b)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch();const rep={checks:[]};let bad=0;const ck=(n,ok,d)=>{rep.checks.push({n,ok,d});if(!ok)bad++};
 const p=await b.newPage({viewport:{width:1100,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:'+srv.address().port+'/names');await p.waitForTimeout(2500);
 const lab=()=>p.evaluate(()=>[...document.querySelectorAll('#idxlist summary .in')].map(x=>x.textContent));
 // default view = Kent & Variants: the new Kent entries show, other surnames and unknown surnames do not
 let l=await lab();
 ck('default view is Kent & Variants',await p.evaluate(()=>document.querySelector('#idxviews [data-v=k]').getAttribute('aria-pressed')==='true'));
 ck('four conventions shown as written',['Isaac Kent','Isaac [Kent]','Isaac [Kent?]'].every(x=>l.includes(x)),l.filter(x=>/^Isaac/.test(x)));
 ck('other surnames and unknown surnames are not in the Kent & Variants view',!l.includes('Isaac [-?-]')&&!l.includes('Hannah Kitchel')&&!l.includes('Zebulon [Brundage?]'));
 ck('names are bold without asterisks',await p.evaluate(()=>{const s=[...document.querySelectorAll('#idxlist summary .in')].filter(x=>/^Isaac /.test(x.textContent));return s.length>=3&&s.every(x=>x.querySelector('b'))&&!document.getElementById('idxlist').textContent.includes('*')}));
 // a search looks through All Names until a view is chosen
 await p.fill('#idxq','Isaac');await p.waitForTimeout(300);l=await lab();
 ck('search by given name finds every Isaac, including [-?-], before a view is chosen',['Isaac Kent','Isaac [Kent]','Isaac [Kent?]','Isaac [-?-]'].every(x=>l.includes(x)),l);
 await p.fill('#idxq','Kitchel');await p.waitForTimeout(300);l=await lab();ck('search by surname finds Hannah Kitchel',l.includes('Hannah Kitchel'),l);
 await p.fill('#idxq','Brundage');await p.waitForTimeout(300);l=await lab();ck('brackets and ? do not hide a name from search',l.includes('Zebulon [Brundage?]'),l);
 await p.fill('#idxq','');await p.waitForTimeout(200);
 // views
 await p.click('#idxviews [data-v=o]');await p.waitForTimeout(300);l=await lab();
 ck('Other Surnames view: Kitchel, Brundage and [-?-] only',l.length===3&&l.includes('Hannah Kitchel')&&l.includes('Zebulon [Brundage?]')&&l.includes('Isaac [-?-]'),l);
 const az=await p.evaluate(()=>[...document.querySelectorAll('#azbar a')].map(a=>a.textContent).join(''));
 ck('A-Z bar follows the view (H, I, Z)',az==='HIZ',az);
 const surn=await p.evaluate(()=>document.getElementById('idxlist').textContent);
 ck('surname evidence shown for supplied/probable/unknown surnames',/Surname probable but uncertain \(Demonstration\)/.test(surn)&&/Surname unknown or not established/.test(surn),surn.length);
 ck('role kept with an unknown surname (Witness)',/Witness:/.test(surn));
 await p.click('#idxviews [data-v=a]');await p.waitForTimeout(300);const n=await p.evaluate(()=>({a:document.querySelector('[data-v=a] .n').textContent,k:document.querySelector('[data-v=k] .n').textContent,o:document.querySelector('[data-v=o] .n').textContent,n:IDX.length}));
 ck('counts add up: All = Kent & Variants + Other',+n.a===+n.k+ +n.o&&+n.o===3&&+n.a===n.n,n);
 // links to records
 const go=await p.evaluate(()=>{const d=[...document.querySelectorAll('#idxlist details')].find(x=>x.querySelector('summary .in').textContent==='Hannah Kitchel');return d.querySelector('button.go').dataset.rid});
 ck('each line links to its record',go==='s3583dee9bb96fa7f',go);
 ck('keyboard: view buttons are buttons with pressed state',await p.evaluate(()=>[...document.querySelectorAll('#idxviews button')].every(b=>b.hasAttribute('aria-pressed'))));
 if(shots){await p.click('#idxviews [data-v=a]');await p.fill('#idxq','Isaac');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelectorAll('#idxlist details').forEach(d=>d.open=true));
  for(const [n,w,h] of [['desktop',1100,900],['tablet',820,1000],['phone',390,800]])for(const th of ['light','dark']){await p.setViewportSize({width:w,height:h});await p.emulateMedia({colorScheme:th});await p.waitForTimeout(200);const el=await p.$('#np-index');await el.screenshot({path:path.join(shots,`conventions-${n}-${th}.png`)})}}
 ck('no page errors',errs.length===0,errs);
 console.log(JSON.stringify(rep,null,1));console.log(bad?`FAILED ${bad}`:`ALL ${rep.checks.length} CHECKS PASSED`);await b.close();srv.close();process.exit(bad?1:0)})();
