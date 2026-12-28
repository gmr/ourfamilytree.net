/* ---- The second research region: Upper Susquehanna & Southern Finger Lakes (plan approved by Michelle, 1 Dec 2026) ----
   One continuous map (Michelle's choice, 1 Dec 2026): the region is drawn into the same map as Northern NJ & NY (#map),
   in the same projection (P in app.js), north-west of it, with the land between them drawn by the base map
   (basemap-map.js). Its own geometry: R2G in region2.js (present-day county outlines from the Census Bureau, rivers and
   lakes from the USGS National Hydrography Dataset) and R2L in region2-lines.js (lines and names about 1830). A county's
   records are reached through its county (Records page, By Area). The two buttons above the map are shortcuts: each
   moves the map to its region; the map's zoom, pan, keys and gestures are the map's own. */
const REGION2=(function(){
  if(typeof R2G==='undefined')return null;
  const svg=document.getElementById('map'),sw=document.getElementById('rgsw');
  if(!svg||!sw)return null;
  const e2=(t,a,p)=>el(t,a,p||svg);
  const F=R2G.f,P2=(a,b)=>P(a,b);
  const pth=pts=>'M'+pts.map(p=>P2(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join('L');
  const NAME=c=>MUN_CTY[c.k]||(c.n+' County');
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function counts(){try{return SHELL.counts||{}}catch(e){return{}}}
  /* a label keeps one size on screen: placed at its map point, then scaled by --ok (map units per screen pixel) */
  function lab(x,y,cls,text,parent,rot){const g=e2('g',{class:'r2-lab '+cls},parent);
    g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(var(--ok,1))`+(rot?` rotate(${rot.toFixed(1)}deg)`:'');
    if(text!=null){const t=e2('text',{x:0,y:0,'text-anchor':'middle'},g);t.textContent=text}return g}
  function draw(){if(!P)return;const old=svg.querySelector(':scope > g.r2');if(old)old.remove();const g=e2('g',{class:'r2'});
    const[X0,Y0]=P2(F.lat[1],F.lon[0]),[X1,Y1]=P2(F.lat[0],F.lon[1]);
    e2('rect',{x:X0-3*(X1-X0),y:Y0-3*(Y1-Y0),width:7*(X1-X0),height:7*(Y1-Y0),class:'r2-water'},g);
    const lands=e2('g',{},g),cnt=counts();
    R2G.c.forEach(c=>{const p=e2('path',{d:c.r.map(r=>pth(r)+'Z').join(''),class:'r2-c'+(c.o?' r2-ours':'')},lands);
      if(c.o){p.dataset.k=c.k;const t=e2('title',{},p);t.textContent=NAME(c)+' (present-day outline): show the records'}});
    R2G.lk.forEach(l=>e2('path',{d:l.r.map(r=>pth(r)+'Z').join(''),class:'r2-lake'},g));
    /* lines about 1830 (frontend/region2-lines.js, tools/region2_lines.py): town and township lines dotted, county lines
       dashed, both in the township colour; names of the 1830 towns and townships appear only when zoomed well in */
    /* with the County lines 1830 layer, as in the first region (Phase 2, 3 Dec 2026); town lines show from 250% */
    if(typeof R2L!=='undefined'){const h=e2('g',{class:'r2-1830'},g),c30=typeof showC30==='undefined'||showC30;
      R2L.t.forEach(p=>e2('path',{d:pth(p),class:'r2-tl'},h));
      /* county lines that changed after 1830 (C1830.x: Bradford's southern line, 1831; the lines in Seneca Lake, 1946) are
         replaced by the Newberry Atlas's 1830 line, documented and drawn approximately (Michelle's decision C, 1 Dec 2026) */
      const X=typeof C1830!=='undefined'?new Set(C1830.x):new Set();
      if(c30)R2L.c.forEach((p,i)=>X.has(i)||e2('path',{d:pth(p),class:'r2-cl'},h));
      if(c30&&typeof C1830!=='undefined')C1830.l.forEach(l=>{if(l.r2)e2('path',{d:pth(l.p),class:'r2-cl r2-cla'},h)})}
    R2G.rv.forEach(r=>r.p.forEach(p=>e2('path',{d:pth(p),class:'r2-riv r2-w'+r.w},g)));
    R2G.sl.forEach(p=>e2('path',{d:pth(p),class:'r2-state'},g));
    /* river and lake names appear once the map is zoomed in, where there is room for them */
    const nm=e2('g',{class:'r2-names'},g);
    R2G.rv.forEach(r=>{if(!r.la||r.w<2)return;const[x,y]=P2(r.la[0],r.la[1]),a=P2(r.la[2],r.la[3]),b=P2(r.la[4],r.la[5]);
      let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;lab(x,y,'r2-rivl',typeof mapWord==='function'?mapWord(r.n):r.n,nm,ang)});
    R2G.lk.forEach(l=>{if(l.a<.004)return;const[x,y]=P2(l.l[0],l.l[1]);lab(x,y,'r2-lakel',l.n,nm)});
    /* 1830 county names: placed with the first region's 1830 names, by the same rules (C30N in app.js) */
    if(typeof R2L!=='undefined'){const tn=e2('g',{class:'r2-tnames'},g);R2L.n.forEach(([a,b,t,c])=>{const[x,y]=P2(a,b);
      const q=lab(x,y,'r2-tn',t,tn);const ti=e2('title',{},q);ti.textContent=t+', '+c.replace(/ \((PA|NY)\)$/,'')+' County, about 1830'})}
    [[42.06,-77.42,'NEW YORK'],[41.94,-77.42,'PENNSYLVANIA']].forEach(([a,b,t])=>{const[x,y]=P2(a,b);lab(x,y,'r2-st',t,g)});
    /* county names: the region's counties are buttons, with their record count once records are filed there */
    R2G.c.forEach(c=>{const[x,y]=P2(c.l[0],c.l[1]);
      if(!c.o){if(x<X0||x>X1||y<Y0||y>Y1)return;lab(x,y,'r2-other',c.n+(c.s==='PA'?', Pa.':''),g);return}
      const n=cnt['c:'+c.k]||0,b=lab(x,y,'r2-cty',null,g);b.setAttribute('tabindex','0');b.setAttribute('role','button');b.dataset.k=c.k;
      b.setAttribute('aria-label',`${NAME(c)}: zoom in to this county`);
      const t=e2('text',{x:0,y:5,class:'r2-cn','text-anchor':'middle'},b);t.textContent=c.n;
      /* its county-only count stands beside the name (oftCountyMarks in app.js, 8 Dec 2026) */void n});
    /* above the overview, below the historical map */
    const ov=svg.querySelector(':scope > g.ovw');svg.insertBefore(g,ov?ov.nextSibling:svg.firstChild)}
  /* a county: its records on the Records page (By Area), as for the other counties without townships drawn */
  /* a county: its county-only records in a pop-up on the map, as in the first region (app.js oftCountyPop, 8 Dec 2026) */
  /* autozoom (17 Dec 2026): a county zooms in to it, as in the first region (app.js oftCountySelect) */
  function goCounty(k,e){if(R2G.c.some(x=>x.k===k))oftCountySelect(k,e&&e.clientX,e&&e.clientY)}

  /* ---- clicks and keys on the region's counties ---- */
  svg.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('g.r2 [data-k]');if(t&&e.detail<2){e.stopPropagation();goCounty(t.dataset.k,e)}});
  svg.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('g.r2 g.r2-cty');
    if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();goCounty(t.dataset.k)}},true);
  /* redrawn with the map */
  {const _d=window.draw;window.draw=function(){_d.apply(this,arguments);draw()}}

  /* ---- the small locator map beside the switch: where each region lies (NJ, NY, PA, CT) ---- */
  const loc=document.getElementById('rgloc'),LB=[];
  if(loc&&R2G.loc){const L0=-80.6,L1=-71.7,A0=39.6,A1=45.1,k=Math.cos(42.3*Math.PI/180),sc=Math.min(64/((L1-L0)*k),48/(A1-A0));
    const Q=(a,b)=>[((b-L0)*k*sc).toFixed(1),(48-(a-A0)*sc).toFixed(1)];
    Object.values(R2G.loc).forEach(rs=>rs.forEach(r=>el('path',{d:'M'+r.map(p=>Q(p[0],p[1]).join(',')).join('L')+'Z',class:'lst'},loc)));
    const bx=(la,lo,r)=>{const[x0,y1]=Q(la[0],lo[0]),[x1,y0]=Q(la[1],lo[1]);LB.push([r,el('rect',{x:x0,y:y0,width:(x1-x0).toFixed(1),height:(y1-y0).toFixed(1),class:'lbx'},loc)])};
    if(typeof OVBOX!=='undefined')bx(OVBOX.lat,OVBOX.lon,'nj');bx(F.lat,F.lon,'susq')}
  /* ---- the shortcuts ---- */
  const ttl=document.getElementById('mapttl'),sub=document.querySelector('#mapsec .mapsub');
  const T1={t:ttl?ttl.textContent:'',s:sub?sub.textContent:''};
  const T2={t:'Upper Susquehanna & Southern Finger Lakes',s:'Select a county to see its records.'};
  let cur=null;
  /* which region the middle of the view is in: the buttons, the title and the web address follow it */
  const T3={t:'Virginia (Hampshire)',s:'Counties as they were on the boundary date chosen (1830 or 1810). Records for this region will be added after review.'};
  function mark(r){if(r===cur)return;cur=r;const two=r==='susq',three=r==='hamp';
    if(two)document.body.dataset.region='susq';else if(three)document.body.dataset.region='hamp';else delete document.body.dataset.region;
    sw.querySelectorAll('button[data-r]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.r===r)));
    {const m=document.getElementById('map');if(m){if(!m.dataset.al0)m.dataset.al0=m.getAttribute('aria-label')||'';if(two)m.setAttribute('aria-label','Map of the Upper Susquehanna and Southern Finger Lakes region (Pennsylvania and New York): counties and towns about 1830');else if(!three)m.setAttribute('aria-label',m.dataset.al0)}}
    if(window.R3WORDS)window.R3WORDS();
    if(typeof resNote==='function'){try{resNote()}catch(e){}}
    document.querySelectorAll('fieldset.fp-lgrp').forEach(f=>{f.hidden=three&&![...f.querySelectorAll('label.ck')].some(l=>!l.classList.contains('nj-only'))});
    LB.forEach(([k,e])=>e.classList.toggle('on',k===r));
    if(ttl)ttl.textContent=three?T3.t:two?T2.t:T1.t;if(sub)sub.textContent=three?T3.s:two?T2.s:T1.s;
    try{const q=new URLSearchParams(location.search);if(two)q.set('region','susq');else if(three)q.set('region','hamp');else q.delete('region');const s=q.toString();
      history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}}
  /* one zoom scale for both regions (Phase 2, 3 Dec 2026): the switches use the zoom % shown beside the map, as in the
     first region. River and lake names from 95%; town names with the town lines from 250% (ztw, app.js) */
  window.onMapView=(v,base)=>{const[lat,lon]=unproj(v[0]+v[2]/2,v[1]+v[3]/2),pct=base?base[2]/v[2]:1;
    svg.classList.toggle('r2-near',pct>=.95);svg.classList.toggle('r3-z15',pct>=1.45);svg.classList.toggle('r2-wide',pct<.44);
    if(window.R3DECL)window.R3DECL();
    mark(typeof REGION3!=='undefined'&&REGION3&&REGION3.at(lat,lon)?'hamp':lat>F.lat[0]+.15&&lon<F.lon[1]+.15?'susq':'nj')};
  function go(r,anim){if(typeof Z==='undefined'||!Z)return;
    if(r==='susq'){if(typeof tfCur!=='undefined'&&tfCur){const c=document.getElementById('tfclose');if(c)c.click()}{const c=[(F.lat[0]+F.lat[1])/2,(F.lon[0]+F.lon[1])/2];Z.goPct(c[0],c[1],100,anim?520:0)}}
    else if(r==='hamp'){if(typeof tfCur!=='undefined'&&tfCur){const c=document.getElementById('tfclose');if(c)c.click()}Z.goPct(REGION3.C[0],REGION3.C[1],100,anim?520:0)}
    else if(anim)Z.reset();else Z.goBox(OVBOX.lat,OVBOX.lon,0)}
  sw.addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(b)go(b.dataset.r,true)});
  /* Reset returns to the region being viewed (not always the first region); the boundary year and layers are not touched */
  window.regionReset=ms=>{if(cur==='susq'){const c=[(F.lat[0]+F.lat[1])/2,(F.lon[0]+F.lon[1])/2];Z.goPct(c[0],c[1],100,ms);return true}if(cur==='hamp'){Z.goPct(REGION3.C[0],REGION3.C[1],100,ms);return true}return false};
  /* the record counts appear once the Records page has been built */
  let tries=0;(function wait(){const c=counts();if(Object.keys(c).length||tries++>40){draw();return}setTimeout(wait,250)})();
  draw();
  if(document.body.dataset.region==='susq'||document.body.dataset.region==='hamp'){const r0=document.body.dataset.region;delete document.body.dataset.region;requestAnimationFrame(()=>go(r0,false))}else mark('nj');
  return{go,draw};
})();
