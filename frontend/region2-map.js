
/* ---- The second research region: Upper Susquehanna & Southern Finger Lakes (plan approved by Michelle, 1 Dec 2026) ----
   A second map on the same page, switched with the two buttons above the map. Northern NJ & NY (the map above, #map)
   opens by default and is not changed in any way: this region is drawn in its own <svg id="map2">, from its own
   geometry (R2G in region2.js: present-day county outlines from the Census Bureau, rivers and lakes from the USGS
   National Hydrography Dataset), in the style of the 100% overview. Stage 1 has no historical lines and no record
   markers: a county's records are reached through its county (Records page, By Area), exactly as for the other
   counties with no townships drawn. The zoom buttons, keys, Ctrl/⌘ + scroll, pinch and drag work the same way here. */
const REGION2=(function(){
  if(typeof R2G==='undefined')return null;
  const svg1=document.getElementById('map'),mapbox=svg1&&svg1.parentNode,sw=document.getElementById('rgsw');
  if(!mapbox||!sw)return null;
  const s2=document.createElementNS(NS,'svg');s2.id='map2';s2.setAttribute('role','img');
  s2.setAttribute('aria-label','Map of the Upper Susquehanna and Southern Finger Lakes region: Bradford, Susquehanna and Tioga counties, Pennsylvania; Broome, Tioga, Tompkins, Chemung, Schuyler, Cortland, Cayuga, Seneca and Chenango counties, New York');
  s2.tabIndex=0;mapbox.appendChild(s2);
  const e2=(t,a,p)=>el(t,a,p||s2);
  /* projection: the region's own (its middle latitude), so its shapes are true to scale */
  const F=R2G.f,K=Math.cos((F.lat[0]+F.lat[1])/2*Math.PI/180),W=1000,S=W/((F.lon[1]-F.lon[0])*K),H=(F.lat[1]-F.lat[0])*S;
  const P2=(a,b)=>[(b-F.lon[0])*K*S,H-(a-F.lat[0])*S];
  const pth=pts=>'M'+pts.map(p=>P2(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join('L');
  const NAME=c=>MUN_CTY[c.k]||(c.n+' County');
  const on=()=>document.body.dataset.region==='susq';
  /* the starting view: the whole region, widened (never stretched) to the map box's shape */
  let base=null,vb=null;
  function baseBox(){const cw=s2.clientWidth||1000,ch=s2.clientHeight||900,a=cw/ch;let x=0,y=0,w=W,h=H;
    if(a>w/h){const nw=h*a;x-=(nw-w)/2;w=nw}else{const nh=w/a;y-=(nh-h)/2;h=nh}return[x,y,w,h]}
  const ZMAX=8,EDGE=.12;
  const clampW=w=>Math.max(base[2]/ZMAX,Math.min(base[2],w));
  function fit(x,y,w){const[bx,by,bw,bh]=base;w=clampW(w);if(w>=bw-.5)return null;const h=w*bh/bw,mx=w*EDGE,my=h*EDGE;
    return[Math.max(bx-mx,Math.min(bx+bw-w+mx,x)),Math.max(by-my,Math.min(by+bh-h+my,y)),w,h]}
  const lvl=document.getElementById('zlvl'),zin=document.getElementById('zin'),zout=document.getElementById('zout');
  /* k = map units per screen pixel, so text and lines keep one size on screen at every zoom */
  function render(v){s2.setAttribute('viewBox',v.map(n=>+n.toFixed(3)).join(' '));
    const k=v[2]/(s2.clientWidth||1000);s2.style.setProperty('--ok',k.toFixed(4));
    const z=base[2]/v[2];s2.classList.toggle('r2-near',z>=1.6);s2.classList.toggle('r2-far',z>=2.4);s2.classList.toggle('zoomed',!!vb);
    if(on()){lvl.textContent=Math.round(z*100)+'%';zout.disabled=!vb;zin.disabled=!!vb&&vb[2]<=base[2]/ZMAX+.01}}
  let animId=null;
  function animateTo(t,dur){if(animId)cancelAnimationFrame(animId);const f=s2.viewBox.baseVal,from=[f.x,f.y,f.width,f.height];let t0=0;
    const tick=ts=>{if(!t0)t0=ts;const q=Math.min(1,(ts-t0)/(dur||220)),e=1-Math.pow(1-q,3);render([0,1,2,3].map(i=>from[i]+(t[i]-from[i])*e));
      animId=q<1?requestAnimationFrame(tick):null};animId=requestAnimationFrame(tick)}
  function set(n,anim,dur){vb=fit(n[0],n[1],n[2]);if(anim===false){if(animId){cancelAnimationFrame(animId);animId=null}render(vb||base)}else animateTo(vb||base,dur)}
  function at(f,cx,cy,anim,dur){const[x,y,w]=vb||base,w2=clampW(w/f),r=w2/w;set([cx-(cx-x)*r,cy-(cy-y)*r,w2],anim,dur)}
  const mid=()=>{const[x,y,w,h]=vb||base;return[x+w/2,y+h/2]};
  function nudge(fx,fy){const[x,y,w,h]=vb||base;set([x+fx*w,y+fy*h,w],false)}
  function pt(cx,cy){const r=s2.getBoundingClientRect(),[x,y,w,h]=vb||base;return[x+(cx-r.left)/r.width*w,y+(cy-r.top)/r.height*h]}
  function atScreen(f,cx,cy,anim,dur){const r=s2.getBoundingClientRect(),f0=s2.viewBox.baseVal,fx=(cx-r.left)/r.width,fy=(cy-r.top)/r.height;
    const ax=f0.x+fx*f0.width,ay=f0.y+fy*f0.height,w2=clampW((vb||base)[2]/f),h2=w2*base[3]/base[2];set([ax-fx*w2,ay-fy*h2,w2],anim,dur)}

  /* ---- drawing ---- */
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function counts(){try{return SHELL.counts||{}}catch(e){return{}}}
  /* a label keeps one size on screen: placed at its map point, then scaled by --ok (map units per screen pixel) */
  function lab(x,y,cls,text,parent,rot){const g=e2('g',{class:'r2-lab '+cls},parent);
    g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(var(--ok,1))`+(rot?` rotate(${rot.toFixed(1)}deg)`:'');
    if(text!=null){const t=e2('text',{x:0,y:0,'text-anchor':'middle'},g);t.textContent=text}return g}
  function draw(){s2.innerHTML='';base=baseBox();const g=e2('g',{class:'r2'});
    e2('rect',{x:-3*W,y:-3*H,width:7*W,height:7*H,class:'r2-water'},g);
    const lands=e2('g',{},g),cnt=counts();
    R2G.c.forEach(c=>{const p=e2('path',{d:c.r.map(r=>pth(r)+'Z').join(''),class:'r2-c'+(c.o?' r2-ours':'')},lands);
      if(c.o){p.dataset.k=c.k;const t=e2('title',{},p);t.textContent=NAME(c)+' (present-day outline): show the records'}});
    R2G.lk.forEach(l=>e2('path',{d:l.r.map(r=>pth(r)+'Z').join(''),class:'r2-lake'},g));
    /* lines about 1830 (frontend/region2-lines.js, tools/region2_lines.py): town and township lines dotted, county lines
       dashed, both in the township colour; names of the 1830 towns and townships appear only when zoomed well in */
    if(typeof R2L!=='undefined'){const h=e2('g',{class:'r2-1830'},g);
      R2L.t.forEach(p=>e2('path',{d:pth(p),class:'r2-tl'},h));R2L.c.forEach(p=>e2('path',{d:pth(p),class:'r2-cl'},h))}
    R2G.rv.forEach(r=>r.p.forEach(p=>e2('path',{d:pth(p),class:'r2-riv r2-w'+r.w},g)));
    R2G.sl.forEach(p=>e2('path',{d:pth(p),class:'r2-state'},g));
    /* river and lake names appear once the map is zoomed in, where there is room for them */
    const nm=e2('g',{class:'r2-names'},g);
    R2G.rv.forEach(r=>{if(!r.la||r.w<2)return;const[x,y]=P2(r.la[0],r.la[1]),a=P2(r.la[2],r.la[3]),b=P2(r.la[4],r.la[5]);
      let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;lab(x,y,'r2-rivl',r.n,nm,ang)});
    R2G.lk.forEach(l=>{if(l.a<.004)return;const[x,y]=P2(l.l[0],l.l[1]);lab(x,y,'r2-lakel',l.n,nm)});
    /* 1830 county names in the township colour, just below where the present-day names (grey) sit */
    if(typeof R2L!=='undefined'&&R2L.k){const kn=e2('g',{class:'r2-knames'},g);R2L.k.forEach(([a,b,t])=>{const[x,y]=P2(a,b);
      const q=lab(x,y,'r2-kn',null,kn),tx=e2('text',{x:0,y:19,'text-anchor':'middle'},q);tx.textContent=t.toUpperCase()+' 1830';
      const ti=e2('title',{},q);ti.textContent=t.replace(' Co.',' County')+' about 1830'})}
    if(typeof R2L!=='undefined'){const tn=e2('g',{class:'r2-tnames'},g);R2L.n.forEach(([a,b,t,c])=>{const[x,y]=P2(a,b);
      const q=lab(x,y,'r2-tn',t,tn);const ti=e2('title',{},q);ti.textContent=t+', '+c.replace(/ \((PA|NY)\)$/,'')+' County, about 1830'})}
    [[42.06,-77.42,'NEW YORK'],[41.94,-77.42,'PENNSYLVANIA']].forEach(([a,b,t])=>{const[x,y]=P2(a,b);lab(x,y,'r2-st',t,g)});
    /* county names: the region's counties are buttons, with their record count once records are filed there */
    R2G.c.forEach(c=>{const[x,y]=P2(c.l[0],c.l[1]);
      if(!c.o){if(x<15||x>W-15||y<15||y>H-10)return;lab(x,y,'r2-other',c.n+(c.s==='PA'?', Pa.':''),g);return}
      const n=cnt['c:'+c.k]||0,b=lab(x,y,'r2-cty',null,g);b.setAttribute('tabindex','0');b.setAttribute('role','button');b.dataset.k=c.k;
      b.setAttribute('aria-label',`${NAME(c)}: ${n?n+' record'+(n>1?'s':''):'no records yet'}. Show the records`);
      const t=e2('text',{x:0,y:5,class:'r2-cn','text-anchor':'middle'},b);t.textContent=c.n;
      if(n){const w=String(n).length*7+12;e2('rect',{x:-w/2,y:11,width:w,height:17,rx:8.5,class:'r2-n'},b);
        const nt=e2('text',{x:0,y:23.5,class:'r2-nt','text-anchor':'middle'},b);nt.textContent=n}});
    render(vb||base)}
  /* a county: its records on the Records page (By Area), as for the other counties without townships drawn */
  function goCounty(k){const c=R2G.c.find(x=>x.k===k);if(!c)return;const n=counts()['c:'+k]||0,name=NAME(c);
    if(!n){popShow(name,`<p>No records are filed under ${esc(name)} yet. Records added to this county will be counted here and listed on the Records page.</p>`,null);
      /* nothing to open: only the window's own Close button is shown, and the other comes back once it closes */
      const go=document.getElementById('popgo'),pop=document.getElementById('pop');go.hidden=true;
      const mo=new MutationObserver(()=>{if(pop.hidden){go.hidden=false;mo.disconnect()}});mo.observe(pop,{attributes:true,attributeFilter:['hidden']});return}
    try{if(typeof cActive==='function'&&!cActive(k)){if(c.s==='NY')nyOn.add(k);else XON.add(k);SHELL.geoChanged();SHELL.refresh()}
      SHELL.recBrowse='year';SHELL.go('records','',true);requestAnimationFrame(()=>{const t=document.getElementById('cosec-'+k);if(t)t.scrollIntoView({block:'start'})})}catch(e){}}

  /* ---- pointer, wheel, keys (the same gestures as the map above) ---- */
  let drag=null,moved=false,pinch=null;const pts=new Map();
  let zt=0;const zm=document.getElementById('zmsg'),mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
  function hint(t){if(!zm)return;zm.textContent=t;zm.classList.add('on');clearTimeout(zt);zt=setTimeout(()=>zm.classList.remove('on'),1500)}
  s2.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)){hint(mac?'Hold ⌘ and scroll, or pinch, to zoom the map':'Hold Ctrl and scroll to zoom the map');return}
    e.preventDefault();const k=e.deltaMode?0.05:(e.ctrlKey&&Math.abs(e.deltaY)<40?0.01:0.0018);atScreen(Math.exp(-e.deltaY*k),e.clientX,e.clientY,true,160)},{passive:false});
  s2.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
  s2.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')pts.forEach((q,id)=>{if(q.pointerType===e.pointerType&&id!==e.pointerId)pts.delete(id)});
    pts.set(e.pointerId,e);
    if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};drag=null;return}
    drag={x:e.clientX,y:e.clientY,vb:(vb||base).slice(),id:e.pointerId,th:e.pointerType==='touch'?10:5};moved=false});
  s2.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);
    if(pinch&&pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),m=pt((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
      if(pinch.d>0)at(d/pinch.d,m[0],m[1],false);pinch.d=d;moved=true;return}
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<drag.th)return;
    if(!moved){moved=true;try{s2.setPointerCapture(e.pointerId)}catch(_){}s2.classList.add('grabbing')}
    const r=s2.getBoundingClientRect(),[x,y,w,h]=drag.vb;set([x-dx/r.width*w,y-dy/r.height*h,w],false)});
  const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(drag&&drag.id===e.pointerId){drag=null;s2.classList.remove('grabbing')}
    if(e.type==='pointercancel'&&e.pointerType==='touch'&&!vb&&!pts.size&&on())hint('Use two fingers to zoom the map')};
  s2.addEventListener('pointerup',end);s2.addEventListener('pointercancel',end);addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  addEventListener('blur',()=>{pts.clear();pinch=null;drag=null;s2.classList.remove('grabbing')});
  s2.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false;return}
    const t=e.target.closest&&e.target.closest('[data-k]');if(t&&e.detail<2)goCounty(t.dataset.k)},true);
  s2.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('[data-k]'))return;e.preventDefault();atScreen(2,e.clientX,e.clientY,true,240)});
  s2.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('g.r2-cty');
    if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();goCounty(t.dataset.k);return}
    const m={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];
    if(m){e.preventDefault();nudge(...m)}else if(e.key==='+'||e.key==='='){at(1.5,...mid(),true,240)}else if(e.key==='-'){at(1/1.5,...mid(),true,240)}});
  /* the map controls: while this region is shown they act on it; otherwise they do what they always did */
  const wrap=(id,fn)=>{const b=document.getElementById(id);if(!b)return;const old=b.onclick;b.onclick=function(e){if(on()){fn();return}if(old)return old.call(this,e)}};
  wrap('zin',()=>at(1.5,...mid(),true,240));wrap('zout',()=>at(1/1.5,...mid(),true,240));wrap('zreset',()=>{vb=null;animateTo(base,280)});
  wrap('pl',()=>nudge(-.25,0));wrap('pr',()=>nudge(.25,0));wrap('pu',()=>nudge(0,-.25));wrap('pd',()=>nudge(0,.25));

  /* ---- the small locator map beside the switch: where each region lies (NJ, NY, PA, CT) ---- */
  const loc=document.getElementById('rgloc'),LB=[];
  if(loc&&R2G.loc){const L0=-80.6,L1=-71.7,A0=39.6,A1=45.1,k=Math.cos(42.3*Math.PI/180),sc=Math.min(64/((L1-L0)*k),48/(A1-A0));
    const Q=(a,b)=>[((b-L0)*k*sc).toFixed(1),(48-(a-A0)*sc).toFixed(1)];
    Object.values(R2G.loc).forEach(rs=>rs.forEach(r=>el('path',{d:'M'+r.map(p=>Q(p[0],p[1]).join(',')).join('L')+'Z',class:'lst'},loc)));
    const bx=(la,lo,r)=>{const[x0,y1]=Q(la[0],lo[0]),[x1,y0]=Q(la[1],lo[1]);LB.push([r,el('rect',{x:x0,y:y0,width:(x1-x0).toFixed(1),height:(y1-y0).toFixed(1),class:'lbx'},loc)])};
    if(typeof OVBOX!=='undefined')bx(OVBOX.lat,OVBOX.lon,'nj');bx(F.lat,F.lon,'susq')}
  /* ---- the switch ---- */
  const ttl=document.getElementById('mapttl'),sub=document.querySelector('#mapsec .mapsub');
  const T1={t:ttl?ttl.textContent:'',s:sub?sub.textContent:''};
  const T2={t:'Upper Susquehanna & Southern Finger Lakes',s:'Select a county to see its records.'};
  function show(r,user){const two=r==='susq';
    if(two&&typeof tfCur!=='undefined'&&tfCur){const c=document.getElementById('tfclose');if(c)c.click()}
    if(two)document.body.dataset.region='susq';else delete document.body.dataset.region;
    sw.querySelectorAll('button[data-r]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.r===r)));
    LB.forEach(([k,e])=>e.classList.toggle('on',k===r));
    if(ttl)ttl.textContent=two?T2.t:T1.t;if(sub)sub.textContent=two?T2.s:T1.s;
    if(two){draw()}else{/* the map above: its own zoom readout and buttons again */try{window.dispatchEvent(new Event('resize'))}catch(e){}
      if(typeof Z!=='undefined'&&Z&&Z.sync)Z.sync()}
    if(user){try{const q=new URLSearchParams(location.search);if(two)q.set('region','susq');else q.delete('region');const s=q.toString();
      history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}}}
  sw.addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(b&&b.getAttribute('aria-pressed')!=='true')show(b.dataset.r,true)});
  /* redraw when the map box changes shape (window size, filters shown or hidden) */
  let lastA=0;try{new ResizeObserver(()=>{if(!on())return;const w=s2.clientWidth,h=s2.clientHeight,a=h?w/h:0;if(!a)return;
    if(Math.abs(a-lastA)>.01){lastA=a;const keep=vb;draw();if(keep){vb=fit(keep[0],keep[1],keep[2]);render(vb||base)}}else render(vb||base)}).observe(s2)}catch(e){}
  /* the record counts appear once the Records page has been built */
  let tries=0;(function wait(){const c=counts();if(Object.keys(c).length||tries++>40){if(on())draw();return}setTimeout(wait,250)})();
  if(on())show('susq',false);else LB.forEach(([k,e])=>e.classList.toggle('on',k==='nj'));
  return{show,draw};
})();
