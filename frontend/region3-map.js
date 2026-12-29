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
  const MAJOR=new Set([1550088,1483785,1487178,1485214,1544625,1551667,1552293]);
  let date='1830';
  if(typeof R3BD0==='string'&&R3L.dates[R3BD0])date=R3BD0;
  /* names of the counties as they were on the date: the old state of a county is Virginia (today's West Virginia counties were
     Virginia's), so only counties whose name is shared across a state line carry the state */
  function label(c){const nm=c.n.toUpperCase();
    if(c.n==='Frederick'||c.n==='Washington'||c.n==='Cumberland'||c.n==='Bedford'||c.n==='Westmoreland'||c.n==='Northumberland'||c.n==='Lancaster')
      return nm+(c.s==='MD'?', MD.':c.s==='PA'?', PA.':', VA.');
    return nm}
  function lab(x,y,cls,text,parent,rot){const g=e2('g',{class:cls},parent);g.dataset.x=x.toFixed(1);g.dataset.y=y.toFixed(1);g.dataset.r=rot?rot.toFixed(1):'';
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
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden){card.hidden=true;shown=null}});
  function showInfo(c){shown=c.id;card.textContent='';
    const h=document.createElement('b');h.textContent=cname(c);card.append(h);
    [['County created',created(c)],['Boundary shown effective',effective(c)]].forEach(([k,v])=>{const p=document.createElement('p');const l=document.createElement('b');l.textContent=k+': ';p.append(l,document.createTextNode(v));card.append(p)});
    const n=document.createElement('p');n.className='r3i-src';n.textContent='Source: Newberry Library, Atlas of Historical County Boundaries (lines accurate to 1:500,000). Notes are the Atlas\u2019s own wording.';card.append(n);
    const x=document.createElement('button');x.type='button';x.textContent='Close';x.addEventListener('click',()=>{card.hidden=true;shown=null});card.append(x);card.hidden=false}
  window.R3INFO=name=>{const c=(R3L.c[date]||[]).find(q=>q.n===name&&q.o);if(c)showInfo(c)};
  /* Historical names (Michelle, 28 Dec 2026): documented spellings are kept apart from the modern GNIS name. Only what a source gives is
     listed; "none found yet" means no early record was found in the sources read so far, not that none exists.
     SB = Hampshire County Survey Books (https://historichampshire.org/records/surveys/, index by Charles C. Hall); WVH = Charles Morrison,
     "Early Land Grants and Settlers Along Patterson Creek", West Virginia History 40:2 (1979) 164-99
     (https://archive.wvculture.org/History/journal_wvh/wvh40-2.html). */
  const SB='Hampshire County Survey Books',MOR='Morrison, West Virginia History 40:2 (1979)';
  const HN={
    'Patterson Cr.':{t:'Patterson Creek',h:['"Pattisons or Patersons" on early maps of the upper Potomac based on a 1736 survey ('+MOR+')','"Batesons Creek" in the 1747 Moravian diaries ('+MOR+')','"Pattersons Creek" and "Patterson\u2019s Creek" in George Washington\u2019s letters of about 1755 ('+MOR+')','"Pattersons Creek" in '+SB+' A 475 (17 Aug 1791) and A 485 (5 Jan 1792)','"Patterson Creek Manor": surveyed by James Genn, 8 April 1747 ('+MOR+')'],n:'Morrison reports that the name Patterson does not appear in Hampshire County records, except as a place name, until about 1790.'},
    'New Cr.':{t:'New Creek',h:['"New Creek" in '+SB+' A 145 (21 Oct 1788, Ignatius Wheeler) and B 185 (20 Nov 1794, Moles Thomas)','"Black Horse Run New Creek" in '+SB+' A 138 (26 Sep 1788, Thomas Whittaker)'],n:''},
    1551667:{h:['"Knobley Mnt." in '+SB+' A 287 (22 Sep 1790, Samuel Thompson) and "Knobley Mt." in B 552 (18 Apr 1800)','"Knobby Mountain" in '+SB+' B 33 (6 Jan 1794, Nicholas Sowers)'],n:''},
    1550088:{t:'Allegheny Front',h:['"Alleghany Mt." in '+SB+' B 563 (25 Jun 1800, Thomas Shores), for the Allegheny mountain generally','Morrison writes "Allegheny Mountain or Allegheny Front" in his own words (p.178); that is not a quoted record spelling. "Allegheny Front" is modern terminology.'],n:''},
    1544625:{h:['Named "Patterson Creek Mountain" in Morrison\u2019s account ('+MOR+'); no older spelling is given there'],n:''},
    1552293:{h:['Named "New Creek Mountain" in Morrison\u2019s account ('+MOR+'); he adds that the saddle in it is sometimes known as Dolls Gap (p.179)'],n:''},
    1539711:{h:['Greenland Gap and Falls Gap lie on the North Fork of Patterson Creek (Morrison, p.178); Washington\u2019s 1784 route most likely ran by the North Fork and Greenland Gap (Morrison, pp.196-97)'],n:''},
    1717913:{h:['Wise\u2019s Mill stood at the foot of Knobly Mountain in Short Gap, on Turners Run; Washington lodged there on 10 Oct 1770 (Morrison, p.180)'],n:''},
    1538260:{h:['Morrison (p.179): "New Creek Mountain, sometimes known as Dolls Gap", the saddle where Mikes Run rises, with a matching gap in Knobly Mountain; Joseph Hanks\u2019s cabin stood between the two gaps. Washington\u2019s 1784 route by Dolls Gap and Mikes Run is judged unlikely by Morrison (pp.196-97).'],n:''},
    1538879:{h:[],n:''},1540515:{h:[],n:''}};
  function showLand(title,gid,modern,H){shown=null;card.textContent='';
    const h=document.createElement('b');h.textContent=title;card.append(h);
    const row=(k,v)=>{const p=document.createElement('p');const l=document.createElement('b');l.textContent=k+': ';p.append(l,document.createTextNode(v));card.append(p)};
    row('Modern name',modern+(gid?' (USGS GNIS '+gid+')':'')+'. A present-day name and course, not shown as it stood in 1810 or 1830.');
    if(H&&H.h&&H.h.length){const p=document.createElement('p');const l=document.createElement('b');l.textContent='Historical names and spellings found in the sources read:';p.append(l);card.append(p);
      const u=document.createElement('ul');u.style.margin='4px 0 0 18px';u.style.padding='0';H.h.forEach(t=>{const li=document.createElement('li');li.textContent=t;u.append(li)});card.append(u);
      if(H.n){const q=document.createElement('p');q.textContent=H.n;card.append(q)}}
    else row('Historical names','none found yet in the sources read (modern GNIS name only).');
    const n=document.createElement('p');n.className='r3i-src';n.textContent='Source for the feature: U.S. Geological Survey (GNIS and National Hydrography Dataset). Historical spellings are quoted as the sources give them; they have not been checked against the original documents.';card.append(n);
    const x=document.createElement('button');x.type='button';x.textContent='Close';x.addEventListener('click',()=>{card.hidden=true;shown=null});card.append(x);card.hidden=false}
  function clickable(q,title,gid,modern,H){q.classList.add('r3-clk');q.setAttribute('tabindex','0');q.setAttribute('role','button');q.setAttribute('aria-label',title+', details');
    q.addEventListener('click',()=>showLand(title,gid,modern,H));q.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showLand(title,gid,modern,H)}})}

  /* Forts and towns (Michelle, 29 Dec 2026): only features whose date AND place rest on sources read; each card lists them and what is
     unsettled. Points are the marked or registered sites of today, not surveyed to a lot. Not drawn: Fort Cocke, Fort Edwards (build date
     not found), roads, ferries and crossings, and any Settlement or Manor outline (see Map Sources & Historical Accuracy). */
  const FT=[
   {k:'f',n:'Fort Ashby',y:'1755',p:[39.5054,-78.7653],d:'Ordered by Col. George Washington on 26 October 1755 and built by Capt. John Ashby\u2019s company of the Virginia Regiment; finished within about six weeks (by early December 1755). Not in use at either boundary date.',
    w:'Today\u2019s marked site, Fort Ashby Museum grounds, Fort Ashby, Mineral County, W.Va. The point is the historical-marker position (39.5054, \u221278.7653); the USGS GNIS point is about 0.4 km away; the site is on the National Register of Historic Places (no. 70000657, listed 18 December 1970).',
    c:'Washington\u2019s letters of 23 and about 27 October 1755 name the plantations where the forts were to stand (a Sellers plantation; George Parker\u2019s plantation, Lot 1). Morrison (1979) identifies Fort Ashby with Lot 16 of the Settlement. These have not been reconciled with the marked site, and no one is assumed to be the same as another person of a similar name (Keller, Sellers, Sellars).',
    s:[['Washington Papers, 23 Oct 1755 (Founders Online)','https://founders.archives.gov/documents/Washington/02-02-02-0134'],['Washington Papers, about 27 Oct 1755 (Founders Online)','https://founders.archives.gov/documents/Washington/02-02-02-0144'],['Historical Marker Database, Welcome to Ashby\u2019s Fort','https://www.hmdb.org/m.asp?m=215882'],['West Virginia Encyclopedia, Fort Ashby (secondary)','https://www.wvencyclopedia.org/entries/1980'],['USGS GNIS, Fort Ashby (feature 1539152)','https://edits.nationalmap.gov/apps/gaz-domestic/public/summary/1539152']]},
   {k:'f',n:'Fort Pearsall',y:'1756',p:[39.343,-78.767],d:'Garrisoned by the Virginia Regiment from May 1756 (marker: 14 May 1756). The build date is disputed: one marker says 1754, another 1756; a secondary history argues 1755 and rejects an older tradition of 1738.',
    w:'The marker in Indian Mound Cemetery, Romney, reads \u201cFort Pearsall was on or in view of this site\u201d (39.343, \u221278.767; the USGS GNIS \u201chistorical\u201d point is the same). The exact site has not been verified; a pile of stones near the marker is only \u201cthought to be\u201d the fort.',
    c:'Build year differs between sources (1754, 1755, 1756). Not in use at either boundary date.',
    s:[['Historical Marker Database, Fort Pearsall 1754','https://www.hmdb.org/m.asp?m=159299'],['Historical Marker Database, Romney / Early Memorial','https://www.hmdb.org/m.asp?m=2101'],['Wikipedia, Fort Pearsall (secondary; cites Ansel and Frazier 2004)','https://en.wikipedia.org/wiki/Fort_Pearsall'],['USGS GNIS, Fort Pearsall (historical) (feature 1718638)','https://edits.nationalmap.gov/apps/gaz-domestic/public/summary/1718638']]},
   {k:'f',n:'Fort Cumberland',y:'1754\u201355',p:[39.6503,-78.7656],d:'A fort on Wills Creek at the Potomac, begun in 1754 by Maryland militia (Wikipedia) and the base for Braddock and Washington in 1755; one source dates it 1755. Not in use at either boundary date.',
    w:'Prospect Square, Cumberland, Allegany County, Md., where Emmanuel Episcopal Church stands on the fort site (marker position 39.6503, \u221278.7656). The DAR page gives another point (39.6498, \u221278.7844) in a map link, about 1.6 km west, so the position is approximate.',
    c:'Build date (1754 or 1755) and the exact point differ between sources.',
    s:[['Historical Marker Database, Fort Cumberland Trail','https://hmdb.org/m.asp?m=17683'],['Daughters of the American Revolution, Old Fort Cumberland','https://www.dar.org/national-society/historic-sites-and-properties/old-fort-cumberland-and-george-washington%E2%80%99s'],['Wikipedia, Fort Cumberland (Maryland) (secondary)','https://en.wikipedia.org/wiki/Fort_Cumberland,_Maryland']]},
   {k:'t',n:'Romney',y:'1762',L:1,p:[39.342,-78.7563],d:'Incorporated as a town in 1762 and laid out by Lord Fairfax (marker text). The act itself has not been read here. Existed at both boundary dates.',
    w:'Marker at East Main Street and High Street, Romney, Hampshire County (39.342, \u221278.7563), taken as the town\u2019s position, not a surveyed town plan.',
    c:'Secondary (marker) evidence for the year; the act of the Virginia assembly has not been checked.',
    s:[['Historical Marker Database, Romney / Early Memorial','https://www.hmdb.org/m.asp?m=2101']]}];
  function showFt(f){shown=null;card.textContent='';
    const h=document.createElement('b');h.textContent=f.n+' ('+f.y+')';card.append(h);
    const row=(k,v)=>{const p=document.createElement('p');const l=document.createElement('b');l.textContent=k+': ';p.append(l,document.createTextNode(v));card.append(p)};
    row('Kind',f.k==='f'?'Fort (French and Indian War)':'Town');row('Dates',f.d);row('Place',f.w);row('Unsettled',f.c);
    const p=document.createElement('p');p.className='r3i-src';p.append('Sources: ');
    f.s.forEach((x,i)=>{if(i)p.append('; ');if(/^https:\/\//.test(x[1])){const a=document.createElement('a');a.href=x[1];a.target='_blank';a.rel='noopener';a.textContent=x[0];p.append(a)}else p.append(x[0])});card.append(p);
    const x=document.createElement('button');x.type='button';x.textContent='Close';x.addEventListener('click',()=>{card.hidden=true;shown=null});card.append(x);card.hidden=false}
  let showFT=true;{const cb=document.getElementById('r3ft');if(cb)cb.addEventListener('change',()=>{showFT=cb.checked;draw();queue()})}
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
    R3G.rv.forEach(r=>r.p.forEach(p=>e2('path',{d:pth(p),class:'r2-riv r2-w'+r.w+(/^(North Fork |Middle Fork )?Patterson Cr\.$|^New Cr\.$/.test(r.n)?' r3-pcl':'')+(r.w===0?' r3-mn':'')},g)));
    const nm=e2('g',{class:'r2-names'},g);
    R3G.rv.forEach(r=>{if(!r.la||(r.w<2&&r.w!==0&&r.n!=='New Cr.'))return;const[x,y]=P(r.la[0],r.la[1]),a=P(r.la[2],r.la[3]),b=P(r.la[4],r.la[5]);
      let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;const pc=r.n==='Patterson Cr.'||r.n==='New Cr.',nmx=r.n==='Patterson Cr.'?'Patterson Creek':r.n==='New Cr.'?'New Creek':(r.full||r.n);
      const q=lab(x,y,'r2-lab r2-rivl r3-w'+r.w+(pc?' r3-pc':'')+(r.w===0?' r3-mnl':''),nmx,nm,ang);
      if(pc)clickable(q,nmx,pc?(r.n==='Patterson Cr.'?'1544623':'1544112'):'',nmx,HN[r.n]);
      else if(r.w===0){const ti=e2('title',{},q);ti.textContent=nmx+' (modern GNIS name, '+r.g+'; named stream running into '+r.of+')'+(r.h?'. '+r.h:'');clickable(q,nmx,r.g,nmx,{h:r.h?[r.h]:[],n:'A named stream whose line meets '+r.of+' in the USGS hydrography data.'})}});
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
        R3T.rg.forEach(x=>{const[a,b]=P(x.p[0],x.p[1]);const rot=Math.max(-50,Math.min(50,x.a||0));
          const q=lab(a,b,'r3-rg'+(x.c==='Summit'||x.c==='Cliff'?' r3-pk':'')+(MAJOR.has(x.id)?' r3-maj':'')+(x.id===1540515?' r3-z15':'')+((x.id===1544625||x.id===1551667||x.id===1552293||x.id===1550088)?' r3-area':''),x.n,t,rot);const ti=e2('title',{},q);ti.textContent=x.n+' (USGS GNIS feature '+x.id+')';
          if(HN[x.id])clickable(q,(HN[x.id].t||x.n),x.id,x.n,HN[x.id])});
        /* the Blue Ridge: GNIS gives its primary point far to the south, so the name stands on the line between two of its gaps (Manassas Gap and Thornton Gap), not on a traced crest */
        if(by[1470040]&&by[1475667]){const[a,b]=P((by[1470040].p[0]+by[1475667].p[0])/2,(by[1470040].p[1]+by[1475667].p[1])/2);const q=lab(a,b,'r3-rg r3-maj','Blue Ridge',t);const ti=e2('title',{},q);ti.textContent='Blue Ridge (placed between Manassas Gap and Thornton Gap, which lie on its crest)'}
        R3T.gp.forEach(x=>{const[a,b]=P(x.p[0],x.p[1]);const q=e2('g',{class:'r3-gap'+(x.m===1?' m':x.m===2?' m2':''),'data-p':x.m===1?1:x.m===2?2:3},t);q.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px) scale(var(--ok,1))`;
          e2('circle',{r:3.4},q);const tx=e2('text',{x:7,y:4},q);tx.textContent=x.n+(DUP[x.n]>1&&x.k?' ('+x.k+' Co., '+x.s+')':'');const ti=e2('title',{},q);ti.textContent=x.n+(x.k?', '+x.k+' County, '+x.s:'')+' (USGS GNIS gap '+x.id+')';if(HN[x.id])clickable(q,x.n+' ('+x.k+' Co., '+x.s+')',x.id,x.n,HN[x.id])})}}
    if(showFT){const t=e2('g',{class:'r3-fts'},g);FT.forEach(f=>{const[a,b]=P(f.p[0],f.p[1]);const q=e2('g',{class:'r3-ft '+(f.k==='f'?'ft-f':'ft-t'),'data-p':2},t);q.style.transform=`translate(${a.toFixed(1)}px,${b.toFixed(1)}px) scale(var(--ok,1))`;
      if(f.k==='f')e2('rect',{x:-4,y:-4,width:8,height:8},q);else e2('circle',{r:4.2},q);
      const tx=e2('text',f.L?{x:-8,y:4,'text-anchor':'end'}:{x:8,y:4},q);tx.textContent=f.n+' ('+f.y+')';const ti=e2('title',{},q);ti.textContent=f.n+' ('+f.y+'), '+(f.k==='f'?'fort':'town')+'. Click for dates, place and sources.';
      q.classList.add('r3-clk');q.setAttribute('tabindex','0');q.setAttribute('role','button');q.setAttribute('aria-label',f.n+', details');
      q.addEventListener('click',()=>showFt(f));q.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showFt(f)}})})}
    const ov=svg.querySelector(':scope > g.ovw');svg.insertBefore(g,ov?ov.nextSibling:svg.firstChild)}
  {const _d=window.draw;window.draw=function(){_d.apply(this,arguments);draw();words();queue()}}
  /* ---- label collisions: names are placed in priority order (county and river names first, then the major ridges, the
     ten major gaps, the other ridges, the other gaps, the watersheds); a name that would cover one already placed is
     hidden at this zoom only and returns when zoomed in. Nothing is removed from the data. ---- */
  let dq=0,dq2=0;
  /* a fort or town name that would run off the edge of the map flips to the other side of its point */
  function flipFt(){const m=svg.getBoundingClientRect(),others=[],R=window.R3R;if(!R)return;
    svg.querySelectorAll('.r3 g[data-x]').forEach(g=>{if(g.classList.contains('r3-hid')||getComputedStyle(g).display==='none')return;const rr=R(g);if(rr)rr.forEach(x=>others.push(x))});
    const bx=r=>({l:r.left,r:r.right,t:r.top,b:r.bottom}),hit=(r,list)=>list.some(o=>r.l<o.r+2&&r.r>o.l-2&&r.t<o.b+1&&r.b>o.t-1);
    const SP=[[8,4,'start'],[-8,4,'end'],[8,-8,'start'],[-8,-8,'end'],[8,16,'start'],[-8,16,'end']],placed=[];
    svg.querySelectorAll('.r3-ft').forEach(q=>{const t=q.querySelector('text');if(!t)return;t.removeAttribute('visibility');const f=FT.find(x=>q.textContent.indexOf(x.n)===0);if(!f)return;
      t.setAttribute('x',8);t.setAttribute('y',4);t.setAttribute('text-anchor','start');if(!t.getBoundingClientRect().width)return;
      const order=f.L?[SP[1],SP[3],SP[0],SP[2],SP[5],SP[4]]:SP;let ok=false;
      for(const c of order){t.setAttribute('x',c[0]);t.setAttribute('y',c[1]);t.setAttribute('text-anchor',c[2]);const r=bx(t.getBoundingClientRect());
        if(r.l>=m.left+4&&r.r<=m.right-4&&r.t>=m.top+2&&r.b<=m.bottom-2&&!hit(r,others)&&!hit(r,placed)){placed.push(r);ok=true;break}}
      if(!ok)t.setAttribute('visibility','hidden')})}
  function declutter(){dq=0;setTimeout(flipFt,30);const g=svg.querySelector('g.r3');if(!g||document.body.dataset.region!=='hamp')return;
    const L=[...g.querySelectorAll('.r3-rg,.r3-gap,.r3-wsl,.r2-rivl')],C=[...g.querySelectorAll('.c30lab')];
    L.concat(C).forEach(e=>e.classList.remove('r3-hid'));
    const TR=(e,dx,dy)=>{const k=parseFloat(svg.style.getPropertyValue('--ok'))||1;e.style.transform=`translate(${(+e.dataset.x+dx*k).toFixed(1)}px,${(+e.dataset.y+dy*k).toFixed(1)}px) scale(var(--ok,1))`+(e.dataset.r?` rotate(${e.dataset.r}deg)`:'')};
    L.forEach(e=>{if(e.dataset.x!==undefined)TR(e,0,0)});
    const box=svg.getBoundingClientRect(),ok=parseFloat(svg.style.getPropertyValue('--ok'))||1,M=6;
    /* county names that touch the edge of the map are moved inside it; one whose middle is outside is hidden until it is panned in */
    C.forEach(e=>{if(e.dataset.x!==undefined)e.style.transform=`translate(${e.dataset.x}px,${e.dataset.y}px) scale(var(--ok,1))`+(e.dataset.r?` rotate(${e.dataset.r}deg)`:'')});
    C.forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;
      const out=r.left<box.left+M||r.right>box.right-M||r.top<box.top+M||r.bottom>box.bottom-M;if(!out)return;
      const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
      if(cx<box.left||cx>box.right||cy<box.top||cy>box.bottom){e.classList.add('r3-hid');return}
      let dx=0,dy=0;if(r.left<box.left+M)dx=box.left+M-r.left;else if(r.right>box.right-M)dx=box.right-M-r.right;
      if(r.top<box.top+M)dy=box.top+M-r.top;else if(r.bottom>box.bottom-M)dy=box.bottom-M-r.bottom;
      if(r.width>box.width-2*M){e.classList.add('r3-hid');return}
      e.style.transform=`translate(${(+e.dataset.x+dx*ok).toFixed(1)}px,${(+e.dataset.y+dy*ok).toFixed(1)}px) scale(var(--ok,1))`});
    /* a turned name is tested as a row of small squares along its line, not as the big box round it, so names beside each other do not
       hide each other for nothing */
    const bx=(l,t,r,b)=>({l:l-3,r:r+3,t:t-2,b:b+2});
    const R=e=>{const r=e.getBoundingClientRect();if(!r.width)return null;const th=Math.abs(parseFloat(e.dataset.r||'0'))*Math.PI/180;
      if(th<.12)return [bx(r.left,r.top,r.right,r.bottom)];
      const h=Math.min(16,r.height/2),cs=Math.cos(th),sn=Math.sin(th),len=Math.max(h,(r.width-h*sn)/Math.max(cs,.2)),n=Math.max(1,Math.ceil(len/h)),sg=parseFloat(e.dataset.r)>0?1:-1;
      const cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2,o=[];
      for(let k=0;k<n;k++){const u=(-len/2+h/2+k*(len-h)/Math.max(1,n-1)),x=cx+u*cs,y=cy+u*sn*sg;o.push(bx(x-h/2,y-h/2,x+h/2,y+h/2))}return o};window.R3R=R;
    const hit=(a,b)=>a.some(r=>b.some(o=>r.l<o.r&&r.r>o.l&&r.t<o.b&&r.b>o.t));
    /* priority: Patterson Creek, New Creek and the Patterson Creek area's ridges first, then big rivers, the major ridges, the ten major gaps, other ridges, other gaps, small streams, watersheds */
    const AREA=new Set(['1544625','1551667','1552293','1550088']);
    const pr=e=>{const c=e.classList;if(c.contains('r2-rivl')&&/^(north|south) branch potomac/i.test(e.textContent.trim()))return-2.6;return c.contains('r3-pc')?(c.contains('r3-w2')?-2:-1.8):c.contains('r3-area')?-1.5:c.contains('r2-rivl')?(c.contains('r3-w3')||c.contains('r3-w2')?.2:c.contains('r3-mnl')?3.6:2.4):c.contains('r3-wsl')?4:c.contains('r3-gap')?(c.contains('m')?1:c.contains('m2')?-.5:3):c.contains('r3-maj')?0:2};
    const PROT=/^(hampshire|hardy)/i;let placed=[];C.forEach(t=>{if(PROT.test(t.textContent.trim()))return;const r=R(t);if(r)r.forEach(x=>{x.o=t.textContent;placed.push(x)})});svg.querySelectorAll('.r3-ft rect,.r3-ft circle').forEach(e=>{const q=e.getBoundingClientRect();if(q.width)placed.push({l:q.left,r:q.right,t:q.top,b:q.bottom,o:'fort/town marker'})});
    const inb=e=>{const q=e.getBoundingClientRect();return q.left>=box.left+2&&q.right<=box.right-2&&q.top>=box.top+2&&q.bottom<=box.bottom-2};
    const c=L.concat(C.filter(t=>PROT.test(t.textContent.trim()))).map(e=>({e,p:C.includes(e)?-1.9:pr(e),r:R(e)})).filter(x=>x.r).filter(x=>{if(x.e.dataset.r&&inb(x.e)||!x.e.dataset.r&&inb(x.e))return true;if(x.p<=1.8&&x.e.dataset.x!==undefined)return true;x.e.classList.add('r3-hid');return false}).sort((a,b)=>a.p-b.p);
    /* a name that would cover another is first tried a little to the side, above or below (important names only), then hidden */
    const OFF=[[0,-16],[0,16],[-26,0],[26,0],[0,-34],[0,34],[-44,-16],[44,16],[-44,16],[44,-16]];
    const ha=x=>x.e.classList.contains('r3-area');
    c.forEach(x=>{let ok=!hit(x.r,ha(x)?placed.filter(o=>!o.cty):placed),r=x.r;
      if(!ok&&x.p<=1.8&&x.e.dataset.x!==undefined){const big=x.p<=-2,ar=big?(rr=>[0,25,-25,50,-50,75,-75,100,-100,140,-140].flatMap(q=>[0,30,-30,60,-60,90,-90,120,-120,160,-160]
.map(t=>[t*Math.cos(rr)-q*Math.sin(rr),t*Math.sin(rr)+q*Math.cos(rr)])).filter(o=>Math.hypot(o[0],o[1])<=70))((parseFloat(x.e.dataset.r)||0)*Math.PI/180):x.e.classList.contains('r3-area')?(rr=>[30,-30,60,-60,90,-90].map(t=>[t*Math.cos(rr),t*Math.sin(rr)]).concat([20,-20,40,-40].flatMap(q=>[0,30,-30,60,-60,90,-90].map(t=>[t*Math.cos(rr)-q*Math.sin(rr),t*Math.sin(rr)+q*Math.cos(rr)]))))((parseFloat(x.e.dataset.r)||0)*Math.PI/180):[];const cw=C.includes(x.e)?(()=>{const o=[];for(let a=-110;a<=110;a+=22)for(let b=-110;b<=110;b+=22)if(a||b)o.push([a,b]);return o.sort((m,n)=>Math.hypot(m[0],m[1])-Math.hypot(n[0],n[1]))})():[];for(const[dx,dy]of ar.concat(OFF,cw)){const q=x.r.map(o=>({l:o.l+dx,r:o.r+dx,t:o.t+dy,b:o.b+dy}));
          const bb=q.every(o=>o.l>=box.left&&o.r<=box.right&&o.t>=box.top&&o.b<=box.bottom);if(bb&&!hit(q,ha(x)?placed.filter(o=>!o.cty):placed)){TR(x.e,dx,dy);r=q;ok=true;break}}}
      if(ok)r.forEach(o=>{o.o=x.e.textContent.slice(0,20);placed.push(o)});
      else{x.e.classList.add('r3-hid');if(window.R3DBG){const b=placed.find(o=>x.r.some(r=>r.l<o.r&&r.r>o.l&&r.t<o.b&&r.b>o.t));x.e.dataset.blk=b&&b.o}}})
    /* nothing is left half cut off at the edge of the map */
    L.concat(C).forEach(e=>{if(!e.classList.contains('r3-hid')&&!inb(e))e.classList.add('r3-hid')});
  }
  function queue(){if(!dq)dq=setTimeout(declutter,60);clearTimeout(dq2);dq2=setTimeout(declutter,500)}
  window.R3DECL=queue;
  /* ---- the boundary date buttons (shown only with the Virginia region) ---- */
  const bd=document.getElementById('bdsw');
  /* the sidebar wording follows the chosen boundary date */
  function words(){const y=document.body.dataset.region==='hamp'?date:'1830';const on=typeof showC30==='undefined'||showC30;document.body.dataset.bd=on?'on':'off';document.querySelectorAll('.bdyr').forEach(e=>{e.textContent=y});const v=document.getElementById('bdnowv');if(v)v.textContent=on?y:'Off';const m=document.getElementById('map');if(m&&document.body.dataset.region==='hamp')m.setAttribute('aria-label',on?'Map of the Virginia (Hampshire) region: counties as they stood on 1 July '+y+', with present-day rivers, mountain ridges and gaps':'Map of the Virginia (Hampshire) region: historical county boundaries are turned off; present-day rivers, mountain ridges and gaps')}
  /* the boundary-date buttons sit with the map options, under Historical county boundaries (the Boundaries group) */
  function place(){const l=document.getElementById('c30l'),lb=l&&l.closest('label'),d=document.getElementById('bdsw');if(lb&&d&&d.previousElementSibling!==lb&&lb.parentNode)lb.after(d)}
  window.R3WORDS=function(){words();place()};[0,400,1500,4000].forEach(t=>setTimeout(place,t));
  function pressed(){words();if(bd)bd.querySelectorAll('button[data-d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.d===date)))}
  if(bd)bd.addEventListener('click',e=>{const b=e.target.closest('button[data-d]');if(!b||b.dataset.d===date)return;date=b.dataset.d;pressed();draw();queue();
    try{const q=new URLSearchParams(location.search);if(date==='1830')q.delete('bd');else q.set('bd',date);const s=q.toString();
      history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash)}catch(e){}});
  pressed();draw();
  /* Start and Reset (Michelle, 29 Dec 2026): centred on historical Hampshire County at 100%. C is the middle of the bounding box of Hampshire's 1830
     outline (Newberry Atlas: 39.089–39.648 N, 79.272–78.339 W); the same point is used for both boundary dates, so the view does not change
     when the date is switched (the 1810 outline reaches further east, to 78.264 W, a 3 km difference in the box centre). Patterson Creek stays in view. */
  return{F,C:[39.369,-78.806],draw,date:()=>date,at:(lat,lon)=>lat<40.15&&lon<-76.9};
})();
