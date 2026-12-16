// node gen.js dir out.json -> flatten the page's current (list-built) index into name rows
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2],out=process.argv[3];
const srv=http.createServer((q,s)=>{let u=q.url.split('?')[0];let f=path.join(root,u==='/names'?'names.html':u);fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});s.end(b)})}).listen(0);
(async()=>{await new Promise(r=>srv.on('listening',r));const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://localhost:'+srv.address().port+'/names');await p.waitForTimeout(2500);
const rows=await p.evaluate(()=>{const rows=[];IDX.forEach(e=>{const kind=e.unc?'u':e.wife?'w':'n';
 const sp=[...e.sp];let first=true;
 e.refs.forEach(r=>{const w={};
  if(r.rid)w.r=r.rid;
  if(kind==='n'){if(e.label!=='Kent, '+e.g)throw new Error('label '+e.label+' g '+e.g);w.g=e.g}
  else if(kind==='w'){w.w=e.widow?2:1;w.h=e.label;w.s=e.sk;w.g=e.g}
  else{w.u=1;w.h=e.label;w.g=e.g}
  if(first&&!(sp.length===1&&sp[0]==='Kent')){w.sp=sp}
  first=false;
  if(r.role)w.p=r.role;if(r.fs)w.f=r.fs;
  const q=IDX.rqOf(e,r);if(q)w.rq={s:q.s,k:q.k,n:q.n};
  if(!r.rid){w.k='note';w.id='swine';w.ov={k:r.k,tab:r.tab,y:r.y,t:r.t,dt:r.dt,x:r.x,pl:r.pl,so:r.so}}
  rows.push(w)})});return rows});
fs.writeFileSync(out,JSON.stringify(rows));console.log(rows.length,'rows;no-rid',rows.filter(r=>!r.r).length);await b.close();srv.close()})();
