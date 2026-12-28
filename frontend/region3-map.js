/* ---- The third research region: Virginia (Hampshire) (plan approved by Michelle, 27 Dec 2026; private preview) ----
   Drawn into the same continuous map (#map) as the other two regions, in the same projection (P in app.js), south-west of
   Northern New Jersey. Its geometry: R3L in region3-lines.js (county lines and county polygons at 1 July 1810 and 1 July
   1830 from the Newberry Atlas of Historical County Boundaries; only counties that existed on the chosen date are drawn)
   and R3G in region3.js (present-day courses of the rivers, USGS NHD). The land, the water and the present-day state lines
   come from the base map. Boundary date: two buttons beside the region buttons, 1830 by default; the date is kept in the
   address as ?bd=1810. This is a boundary date only: it does not filter records. No records, markers, Early Residents or
   haplogroup rings exist for this region yet (they come only through the OurFamilyTree connector, after Michelle's review).
   The region's buttons and the map's own controls work as for the other two regions (region2-map.js picks the region). */
const REGION3=(function(){
  if(typeof R3L==='undefined'||typeof R3G==='undefined')return null;
  const svg=document.getElementById('map'),sw=document.getElementById('rgsw');
  if(!svg||!sw)return null;
  const e2=(t,a,p)=>el(t,a,p||svg);
  const F=R3G.f;
  const pth=pts=>'M'+pts.map(p=>P(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join('L');
  /* the ridges named when the map is zoomed out (GNIS feature ids): the Allegheny Front, Great North, Shenandoah and Massanutten Mountains */
  const MAJOR=new Set([1550088,1483785,1487178,1485214]);
  let date='1830';
  if(typeof R3BD0==='string'&&R3L.dates[R3BD0])date=R3BD0;
  /* names of the counties as they were on the date: the old state of a county is Virginia (today's West Virginia counties were
     Virginia's), so only counties whose name is shared across a state line carry the state */
  function label(c){const nm=c.n.toUpperCase();
    if(c.n==='Frederick'||c.n==='Washington'||c.n==='Cumberland'||c.n==='Bedford'||c.n==='Westmoreland'||c.n==='Northumberland'||c.n==='Lancaster')
      return nm+(c.s==='MD'?', MD.':c.s==='PA'?', PA.':', VA.');
    return nm}
  function lab(x,y,cls,text,parent,rot){const g=e2('g',{class:cls},parent);
    g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(var(--ok,1))`+(rot?` rotate(${rot.toFixed(1)}deg)`:'');
    const t=e2('text',{x:0,y:0,'text-anchor':'middle'},g);t.textContent=text;return g}
  /* County details, two dates kept apart (Michelle, 28 Dec 2026): "County created" (the Atlas's first version of the county, only
     when its note says "created"; nothing is filled in otherwise) and "Boundary shown effective" (the Atlas version in force on the
     chosen date). The geometry is not touched. */
  const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const fd=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d||'');return m?(+m[3])+' '+MON[+m[2]-1]+' '+m[1]:'date not given'};
  const cname=c=>label(c).replace(/,.*$/,'')+' County'+(c.n==='Frederick'||c.n==='Washington'||c.n==='Cumberland'||c.n==='Bedford'||c.n==='Westmoreland'||c.n==='Northumberland'||c.n==='Lancaster'?' ('+(c.s==='MD'?'Md.':c.s==='PA'?'Pa.':'Va.')+')':'');
  const created=c=>c.cr&&c.cr.d?fd(c.cr.d)+'. '+c.cr.ch+' '+c.cr.cit:'not stated in the Atlas notes';
  const effective=c=>fd(c.from)+' (the boundary in force on '+(date==='1810'?'1 July 1810':'1 July 1830')+'). '+c.chg.replace(/\s+/g,' ')+' '+c.cit;
  const card=document.createElement('div');card.id='r3info';card.hidden=true;card.setAttribute('role','region');card.setAttribute('aria-label','County details');
  if(sw)sw.parentNode.insertBefore(card,sw.nextSibling);
  let shown=null;
  function showInfo(c){shown=c.id;card.textContent='';
    const h=document.createElement('b');h.textContent=cname(c);card.append(h);
    [['County created',created(c)],['Boundary shown effective',effective(c)]].forEach(([k,v])=>{const p=document.createElement('p');const l=document.createElement('b');l.textContent=k+': ';p.append(l,document.createTextNode(v));card.append(p)});
    const n=document.createElement('p');n.className='r3i-src';n.textContent='Source: Newberry Library, Atlas of Historical County Boundaries (lines accurate to 1:500,000). Notes are the Atlas\u2019s own wording.';card.append(n);
    const x=document.createElement('button');x.type='button';x.textContent='Close';x.addEventListener('click',()=>{card.hidden=true;shown=null});card.append(x);card.hidden=false}
  window.R3INFO=name=>{const c=(R3L.c[date]||[]).find(q=>q.n===name&&q.o);if(c)showInfo(c)};
  function draw(){if(!P)return;const old=svg.querySelector(':scope > g.r3');if(old)old.remove();
    const g=e2('g',{class:'r3'}),cs=R3L.c[date]||[];
    /* the region's own counties as land; the base map draws everything else */
    const land=e2('g',{class:'r3-land'},g);
    cs.forEach(c=>{if(c.o&&c.r.length){const p=e2('path',{d:c.r.map(r=>pth(r)+'Z').join(''),class:'r3-c'},land);
      const t=e2('title',{},p);t.textContent=label(c).replace(/,.*$/,'')+' County, '+date+' (Newberry Atlas)'}});
    /* shaded relief (USGS 3DEP, shadows only) over the county land, with the Terrain layer */
    if(typeof R3T!=='undefined'&&(typeof showTer==='undefined'||showTer)){const[x0,y0]=P(R3T.hs.lat[1],R3T.hs.lon[0]),[x1,y1]=P(R3T.hs.lat[0],R3T.hs.lon[1]);
      const im=e2('image',{x:x0.toFixed(1),y:y0.toFixed(1),width:(x1-x0).toFixed(1),height:(y1-y0).toFixed(1),preserveAspectRatio:'none',class:'r3-relief','pointer-events':'none'},g);
      im.setAttributeNS('http://www.w3.org/1999/xlink','href',R3T.hs.img);im.setAttribute('href',R3T.hs.img)}
    /* county lines on the chosen date: the edges two counties share, in the same dashed brown as the other regions' 1830 lines */
    const h=e2('g',{class:'r2-1830'},g);
    if(typeof showC30==='undefined'||showC30)(R3L.cl[date]||[]).forEach(p=>e2('path',{d:pth(p),class:'r2-cl'},h));
    R3G.rv.forEach(r=>r.p.forEach(p=>e2('path',{d:pth(p),class:'r2-riv r2-w'+r.w+(/^(North Fork |Middle Fork )?Patterson Cr\.$/.test(r.n)?' r3-pcl':'')},g)));
    const nm=e2('g',{class:'r2-names'},g);
    R3G.rv.forEach(r=>{if(!r.la||r.w<2)return;const[x,y]=P(r.la[0],r.la[1]),a=P(r.la[2],r.la[3]),b=P(r.la[4],r.la[5]);
      let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;lab(x,y,'r2-lab r2-rivl'+(r.n==='Patterson Cr.'?' r3-pc':''),r.n==='Patterson Cr.'?'Patterson Creek':r.n,nm,ang)});
    /* county names (same style as the 1830 names of the first region); the neighbours' names are shown too */
    const cn=e2('g',{class:'r3-names'},g);
    cs.forEach(c=>{const[x,y]=P(c.l[0],c.l[1]);const q=lab(x,y,'c30lab'+(c.o?'':' r3-nb'),label(c),cn);
      const ti=e2('title',{},q);ti.textContent=cname(c)+'. County created: '+created(c)+' Boundary shown effective: '+effective(c);
      q.setAttribute('tabindex','0');q.setAttribute('role','button');q.setAttribute('aria-label',cname(c)+', details');
      q.addEventListener('click',()=>showInfo(c));q.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showInfo(c)}})});
    if(shown){const c=cs.find(x=>x.id===shown);if(c)showInfo(c);else{card.hidden=true;shown=null}}
    /* landforms (R3T, tools/region3_terrain.py): the shaded relief, ridge names and gaps with the Terrain layer,
       watersheds with their own layer (Map Layers > Watersheds) */
    if(typeof R3T!=='undefined'){
      if(typeof showWS!=='undefined'&&showWS){const w=e2('g',{},g);R3T.ws.forEach(x=>{x.r.forEach(r=>e2('path',{d:pth(r)+'Z',class:'r3-ws'},w));
        const[a,b]=P(x.l[0],x.l[1]);const q=lab(a,b,'r3-wsl',x.n+' watershed',w);const t=e2('title',{},q);t.textContent=x.n+' (USGS watershed subbasin, HUC8 '+x.h+'), present-day'})}
      if(typeof showTer==='undefined'||showTer){const t=e2('g',{},g),by={},DUP={};R3T.gp.forEach(x=>{DUP[x.n]=(DUP[x.n]||0)+1});R3T.gp.forEach(x=>by[x.id]=x);
        R3T.rg.forEach(x=>{const[a,b]=P(x.p[0],x.p[1]);const q=lab(a,b,'r3-rg'+(x.c==='Summit'||x.c==='Cliff'?' r3-pk':'')+(MAJOR.has(x.id)?' r3-maj':''),x.n,t);const ti=e2('title',{},q);ti.textContent=x.n+' (USGS GNIS feature '+x.id+')'});
        /* the Blue Ridge: GNIS gives its primary point far to the south, so the name stands on the line between two of its gaps (Manassas Gap and Thornton Gap), not on a traced crest */
        if(by[1470040]&&by[1475667]){const[a,b]=P((by[1470040].p[0]+by[1475667].p[0])/2,(by[1470040].p[1]+by[1475667].p[1])/2);const q=lab(a,b,'r3-rg r3-maj','Blue Ridge',t);const ti=e2('title',{},q);ti.textContent='Blue Ridge (placed between Manassas Gap and Thornton Gap, which lie on its crest)'}
        R3T.gp.forEach(x=>{const[a,b]=P(x.p[0],x.p[1]);const q=e2('g',{class:'r3-gap'+(x.m?' m':''),'data-p':x.m?1:3},t);q.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px) scale(var(--ok,1))`;
          e2('circle',{r:3.4},q);const tx=e2('text',{x:7,y:4},q);tx.textContent=x.n+(DUP[x.n]>1&&x.k?' ('+x.k+' Co., '+x.s+')':'');const ti=e2('title',{},q);ti.textContent=x.n+(x.k?', '+x.k+' County, '+x.s:'')+' (USGS GNIS gap '+x.id+')'})}}
    const ov=svg.querySelector(':scope > g.ovw');svg.insertBefore(g,ov?ov.nextSibling:svg.firstChild)}
  {const _d=window.draw;window.draw=function(){_d.apply(this,arguments);draw();queue()}}
  /* ---- label collisions: names are placed in priority order (county and river names first, then the major ridges, the
     ten major gaps, the other ridges, the other gaps, the watersheds); a name that would cover one already placed is
     hidden at this zoom only and returns when zoomed in. Nothing is removed from the data. ---- */
  let dq=0,dq2=0;
  function declutter(){dq=0;const g=svg.querySelector('g.r3');if(!g||document.body.dataset.region!=='hamp')return;
    const L=[...g.querySelectorAll('.r3-rg,.r3-gap,.r3-wsl')];L.forEach(e=>e.classList.remove('r3-hid'));
    const R=e=>{const r=e.getBoundingClientRect();return r.width?{l:r.left-4,r:r.right+4,t:r.top-2,b:r.bottom+2}:null};
    const pr=e=>e.classList.contains('r3-wsl')?4:e.classList.contains('r3-gap')?(e.classList.contains('m')?1:3):e.classList.contains('r3-maj')?0:2;
    const placed=[];g.querySelectorAll('text').forEach(t=>{if(t.closest('.r3-rg,.r3-gap,.r3-wsl'))return;const r=R(t);if(r)placed.push(r)});
    const c=L.map(e=>({e,p:pr(e),r:R(e)})).filter(x=>x.r).sort((a,b)=>a.p-b.p);
    c.forEach(x=>{const r=x.r;if(placed.some(o=>r.l<o.r&&r.r>o.l&&r.t<o.b&&r.b>o.t))x.e.classList.add('r3-hid');else placed.push(r)})}
  function queue(){if(!dq)dq=setTimeout(declutter,60);clearTimeout(dq2);dq2=setTimeout(declutter,500)}
  window.R3DECL=queue;
  /* ---- the boundary date buttons (shown only with the Virginia region) ---- */
  const bd=document.getElementById('bdsw');
  /* the sidebar wording follows the chosen boundary date */
  function words(){const y=document.body.dataset.region==='hamp'?date:'1830';document.querySelectorAll('.bdyr').forEach(e=>{e.textContent=y})}
  /* the boundary-date buttons sit with the map options, under Historical county boundaries (the Boundaries group) */
  function place(){const l=document.getElementById('c30l'),lb=l&&l.closest('label'),d=document.getElementById('bdsw');if(lb&&d&&d.previousElementSibling!==lb&&lb.parentNode)lb.after(d)}
  window.R3WORDS=function(){words();place()};[0,400,1500,4000].forEach(t=>setTimeout(place,t));
  function pressed(){words();if(bd)bd.querySelectorAll('button[data-d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.d===date)))}
  if(bd)bd.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b||b.dataset.d===date)return;date=b.dataset.d;pressed();draw();queue();
    try{const q=new URLSearchParams(location.search);if(date==='1830')q.delete('bd');else q.set('bd',date);const s=q.toString();
      history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}});
  pressed();draw();
  return{F,C:[39.32,-78.90],draw,date:()=>date,at:(lat,lon)=>lat<40.15&&lon<-76.9};
})();
