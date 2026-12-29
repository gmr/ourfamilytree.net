
/* history notes for the old townships: shown in the township panel and in the shared township-only blocks (sources: Wikipedia articles citing Snyder, The Story of New Jersey's Civil Boundaries, and the other pages linked) */
/* data: served by /data.js */
/* data: served by /data.js *//* data: served by /data.js */
/* Counties on the overview map that the map data does not cover yet (no townships drawn). Records may
   name them as their county (the record tools accept the same list: EXTRA_COUNTIES in
   crates/oft-domain/src/records.rs). They are added to the county list here, in the website code; the stored
   data is not changed. Every location starts ticked (XON here; the New York
   ones use nyOn like the other New York counties). */
/* Legacy bold (Michelle, 21 Dec 2026), on screen only: the stored Morris place entries carry a few bold dates, acreages, lot numbers and
   a word that are not names. Bold stays only on what opens an entry (its heading or principal date); the others are shown in regular
   type. The stored records are not changed: this edits the page's own copy of the data after it loads, the words stay exactly as stored. */
try{R.forEach(r=>{r.items=r.items.map(t=>{return String(t).replace(/<b>([^<]*)<\/b>/g,(m,x,i)=>i===0?m:x)})})}catch(e){}
/* which research region the map opens on: Northern NJ & NY unless the address asks for the second region */
let R3BD0=null;/* the third region's boundary date from the address (?bd=1810), read before the address is rewritten */
try{R3BD0=new URLSearchParams(location.search).get('bd')}catch(e){}
try{const rg=new URLSearchParams(location.search).get('region');if(rg==='susq'||rg==='hamp')document.body.dataset.region=rg}catch(e){}
const EXTRA_COUNTIES={NJ:['Hudson','Hunterdon','Mercer','Middlesex','Monmouth','Somerset','Warren','Salem','Cape May','Cumberland'],NY:['Dutchess','Sullivan','Ulster','Steuben',
  /* the Upper Susquehanna & Southern Finger Lakes region (region2-map.js); Tioga is a county in both states, so its keys carry the state */
  'Broome','Tioga (NY)','Tompkins','Chemung','Schuyler','Cortland','Cayuga','Seneca','Chenango'],
  PA:['Bucks','Monroe','Northampton','Pike','Wayne','Bradford','Susquehanna','Tioga (PA)'],CT:['Fairfield','Litchfield','New Haven']};
const ST_ABBR={NY:'N.Y.',PA:'Pa.',CT:'Conn.'},XON=new Set();
(function(){const at=(after,list)=>{const i=MUN_ORDER.indexOf(after);list.filter(c=>!MUN_ORDER.includes(c)).forEach((c,j)=>MUN_ORDER.splice(i<0?MUN_ORDER.length:i+1+j,0,c))};
  at('Sussex',EXTRA_COUNTIES.NJ);at('Suffolk',EXTRA_COUNTIES.NY);at('',EXTRA_COUNTIES.PA);at('',EXTRA_COUNTIES.CT);
  Object.entries(EXTRA_COUNTIES).forEach(([st,l])=>l.forEach(c=>{if(!MUN_CTY[c])MUN_CTY[c]=c.replace(/ \((PA|NY)\)$/,'')+' County'+(ST_ABBR[st]?', '+ST_ABBR[st]:'');if(st!=='NY')XON.add(c)}))})();
/* Map places whose records had no modern municipality to be listed under (2 Dec 2026, approved
   filing of the 30 Nov review). Added here, in the website code; the stored PMAP data is not changed.
   D: Helmer Kent Sr. plantation, Beaver Brook (old Pequannock Twp.), approximate, in Rockaway Twp.
   K: David Kint land at Rockaway Neck, given by its old township (Hanover) only.
   R: Pompton Plains Reformed Church, Pequannock Twp. Keep in step with EXTRA_PMAP in records.rs. */
const EXTRA_PMAP={'m:D':['n','rockaway-twp'],'m:K':['t','hanover','morristown','denville','rockaway-twp','randolph','chatham-twp','chatham-borough'],'m:R':['n','pequannock']};
Object.entries(EXTRA_PMAP).forEach(([k,v])=>{if(!PMAP[k])PMAP[k]=v});
/* 20 Dec 2026: marker F is now Simon Kent/Mary [Kent] at Swine Field, no longer a named place in Pequannock; the stored entry for m:F is not used. Keep in step with records.rs. */
if(R.some(r=>r.k==='F'&&/^Simon Kent/.test(r.t||'')))delete PMAP['m:F'];
/* Deeds at a place outside the drawn municipalities (New York): listed with their county's
   county-level records. Keep in step with D_CTY in records.rs. */
const D_CTY={otn:'Rockland'};
/* Entries of a listed place kept out of the Records list: the 30 Nov 2026 review kept them pending
   (MD 0, MD 1, MD 12 at Place D). They still show in the place's window on the map, as before.
   Keep in step with REC_HOLD in records.rs. */
/* Consolidated corrections (Dec 2026): the compiler's working note "Michelle M. Roy transcription" (with the scan or
   sheet name after it) is kept in the stored citation, and in the connector, but not shown on the public pages. */
/* 18 Dec 2026 (Michelle approved): marker G (Jacob Kent house, Franklin Forge lot on Den Brook) is shown where Cooper Road crosses the Den Brook
   in the village of Franklin, Denville (40.873, -74.5104), not at the Hanover township point (40.868, -74.5). Display only: the stored
   dataset is unchanged, the place stays approximate (dashed ring) and no record or its place text changes. Remove this line to go back. */
if(typeof R!=='undefined')R.forEach(r=>{if(r.k==='G'&&r.lat===40.868&&r.lon===-74.5){r.lat=40.873;r.lon=-74.5104}});
/* 19 Dec 2026 (Michelle): marker names. Display only: the label and the pop-up and hover heading change; the stored dataset, the linked
   records, the historical dates in the records, the citations, the coordinates and the haplogroup assignments do not. Each line only acts while
   the stored label is still the old one. The old heading, where it described the place, is kept as the marker's note. Remove this block to go back. */
if(typeof R!=='undefined'&&typeof LBL!=='undefined')[['Q','Rockaway church 1744\u20131795','First Presbyterian Church of Rockaway'],['R','Pompton Plains church 1739\u20131781','Pompton Plains Reformed Church'],['K','David Kint 1833','David Kint/Sally (-?-), 1833 Probate'],['G','Jacob Kent 1791','Jacob Kent/Elizabeth Mitchell (1791)'],['D','Helmer Kent Sr. 1776\u20131810','Helmer Kent/Sarah Cook (1776\u20131810)'],['E','Isaac Kent 1817\u20131840','Isaac Kent/Casiah Sindle']].forEach(([k,o,n])=>{if(LBL[k]&&LBL[k][0]===o){LBL[k]=[n].concat(LBL[k].slice(1));const r=R.find(x=>x.k===k);if(r){if(!r.nb&&r.t&&r.t!==n)r.nb=r.t+'.';r.tn=n}}});
/* the Early Resident point James Kent (1781) at Ponds: its map label, hover text and pop-up heading (the register name in the Franklin box is unchanged) */
const RESPT_NM={PD1:'James Kent/Catherine Parleman'};
const TRANSCR_NOTE=/\s*Michelle M\. Roy transcription(?:\s*\([^)]*\))?(?:;[^.]*)?\.?\s*$/;
TLR.forEach(r=>{if(typeof r[11]==='string'&&TRANSCR_NOTE.test(r[11]))r[11]=r[11].replace(TRANSCR_NOTE,'').trim()});
/* Preview 9.37 (display only, the stored records are unchanged): tax list (RATS) entries are shown like main-list
   tax records. C1: a note that is not a book-and-page reference (it does not start with a book number) is labelled
   Note, not Citation. C2: the compiler credit is hidden on these citations too. C3: the month stated in the entry
   ("tax list, Jul, name only") is shown with the year, as for main-list records (the year cell keeps its text). */
const p6isref=t=>/^\s*\d/.test(String(t||''));
const p6cred=t=>String(t||'').replace(TRANSCR_NOTE,'').trim();
const P6MON={jan:'Jan',feb:'Feb',mar:'Mar',apr:'Apr',may:'May',jun:'Jun',jul:'Jul',aug:'Aug',sep:'Sep',oct:'Oct',nov:'Nov',dec:'Dec'};
const p6mon=r=>{const m=/^tax list,\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.exec(String(r[2]||''));return m&&r[1]&&!r[4]?P6MON[m[1].toLowerCase()]+' '+r[1]:''};
const REC_HOLD=new Set(['sccd689ee2beac12e','s32cc6ef3f35c7f1b','sa990d8529a862e7c']);
/* Filing decisions of 30 Nov 2026 and 2 Dec 2026 (records review), by record id. Display only: no
   record, citation or id is changed, and nothing here changes whether a record is listed, so
   records.rs needs no counterpart.
   HIST_TW: old townships with no present-day municipality drawn; each gets its own heading under
   its county. REC_TW: [old township, county block the entry otherwise falls in]. An entry whose
   own county differs from the old township's county stays there too (T 276: Morris as written). */
const HIST_TW={franklin:{n:'Franklin Twp.',c:'Bergen',h:'franklin'},
  newtown:{n:'Newton (New Town) Twp.',c:'Sussex',h:'newtown',note:'The 1793 militia entry for Simon Kent names Morris County as written and is also listed under Morris County. New Town was in Morris Co. 1751–53 and in Sussex Co. by 1793.'},
  wantage:{n:'Wantage Twp.',c:'Sussex',h:'',note:'The 1830 census gives “Wantage (portions of Newtown)”.'}};
const REC_TW={'s5b7baa7c6ccbaa30':['franklin','Bergen'],'sdb1419cfe0b5c43b':['franklin','Bergen'],'s2e962453ca3ded7b':['franklin','Bergen'],
  's4b3c67bed49627b0':['newtown','Sussex'],'s202bf0bb48400f67':['newtown','Sussex'],'s3a6ddd643094ae38':['newtown','Morris'],
  'sdce39a0a6493ad08':['wantage','Sussex']};
/* Consolidated corrections (Dec 2026): Pompton Twp. (Bergen) and Roxbury Twp. (Morris) get their own historical
   township headings, like Franklin. A record goes under one of these headings only when its own township field
   names it (franklin), or when its place as written begins with the township's name and its county as written is
   that township's county (Pompton Twp., "Pomptontax", Roxbury Twp., Roxbury). Display only: no record is changed. */
/* Histories approved by Michelle 7 Dec 2026 (Phase 9 Batch 4, option A), from Snyder's tables. Kept here because the
   connector can change only the 23 existing township histories (update_township_history refuses new keys); move them to
   OLDTW once a key can be added there. */
const SNY='https://www.nj.gov/dep/njgs/enviroed/oldpubs/bulletin67.pdf';
HIST_TW.pompton={n:'Pompton Twp.',c:'Bergen',h:'',ht:'Pompton Twp., Bergen Co., was formed 10 Apr 1797 from Franklin and Saddle River Twps. and incorporated 21 Feb 1798. Part went to West Milford Twp. in 1834, and in 1837 it was set off to Passaic Co. Pompton Lakes borough was formed from it in 1895; in 1918 the rest was divided into Bloomingdale, Ringwood and Wanaque boroughs, with the remainder to Pompton Lakes. Not the same place as Pompton Plains, in Pequannock Twp., Morris Co.',hs:[["Snyder, The Story of New Jersey's Civil Boundaries, p. 211",SNY]]};
HIST_TW.roxbury={n:'Roxbury Twp.',c:'Morris',h:'',ht:'Roxbury Twp., Morris Co., was formed 24 Dec 1740 from Morris Twp. and received part of Pequannock and Hanover Twps. in 1758; it was incorporated 21 Feb 1798. Parts went to Washington Twp. (1798), Chester Twp. (1799) and Jefferson Twp. (1804), and later to Mount Olive Twp. (1871) and to Mount Arlington and Netcong boroughs (1890–1894).',hs:[["Snyder, The Story of New Jersey's Civil Boundaries, p. 197",SNY]]};
const TW_PLACE={pompton:/^Pompton(?!\s*Plains)/i,roxbury:/^Roxbury\b/i};
if(typeof RID!=='undefined'&&RID.T)TLR.forEach((r,ix)=>{const id=RID.T[ix];if(!id||REC_TW[id])return;
  let k=HIST_TW[r[12]]?r[12]:'';if(!k&&!r[12])k=Object.keys(TW_PLACE).find(q=>HIST_TW[q].c===r[13]&&TW_PLACE[q].test(r[4]||''))||'';
  if(k&&HIST_TW[k].c===r[13])REC_TW[id]=[k,r[13]]});
/* A second listing in another county's block, with a note (T 482: county of record Tioga, N.Y.;
   David Kent "of [Steuben?] Co."). */
const REC_ALSO={'s6f1c23e53597052d':{from:'Tioga (NY)',to:'Steuben',note:'Also listed here at David Kent’s stated residence: the deed calls him “of [Steuben?] Co.” (reading uncertain). It is filed under Tioga County, N.Y., the county of the record.'}};
/* Church records filed at the church, not at the place group they were entered under (MD 2: 1781
   marriage at Pompton Plains, 1786 baptism at Parsippany, Hanover Twp.; no residence stated).
   at: [municipality, map place key or '', place text when no map place]. */
const REC_AT={'s72f799711a6b8897':{from:'D',at:[['pequannock','R',''],['hanover','','Parsippany church, Hanover Twp. (not marked on the map)']]}};
const stateOf=c=>{for(const[st,l]of Object.entries(EXTRA_COUNTIES))if(l.includes(c))return st;return (typeof NYSET!=='undefined'&&NYSET.includes(c))?'NY':'NJ'};
const histSrc=a=>a.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('; ');
function tfHist(k){const mk=TFMUN[k];if(mk&&typeof MUN!=='undefined'&&MUN[mk])return`<p class="twh"><b>History.</b> ${MUN[mk].h}</p><p class="twsrc">Sources: ${histSrc(MUN[mk].s)}</p>`;const kk=k==='ny1'?'orangetown':k,o=OLDTW[kk];return o?`<p class="twh"><b>History.</b> ${o.h}</p><p class="twsrc">Sources: ${histSrc(o.s)}</p>`:''}
function shHist(b){const seen=new Set(),out=[];[...b.names].forEach(n=>{const k=OLDKEY[String(n).toLowerCase().replace(/ twp\.?.*$/,'').replace(/ \(.*$/,'').trim()];if(k&&!seen.has(k)&&OLDTW[k]){seen.add(k);out.push(OLDTW[k])}});return out.length?`<p class="twh"><b>History.</b> ${out.map(o=>o.h).join(' ')}</p><p class="twsrc">Sources: ${histSrc(out.flatMap(o=>o.s))}</p>`:''}
/* ---- Shared township-only blocks: a record given only by an old township (e.g. Caldwell Twp., Acquackanonk, Newark/Bloomfield) is listed ONCE per county
   in a block at the top, not repeated under every modern municipality it could lie in. Display only; no record data is changed. ---- */
const shTwName=t=>String(t).replace(/<[^>]+>/g,'').replace(/\s*\((?:the )?(?:old )?township.*\)$/i,'').replace(/ (Twp\.|Township|township)$/,'').trim();
function shPlan(ids,coll){/* coll(m) -> rows with .k (unique record key) and .sh (township only); returns {own:Map m->rows, blocks:[{sig,ms,rows,names}], of:Map m->[block]} */
  const own=new Map(),where=new Map(),first=new Map();
  ids.forEach(m=>{const rs=coll(m);own.set(m,rs.filter(r=>!r.sh));
    rs.filter(r=>r.sh).forEach(r=>{if(!where.has(r.k)){where.set(r.k,[]);first.set(r.k,r)}where.get(r.k).push(m)})});
  const bySig=new Map();
  where.forEach((ms,k)=>{const r=first.get(k);if(ms.length<2){own.get(ms[0]).push(r);return}
    const sig=ms.slice().sort().join('|');if(!bySig.has(sig))bySig.set(sig,{sig,ms:ms.slice(),rows:[],names:new Set()});const b=bySig.get(sig);b.rows.push(r);if(r.tw)b.names.add(shTwName(r.tw))});
  const blocks=[...bySig.values()].sort((a,b)=>b.ms.length-a.ms.length||b.rows.length-a.rows.length);
  const of=new Map();blocks.forEach((b,i)=>{b.id='sh-'+(window.__shN=(window.__shN||0)+1);b.ms.forEach(m=>{if(!of.has(m))of.set(m,[]);of.get(m).push(b)})});
  return{own,blocks,of}}
const shTitle=b=>{const n=[...b.names].filter(Boolean),pl=[...new Set(b.rows.filter(r=>r.pk).map(r=>'Place '+r.pk))];return n.length?'Historical '+n.slice(0,4).join(' / ')+(n.length>4?' and others':'')+' township-only records'+(pl.length?' (with '+pl.join(', ')+')':''):'Shared township-only records: '+pl.join(', ')};
const shApplies=b=>{const q=[...new Set(b.rows.map(r=>r.q).filter(Boolean))].sort((x,y)=>TFT.findIndex(z=>z[0]===x)-TFT.findIndex(z=>z[0]===y)).map(x=>TFLAB[x]||'Misc');return 'applies to '+b.ms.length+' modern municipalities'+(q.length?'; '+q.join(', '):'')};
const shRef=(bs,noun)=>{noun=noun||['record','records'];return bs.length?`<p class="shref">Plus ${bs.map(b=>`<a href="#${b.id}" data-sh="${b.id}">${b.rows.length} shared ${b.rows.length===1?noun[0]:noun[1]}</a> in “${shTitle(b)}” (${shApplies(b)})`).join('; ')}, listed once in the shared ${bs.length>1?'blocks':'block'} for this county and not counted above.</p>`:''};
document.addEventListener('click',e=>{const a=e.target.closest('a[data-sh]');if(!a)return;const d=document.getElementById(a.dataset.sh);if(d){e.preventDefault();d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}});
/* county-only links from a location's notice: open the county block and go to it */
document.addEventListener('click',e=>{const a=e.target.closest('a[data-co]');if(!a)return;
  const c=a.dataset.co,h=document.getElementById('cosec-'+c);
  ['co-'+c,'co-np-'+c].forEach(id=>{const d=document.getElementById(id);if(d)d.open=true});
  if(h){e.preventDefault();h.scrollIntoView({behavior:'smooth',block:'start'})}});
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */Object.entries(TG).forEach(([g,t])=>{const m=t.ids.map(i=>PL[i]);TGP[g]=[t.n,m.reduce((a,x)=>a+x[1],0)/m.length,m.reduce((a,x)=>a+x[2],0)/m.length,'deed',t.note,t.core]});
TGP.acquackanonk[1]=40.848;TGP.acquackanonk[2]=-74.180; /* marker set in the middle of old Acquackanonk, clear of the Little Falls section */
const rowsG=g=>TG[g].ids.flatMap(i=>rows(i));
/* data: served by /data.js */
/* data: served by /data.js */
/* hover pop-up for markers */
function tipEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function tipText(h,n){n=n||200;const d=document.createElement('div');d.innerHTML=h;const t=d.textContent.replace(/\s+/g,' ').trim();return t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t}
function tipShow(html,e){const t=document.getElementById('tip');t.innerHTML=html;t.style.display='block';tipMove(e)}
/* the hover box stays inside the map while pointing at the map (Phase 3, 3 Dec 2026), otherwise inside the window */
function tipMove(e){const t=document.getElementById('tip');if(t.style.display!=='block')return;const w=t.offsetWidth,h=t.offsetHeight;
  const m=e.target&&e.target.closest&&e.target.closest('#map'),r=m?m.getBoundingClientRect():null;
  const L=Math.max(8,r?r.left+6:8),T=Math.max(8,r?r.top+6:8),R=Math.min(innerWidth-8,r?r.right-6:innerWidth-8),B=Math.min(innerHeight-8,r?r.bottom-6:innerHeight-8);
  let x=e.clientX+16,y=e.clientY+16;if(x+w>R)x=e.clientX-w-16;if(x<L)x=Math.max(L,Math.min(x,R-w));if(y+h>B)y=e.clientY-h-16;if(y<T)y=Math.max(T,Math.min(e.clientY+16,B-h));
  t.style.left=x+'px';t.style.top=y+'px'}
function tipHide(){const t=document.getElementById('tip');if(t)t.style.display='none'}
function tipHook(g,fn){g.addEventListener('mouseenter',e=>tipShow(fn(),e));g.addEventListener('mousemove',tipMove);g.addEventListener('mouseleave',tipHide);
  g.addEventListener('focus',()=>{if(g.matches(':focus-visible')){const b=g.getBoundingClientRect();tipShow(fn(),{clientX:b.right,clientY:b.top})}});g.addEventListener('blur',tipHide);
  g.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')tipHide()})}
/* a lettered place's basis, plus its note when it has one (marker O, 19 Dec 2026: exact location undetermined) */
const rBas=r=>(BASIS[r.b]||'')+(r.nb?'. '+tipEsc(String(r.nb).replace(/\.\s*$/,'')):'');
function tipR(r){if(mEmpty(r))return `<div class="th"><span class="tn" style="background:var(--muted)">${r.k}</span><span>Place ${r.k}: ${tipEsc(r.tn||r.t)}</span></div><div class="tb">${rBas(r)}</div><div class="tm">No records are listed at this place at present. The marker and label show where the place is; they do not mean records are attached.</div>`;const all_=mItems(r),its=all_.filter(inYr),hid=all_.length-its.length,n=4;
  return `<div class="th"><span class="tn" style="background:var(--pin)">${r.k}</span><span>Place ${r.k}: ${tipEsc(r.tn||r.t)}</span></div><div class="tb">${rBas(r)}</div><ul>${its.slice(0,n).map(i=>`<li>${tipEsc(tipText(i))}</li>`).join('')}</ul>${its.length>n?`<div class="tm">+${its.length-n} more. Click for a window listing them all.</div>`:'<div class="tm">Click for a window listing them all.</div>'}${hid?`<div class="tm">${hid} more outside the selected years.</div>`:''}`}
function tipE(id,p,r){const n=6;
  const rs=r.slice().sort((a,b)=>a[1]-b[1]);
  return `<div class="th"><span class="tn" style="background:var(--accent)">&nbsp;</span><span>${tipEsc(p[0])}</span></div><div class="tb">Township as recorded in the deeds</div><div class="tw">Places named: ${tipEsc(TG[id].ids.map(i=>PL[i][0]).join('; '))}</div><ul>${rs.slice(0,n).map(x=>`<li>${x[1]} · ${tipEsc(tipText(x[3],110))} <span style="color:var(--muted)">(${tipEsc(x[2])}${x[4]?', '+tipEsc(x[4])+' ac':''})</span></li>`).join('')}</ul>${rs.length>n?`<div class="tm">+${rs.length-n} more. Click for the full list.</div>`:'<div class="tm">Click for a window listing them all.</div>'}`}
/* data: served by /data.js */
/* data: served by /data.js */
/* people from the tax ratables (Pequannock ratable books and the ratable notes in the Morris records): township only, no lot */
/* data: served by /data.js */
/* RATS (in the dataset) holds every tax row, including Caldwell Books 504-512, Acquackanonk Book 498, the workbook "Tax Ratables" rows, "Tax List, Vol. 2" and the Morris and Timeline tax lists. Keep record data in datasets, not in this script. */
/* data: served by /data.js */
/* data: served by /data.js */
Object.assign(RTW,RTWX);
/* data: served by /data.js */
/* data: served by /data.js */
/* present townships each old ratable township could lie in (proposed, same logic as the deed filter) */
/* data: served by /data.js */
const ratTwOn=k=>RTM[k]?RTM[k].some(m=>munOn.has(m)):cActive(RTC[k]||'Essex');
const ratTw=k=>RATS.filter(r=>r[5]===k);
let ratOn=true;
const isRatItem=i=>/^(Pequannock ratables:|Ratables:)/.test(i.replace(/<[^>]+>/g,''));
let courtOn=true,miscOn=true;
const plain=i=>i.replace(/<[^>]+>/g,'');
const isWill=i=>/inventory of Helmer|^Will proved|will dated, Chatham/.test(plain(i));
const isCourt=i=>/Common Pleas|Orphans.{1,2}Court|3 Nov 1795: division/.test(plain(i))||isWill(i);
const isMisc=i=>/associators list|Rockaway church member|baptiz|marry at|m\. Penelope|pledges|church members|tax lists and census|^Nearby: the Aaron Kerris/.test(plain(i));
let bmdOn=true;const isBMD=i=>/baptiz|marry|m\. Penelope|m\. Mary Bastedo|marriage index/.test(plain(i));
/* data: served by /data.js */const bgOf=x=>/marry|\bm\. |marriage index/.test(plain(x))?'Marriages':'Births and baptisms';
const itemsOf=r=>r.items.filter(i=>(ratOn||!isRatItem(i))&&(courtOn||!isCourt(i))&&((isBMD(i)?bmdOn:miscOn)||!isMisc(i))&&(landOn||isRatItem(i)||isCourt(i)||isMisc(i)));
/* 10 Dec 2026 (Michelle, plan C option B): a structured record may name a lettered place (TLR field 15).
   It is then shown at that lettered marker AND at its township circle, as before. It stays one record:
   the Records page lists it once (with an "also at Place X" note) and every total counts it once.
   LKY: the item's year from the record's year field (0 = undated), so filters and the Early Kent ring
   use the record's own date. LKID: the record id, for the pop-up. */
const LKY=new Map(),LKID=new Map(),LKL=new Map();let LK=null;
const tlrTwName=r=>{const k=Object.keys(TF).find(k=>{const t=TF[k];return (r[12]&&k===r[12])||(t.rat||[]).includes(r[12])||(t.tn&&!r[12]&&t.tn.test(r[4]))});return k?TF[k].n:(r[4]||'')};
/* the line a record shows at a map marker, by page id (shared by map-entry rids and the Isaac Kent lot list) */
function ridLine(id){const di=(RID.D||[]).indexOf(id),ti=(RID.T||[]).indexOf(id),ai=(RID.A||[]).indexOf(id);let h=null,yr=0,q='deeds';
      if(di>=0){const d=D[di],tw=PL[d[0]]?PL[d[0]][0]:'';yr=d[1]||0;
        h='<b>'+tipEsc(String(d[1]||'n.d.'))+'</b>, '+tipEsc(d[2])+': '+endDot(tipEsc(d[3])+(d[4]?' ('+tipEsc(d[4])+' ac)':''))+yLink(d[5])+(tw?' <span class="also">also listed under '+tipEsc(tw)+'</span>':'')}
      else if(ai>=0&&typeof RATS!=='undefined'&&RATS[ai]){const x=RATS[ai],tw=(typeof RTW!=='undefined'&&RTW[x[5]])?RTW[x[5]].n:'';yr=x[1]||0;q='rat';
        h='<b>'+tipEsc(String(x[1]||'n.d.')+(x[4]?'\u2013'+x[4]:''))+'</b>, Tax ratable: '+tipEsc(x[0])+(x[3]?' '+tipEsc(x[3]):'')+(x[2]?', '+tipEsc(String(x[2]).replace(/^tax list, /,'')):'')+(tw?' <span class="also">also listed under '+tipEsc(tw)+' tax ratables</span>':'')}
      else if(ti>=0){const x=TLR[ti],nm=((x[7]||'')+' '+(x[8]||'')).trim(),tw=tlrTwName(x),u=x[10];yr=x[6]||0;q=x[0];
        h='<b>'+tipEsc(x[5]||(x[6]||'n.d.'))+'</b>, '+tipEsc(x[2])+(x[11]?' ('+tipEsc(x[11])+')':'')+': '+endDot(tipEsc(nm)+(x[9]?'. '+tipEsc(x[9]):''))
          +(u&&/^https?:\/\//.test(u)?' <a href="'+u.replace(/"/g,'%22')+'" target="_blank" rel="noopener">'+(/library\/books/.test(u)?'book':'image')+'</a>':'')+(tw?' <span class="also">also listed under '+tipEsc(tw)+'</span>':'')}
      return h?{h,yr,q}:null}
function linksOf(r){if(!LK){LK={};if(typeof TLR!=='undefined')TLR.forEach((x,ix)=>{const L=x[14];if(typeof L!=='string'||!L)return;
  const nm=((x[7]||'')+' '+(x[8]||'')).trim(),tw=tlrTwName(x),u=x[10];
  const h='<b>'+tipEsc(x[5]||(x[6]||'n.d.'))+'</b>, '+tipEsc(x[2])+(x[11]?' ('+tipEsc(x[11])+')':'')+': '+endDot(tipEsc(nm)+(x[9]?'. '+tipEsc(x[9]):''))
    +(u&&/^https?:\/\//.test(u)?' <a href="'+u.replace(/"/g,'%22')+'" target="_blank" rel="noopener">'+(/library\/books/.test(u)?'book':'image')+'</a>':'')
    +(tw?' <span class="also">also listed under '+tipEsc(tw)+'</span>':'');
  LKY.set(h,x[6]||0);LKID.set(h,(RID.T||[])[ix]);if((RID.T||[])[ix])LKL.set(RID.T[ix],L);(LK[L]=LK[L]||[]).push({h,q:x[0]})});
  /* 19 Dec 2026: a map-entry letter may carry rids (page ids of existing records) to show at its marker. A land deed (D)
     or tax-list row has no lettered place field, so this adds no field to the record: it is shown at the marker and
     stays in its township list as before ("also listed under"). */
  if(typeof R!=='undefined'&&typeof D!=='undefined')R.forEach(m=>{if(!Array.isArray(m.rids))return;
    m.rids.forEach(id=>{const o=ridLine(id);if(!o)return;LKY.set(o.h,o.yr);LKID.set(o.h,id);LKL.set(id,m.k);(LK[m.k]=LK[m.k]||[]).push({h:o.h,q:o.q})})})}
  return LK[r.k]||[]}
/* Isaac Kent/Casiah Sindle (marker E), private preview 20 Dec 2026. DISPLAY ONLY: the lot list below is Michelle's specification of
   20 Dec 2026; no record is changed and none is added. One principal marker (E); its lots are drawn as numbered dots only while E
   is selected. Every dot is a placement basis from the deeds' own words, not a surveyed point: none is geographically anchored yet.
   loc: 'approx' (placed by description), 'shape' (the deed's courses close, so the shape is established, but the location is still
   approximate), 'plotted' (shape AND geographic anchor; no lot qualifies yet), 'none' (no dot).
   ds: 'estate' (still his at his death), 'sold' (sold in his lifetime), 'unk' (not stated).
   a: the existing place the dot is drawn beside (a lettered marker or a PL place); o: a small drawing offset in pixels so the numbers stay apart. */
const ISAAC_E_LABEL='Isaac Kent/Casiah Sindle';
const ISAAC_E_NOTE="Isaac's wife is named Casiah or Kaziah in the deeds. Her maiden surname, Sindle, is based on family research and has not yet been verified in an original record.";
const ISAAC_E=[
 {n:1,t:'The Passaic bank lot, 12.37 of 24.74 acres',how:'Bought of Joseph Collyer in 1817, with Christopher Sindle. The 1842 notice recites the purchase and his share at his death.',loc:'approx',ds:'estate',a:{mk:'E'},o:[-24,22],
  basis:'Approximate. Pequannock, on the bank of the Passaic.',rids:['1b61fa11-6861-43c1-95e3-57c408570753','se0d7594db61812ef']},
 {n:2,t:'8.34 acres west of Philip J. Schuyler',how:'Bought 1826; sold before 1836.',loc:'approx',ds:'sold',a:{ll:[40.952,-74.3]},o:[-24,22],from:'F',
  basis:'Approximate. Pequannock. The middle third of a 25-acre lot: Y. A. Mandeville north, Nathaniel Crane south, Barney Debow east, Paul Debow west.',
  rids:['bc218a64-44f6-405a-8e2d-1b247abaec49','s6d0cd33278517010','4b4eb2dd-5792-432f-877f-c8dbabd8aeb8','se0d7594db61812ef','f161d960-77d1-492d-b6d9-29decffc599d']},
 {n:3,t:'45.50 acres, part of Peter Van Ness\u2019s farm',how:'Bought 1823.',loc:'shape',ds:'estate',a:{pl:'fai'},o:[14,-30],
  basis:'Shape established, location approximate. Five courses from a corner of Peter Sandford\u2019s land, 22 links from a chestnut tree; John Van Ness\u2019s line east, a public road west. The courses are described, but the lot is not yet anchored to a modern place.',
  rids:['s0d2848680f45cd1a','se0d7594db61812ef']},
 {n:4,t:'The \u201cgreat piece\u201d, 16.47 acres',how:'Bought of Pearce 1830.',loc:'approx',ds:'estate',a:{pl:'fai'},o:[-26,24],
  basis:'Approximate. Located but not yet drawn: the meadows on the south bank of the Passaic between Pine Brook and Fairfield church, bounded by the great ditch and Green Brook. Lot 14 inside it, 3.28 acres, has courses that close.',
  rids:['se0d7594db61812ef']},
 {n:5,t:'2 acres bought of Peter Sandford, set off as lot 6',how:'Bought 16 June 1828.',loc:'shape',ds:'estate',a:{pl:'fai'},o:[36,-22],
  basis:'Shape established, location approximate. Four courses, a parallelogram 5.50 by 3.68 chains on the west side of a public road; corners on lot 3. The lot is not yet anchored to a modern place.',
  rids:['se0d7594db61812ef']},
 {n:6,t:'14 acres sold to William M. Miller',how:'Sold 1828.',loc:'approx',ds:'sold',a:{pl:'cal'},o:[-22,-8],
  basis:'Approximate. Caldwell, placed by Miller\u2019s own holdings.',
  rids:['s4b463a7ad9a56890','s48a2247aef2bdb24','sc08623ab80607e11','sf2c89174ab96ee10']},
 {n:7,t:'2 acres sold to James C. Fallowfield',how:'Sold 1816.',loc:'approx',ds:'sold',a:{pl:'cal'},o:[22,12],
  basis:'Approximate. Caldwell.',rids:['s684b785a74f34a3c']},
 {n:8,t:'25.69 acres sold to John Vreeland Junior',how:'Sold 1830.',loc:'approx',ds:'sold',a:{pl:'eba'},o:[0,0],
  basis:'Approximate. The east bank of the Passaic.',rids:['s1128e446193cf8a0']},
 {n:9,t:'The lots on the road to Little Falls, under half an acre in all',how:'The linked deeds record two purchases (1830) and two sales (1830 and 1832). They do not show that every lot he bought was sold, so what became of the lots is uncertain.',loc:'approx',ds:'unc',a:{pl:'isa'},o:[0,0],
  basis:'Approximate. Caldwell.',rids:['s848b24deea1aa63a','s3c13a33c5bb44054','sa32341493af686b7','sf260a423d8316fe3']},
 {n:10,t:'Bought of Israel Crane',how:'The deed has never been found.',loc:'none',ds:'unk',a:null,o:[0,0],
  basis:'Unlocated: it is listed here without a dot.',rids:['sc08623ab80607e11']}
];
/* Former marker F (Isaac Kent 8.34 ac, Pequannock) is now lot 2 of marker E: F is not drawn or listed on the map, but its entry, coordinates, citations and place-letter records are all kept (display only). The letter F is not reused. */
(typeof R!=='undefined'?R:[]).forEach(r=>{if(r.k==='F'&&!/^Simon Kent/.test(r.t||''))r.mrg='E'});
/* label to the west of the pin, so the lot dots 3 and 5 (Fairfield side) never sit on it */
if(typeof LBL!=='undefined'&&LBL.E&&LBL.E[0]===ISAAC_E_LABEL)LBL.E=[ISAAC_E_LABEL,-19,3,'end'];
const ISAAC_LOC={approx:'Approximate location',shape:'Shape established; location approximate',plotted:'Plotted',none:'Unlocated'};
const ISAAC_DS={estate:'Still his at his death',sold:'Sold in his lifetime',unc:'Disposition uncertain',unk:'Disposition unknown'};
const isaacXY=c=>{if(!c.a)return null;let la,lo;if(c.a.ll){la=c.a.ll[0];lo=c.a.ll[1]}else if(c.a.mk){const m=R.find(r=>r.k===c.a.mk);if(!m)return null;la=m.lat;lo=m.lon}
  else{const q=typeof PL!=='undefined'&&PL[c.a.pl];if(!q)return null;la=q[1];lo=q[2]}
  const[x,y]=P(la,lo);return[x+c.o[0],y+c.o[1]]};
const isaacRecs=c=>c.rids.map(id=>{const o=ridLine(id);return o?{id,h:o.h}:null}).filter(Boolean);
/* the former marker F, kept here so that lot 2 does not depend on what the letter F is used for now (20 Dec 2026: F is reused for Swine Field; the audit log keeps F's earlier use) */
const F_OLD={t:'Isaac Kent 8.34 ac, west of Philip J. Schuyler, Pequannock',src:'Morris_deed_1836_Colfax_to_Doremus…; Deeds_for_David_Kent… row 174'};
function isaacFrom(k){const f=k==='F'?F_OLD:R.find(r=>r.k===k);if(!f)return'';return `<p class="ppf"><i>Carried over from the former marker ${k} (${tipEsc(f.t)}), with its records, citations and location unchanged. Source: ${tipEsc(f.src||'')}</i></p>`}
function isaacLotHtml(c){const recs=isaacRecs(c);
  return `<div class="ppl"><p><span class="ppn ds-${c.ds}${c.loc==='shape'?' shp':''}">${c.n}</span> <b>${c.t}</b></p>`
   +`<p class="pps"><span class="ppb ds-${c.ds}">${ISAAC_DS[c.ds]}</span> <span class="ppb loc-${c.loc}">${ISAAC_LOC[c.loc]}</span></p>`
   +`<p>${tipEsc(c.how)} ${tipEsc(c.basis)}</p>`
   +(c.from?isaacFrom(c.from):'')
   +(recs.length?`<ul>${recs.map(x=>`<li>${x.h}</li>`).join('')}</ul>`:'')+`</div>`}
function isaacHtml(r){const grp=(h,ds)=>{const L=ISAAC_E.filter(c=>c.ds===ds);return L.length?`<h4 class="pph">${h}</h4>${L.map(isaacLotHtml).join('')}`:''};
  return `<p>${rBas(r)}.</p><p class="ppc">${tipEsc(ISAAC_E_NOTE)}</p>`
   +`<p>One marker for the man, not one for each lot. While it is selected, his lots show as numbered dots, numbered as below. A dashed ring means the location is approximate; a square dot means the deed\u2019s courses close, so the shape is established, but the lot is not yet anchored to a place on the map. No lot is plotted yet. Burgundy: still his at his death. Navy: sold in his lifetime. Grey: what became of the lot is uncertain (lot 9) or unknown (lot 10). Lot 10 is unlocated and has no dot. Lot 2 is the former marker F.</p>`
   +grp('Still his at his death','estate')+grp('Sold in his lifetime','sold')+grp('Disposition uncertain','unc')+grp('Disposition unknown','unk')}
function isaacRids(){const s=new Set();ISAAC_E.forEach(c=>c.rids.forEach(id=>{if(ridLine(id))s.add(id)}));return[...s]}
function isaacDots(W,H){const key='m:E';if(sel!==key)return;const e=R.find(r=>r.k==='E');if(!e||!mShow(e))return;
  ISAAC_E.forEach(c=>{if(c.loc==='none')return;const xy=isaacXY(c);if(!xy)return;const[x,y]=xy;if(x<0||x>W||y<0||y>H)return;
    const g=el('g',{class:'mk ppd ds-'+c.ds+' loc-'+c.loc,tabindex:0,role:'button','aria-label':'Lot '+c.n+' of Isaac Kent: '+c.t+'. '+ISAAC_LOC[c.loc]+'. '+ISAAC_DS[c.ds]+'.','data-lot':c.n});
    el('circle',{class:'ppr',cx:x,cy:y,r:13},g);
    c.loc==='shape'?el('rect',{class:'ppb2',x:x-8,y:y-8,width:16,height:16,rx:3},g):el('circle',{class:'ppb2',cx:x,cy:y,r:8.5},g);
    const t=el('text',{x,y:y+3.6,'text-anchor':'middle',class:'ppt'},g);t.textContent=c.n;el('circle',{class:'hit',cx:x,cy:y,r:17},g);
    const pop=()=>{tipHide();popShow('Isaac Kent lot '+c.n,isaacLotHtml(c),popHide,'',isaacRecs(c).map(z=>z.id))};
    g.addEventListener('click',pop);g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pop()}});
    tipHook(g,()=>`<div class="th"><span class="tn ppn ds-${c.ds}${c.loc==='shape'?' shp':''}">${c.n}</span><span>${c.t}</span></div><div class="tb">${ISAAC_DS[c.ds]}. ${ISAAC_LOC[c.loc]}.</div><div class="tm">Click for the lot and its records.</div>`)})}
const lkOn=q=>q==='deeds'?landOn:q==='rat'?ratOn:q==='court'?courtOn:q==='bmd'?bmdOn:miscOn;
/* the items a lettered marker shows: its own entries, then the structured records that name it */
const mItems=r=>itemsOf(r).concat(linksOf(r).filter(l=>lkOn(l.q)).map(l=>l.h));
const mEmpty=r=>!r.items.length&&!linksOf(r).length;
const mId=(r,i)=>LKID.has(i)?LKID.get(i):(RID.M[r.k]||[])[r.items.indexOf(i)];
const ratRows=()=>RATS.filter(r=>((showUnd&&r[1]===0)||(r[1]<=y1&&(r[4]||r[1])>=y0))&&ratTwOn(r[5])).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]);
const isTL=r=>/tax list/i.test(r[2]);const ratKind=r=>isTL(r)?'<span class="kd tl">tax list</span>':'<span class="kd">ratable</span>';
function renderRatList(){const rows=ratRows();document.getElementById('ratdet').hidden=!ratOn;
  const tws=RTO.filter(k=>rows.some(r=>r[5]===k));
  document.getElementById('ratn').textContent=rows.length+(rows.length===1?' entry':' entries')+' in '+tws.length+(tws.length===1?' township':' townships')+', years selected';
  document.getElementById('rattb').innerHTML=rows.length?tws.map(k=>{const rs=rows.filter(r=>r[5]===k),t=RTW[k];
    return `<tr><th colspan="4" class="twh" id="rat-${k}">${t.n} <span class="bs">${rs.length} ${rs.length===1?'entry':'entries'} &middot; ${t.w}${RTC[k]?' &middot; shown with '+RTC[k]+' County':''}</span> <a class="totop" href="#ratjump">top of list &uarr;</a></th></tr><tr><td colspan="4" class="why2">${t.note}</td></tr>`+rs.map(r=>`<tr><td class="y">${r[1]||'n.d.'}${r[4]?'–'+r[4]:''}</td><td>${r[0]}</td><td>${ratKind(r)} ${r[2].replace(/^tax list, /,'')}${yLink(r[7])}</td><td class="b">${r[3]||'—'}</td></tr>`).join('')}).join(''):'<tr><td colspan="4" class="empty">Nothing falls in the selected years and townships.</td></tr>';
  document.getElementById('ratjump').innerHTML=tws.length?'<span class="arrl">Jump to:</span>'+tws.map(k=>`<a class="chip" href="#rat-${k}">${RTW[k].n.replace(/ \((Essex|Bergen|Sussex) Co\.\)/,'')} <span class="jn">${rows.filter(r=>r[5]===k).length}</span></a>`).join(''):''}
/* one brown square per old township; Pequannock keeps its fixed spot, the others sit beside their marker */
const RPOS={westfield:{get ll(){return [TGP.westfield[1],TGP.westfield[2]]},dx:18,dy:-16,core:1},newprov:{get ll(){return [TGP.newprov[1],TGP.newprov[2]]},dx:18,dy:-16,core:1},saddle:{get ll(){return [TGP.saddle[1],TGP.saddle[2]]},dx:18,dy:-16,core:1},newark:{get ll(){return [TGP.newark[1],TGP.newark[2]]},dx:18,dy:-16,core:1},bloomfield:{get ll(){return [TGP.bloomfield[1],TGP.bloomfield[2]]},dx:18,dy:-16,core:1},livingston:{get ll(){return [TGP.livingston[1],TGP.livingston[2]]},dx:18,dy:-16,core:1},springfield:{get ll(){return [(TGP.westfield[1]+TGP.newprov[1])/2,(TGP.westfield[2]+TGP.newprov[2])/2]},dx:18,dy:-16,core:1},pequannock:{ll:[40.948,-74.395],dx:0,dy:0,c:['Morris'],core:0},franklin:{ll:[40.995,-74.17],dx:18,dy:-16,c:['Bergen'],core:0},hanover:{ll:[40.868,-74.5],dx:18,dy:-16,c:['Morris'],core:0},caldwell:{get ll(){return [TGP.caldwell[1],TGP.caldwell[2]]},dx:18,dy:-16,c:['Essex'],core:1},acquackanonk:{get ll(){return [TGP.acquackanonk[1],TGP.acquackanonk[2]]},dx:18,dy:-16,c:['Essex','Passaic'],core:1}};
/* Tax Ratables layer (consolidated corrections, Dec 2026; off by default). An old township's tax ratables and lists
   (the tax-list rows and the transcribed ratables filed to that township) are shown only by its brown square, when the
   layer is on; they are not counted in the township's numbered circle, so a man taxed every year does not inflate the
   circle and no record is marked twice. A township with no square keeps its tax records in its circle. */
let taxLyr=false,earlyLyr=false;
/* Early Kent Records layer: records dated up to and including this year (Michelle, 7 Dec 2026: through 1830; 10 Dec 2026: through 1831, to include Simeon Kent's 13 Jun 1831 "Kent place" quitclaim) */
const EARLY_MAX=1831;
/* Known Haplogroups (Dec 2026): ring width in screen px (preview tests 6, 8 and 11) is turned into map units at the
   reference marker size (MARK_PX 1.33 screen px per unit), so the ring scales with its marker at every zoom */
const HG_GAP=1.0,HG_COL={R:'var(--hgR)',EA:'var(--hgEA)',EB:'var(--hgEB)',O:'var(--hgO)'},hgOn={R:true,EA:true,EB:true,O:true};/* on when the map opens (Michelle, 18 Dec 2026 20:18 UTC) */
const hgW=()=>(window.OFT_RINGPX||8)/1.33,hgExt=()=>HG_GAP+hgW();
/* Map entries from the site's data (connector and approval queue, 19 Dec 2026): data.js declares MAPRES, MAPHG and
   MAPPLACES only when such entries exist; the page reads them as window.OFT_RES, OFT_HG and OFT_PLACES */
if(typeof MAPRES!=='undefined'&&!window.OFT_RES)window.OFT_RES=MAPRES;
if(typeof MAPHG!=='undefined'&&!window.OFT_HG)window.OFT_HG=MAPHG;
if(typeof MAPPLACES!=='undefined'&&!window.OFT_PLACES)window.OFT_PLACES=MAPPLACES;
/* assignments come from window.OFT_HG = {markerKey: 'R'|'EA'|'EB'|'O'}; a marker with none, or whose layer is off, has no ring */
const hgOf=key=>{const c=window.OFT_HG&&window.OFT_HG[key];return c&&hgOn[c]&&HG_COL[c]?{c,v:HG_COL[c]}:null};
const tlrRat=k=>TLR.filter(r=>r[0]==='rat'&&r[12]===k&&((showUnd&&r[6]===0)||(r[6]>=y0&&r[6]<=y1))).map(r=>[(r[7]+' '+r[8]).trim(),r[6],tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''),'',0,k]);
const taxRows=k=>ratRows().filter(r=>r[5]===k).concat(ratTwOn(k)?tlrRat(k):[]);
/* the record ids behind a tax square (9.2: "Open the full list" shows exactly these on the Records page) */
const taxRids=k=>{const a=ratRows().filter(r=>r[5]===k).map(r=>RID.A[RATS.indexOf(r)]);
  if(ratTwOn(k))TLR.forEach((r,ix)=>{if(r[0]==='rat'&&r[12]===k&&((showUnd&&r[6]===0)||(r[6]>=y0&&r[6]<=y1)))a.push(RID.T[ix])});return a.filter(Boolean)};
/* a township's tax records belong to its square when every one of its tax keys has a square */
const taxSq=k=>!!(TF[k]&&TF[k].rat&&TF[k].rat.length&&TF[k].rat.every(q=>RPOS[q]));
function drawRat(W,H){if(!ratOn||!taxLyr)return;
  RTO.forEach(k=>{const q=RPOS[k];if(!q)return;if(!q.core&&view==='core')return;if(!ratTwOn(k))return;
  const rows=taxRows(k);if(!rows.length)return;
  const by=new Map();rows.forEach(r=>{const a=by.get(r[0])||{n:r[0],ys:[]};if(r[1])a.ys.push(r[1],r[4]||r[1]);by.set(r[0],a)});
  const ppl=[...by.values()].map(a=>{if(!a.ys.length)return a.n+' (undated)';const mn=Math.min(...a.ys),mx=Math.max(...a.ys);return a.n+' '+mn+(mx>mn?'–'+mx:'')});
  const yrs=rows.flatMap(r=>r[1]?[r[1],r[4]||r[1]]:[]),yr=yrs.length?Math.min(...yrs)+'–'+Math.max(...yrs):'';
  /* beside its own township's numbered circle (up and to the right), where there is one; else at its stored spot */
  let[x,y]=P(q.ll[0],q.ll[1]);x+=q.dx;y+=q.dy;
  {const tk=Object.keys(TF).find(t=>(TF[t].rat||[]).includes(k)),c=tk&&document.querySelector(`#map g.tm[data-mk="t:${tk}"] circle.c`);
   if(c){const r=+c.getAttribute('r'),cx=+c.getAttribute('cx'),cy=+c.getAttribute('cy'),zs=window.ZS||1;
     /* the first corner of the circle that is clear of every other marker (markers keep one size on screen, so
        distances are measured at that size) */
     const pts=[...document.querySelectorAll('#map g.mk circle.c,#map g.mk.pin circle:not(.hit):not(.pring):not(.early),#map g.taxsq rect:not(.early)')].filter(e=>e!==c).map(e=>e.tagName==='rect'?[+e.getAttribute('x')+9,+e.getAttribute('y')+9]:[+e.getAttribute('cx'),+e.getAttribute('cy')]);
     const d=(r+9)*zs,cand=[[d,-d*.8],[-d,-d*.8],[d,d*.8],[-d,d*.8],[0,-d*1.3],[0,d*1.3]].map(([a,b])=>[cx+a,cy+b]);
     [x,y]=cand.find(([a,b])=>pts.every(([u,v])=>Math.hypot(u-a,v-b)>22*zs))||cand[0]}}
  if(x<0||x>W||y<0||y>H)return;
  const nm=RTW[k].n;
  const g=el('g',{class:'mk taxsq',tabindex:0,role:'button','aria-label':`${nm}: ${rows.length} tax ${rows.length===1?'entry':'entries'}. Open the list.`});
  if(earlyLyr&&rows.some(r=>r[1]&&r[1]<=EARLY_MAX))el('rect',{class:'early',x:x-13,y:y-13,width:26,height:26,rx:7},g);
  el('rect',{x:x-9,y:y-9,width:18,height:18,rx:4,fill:'var(--tax)',stroke:'var(--mk-ring)','stroke-width':2},g);
  const go=()=>recFocusOpen(taxRids(k),nm+': tax ratables and tax lists');
  const pop=()=>{tipHide();popShow(nm+': tax ratables and tax lists',`<p>${rows.length} ${rows.length===1?'entry':'entries'}${yr?', '+yr:''}, in the years chosen in Filters. Township only; the records give no lot. Names are as written; one name may be several men.</p><ul>${ppl.map(t=>`<li>${tipEsc(t)}</li>`).join('')}</ul>`,popHide,'',taxRids(k))};
  g.addEventListener('click',pop);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pop()}});
  tipHook(g,()=>`<div class="th"><span class="tn" style="background:var(--tax)">&nbsp;</span><span>${nm}: tax ratables</span></div><div class="tb">Township only, no lot</div><ul>${ppl.map(t=>`<li>${tipEsc(t)}</li>`).join('')}</ul><div class="tm">Click for a window with all the names.</div>`);
  if(false){lnk(txt(x+14,y+4,nm,'placelabel'),go,'Open the tax records for this township');lnk(txt(x+14,y+16,'tax ratables '+yr,'yrlabel'),go,'Open the tax records for this township')}})}
/* Little Falls section: schematic outline, hand-placed (no surveyed boundary available). Sized to the published areas (Little Falls about 2.8 sq mi, Woodland Park about 3 sq mi), north edge follows the map's Passaic River. */
/* data: served by /data.js */
function drawLFZ(W,H){
  LFZ.forEach(z=>{if(!munOn.has(z.id))return;
    const xy=z.pts.map(q=>P(q[0],q[1]));if(xy.every(([x,y])=>x<0||x>W||y<0||y>H))return;
    const g=el('g',{class:z.cls});
    const pa=el('path',{d:'M'+xy.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z',class:'lfzp'},g);
    tipHook(pa,()=>`<div class="th"><span class="tn" style="background:var(--tag)">&nbsp;</span><span>${z.n}</span></div><div class="tb">${z.tip}</div><div class="tm">Outline approximate: drawn from the published area and neighbours, not from a survey.</div>`);
    if(showLbl){const[x,y]=P(z.lab[0],z.lab[1]);if(x>0&&x<W&&y>0&&y<H){const yy=y+(z.ldy||0),an=x>W-60?'end':(z.la||'middle');txt(x,yy,z.lt,'placelabel lfzl',an);if(z.sub)txt(x,yy+13,z.sub,'yrlabel',an)}}})}
/* data: served by /data.js */
const UCAT=t=>/Common Pleas|against Henry|, Supreme Court/.test(t)?'court':/census|militia|m\. Mary Bastedo|marriage index|tax list/.test(t)?'misc':'deed';
/* Swine Field marker note. With name rows (NAMEROWS, Name Index Option B) its wording is the row's own text; without them the
   wording below is kept as it was. */
const SWINE=(function(){try{const n=(typeof NAMEROWS!=='undefined'&&NAMEROWS?NAMEROWS:[]).find(function(r){return r.k==='note'&&r.id==='swine'});if(n&&n.ov&&n.ov.t)return n.ov.t}catch(e){}
  return 'NJ Supreme Court No. 29971, Parker v. Simon Kent (1766–1770): the Swine Field marker, near Swinefield Road and its bridge over the Passaic.'})();
/* Row-level records from the compiler's research notes and the Morris marriage index: [cat, group, source label, county, township, date, year, given, surname, note, url, citation, township key, county key] */
/* data: served by /data.js */
let cenOn=true,milOn=true;
/* TLR entries arrive as the page shows them: the server normalized their types and citations
   once, when they were stored (oft-domain records::normalize_tlr). */
const tlVis=r=>((showUnd&&r[6]===0)||(r[6]>=y0&&r[6]<=y1))&&(r[12]?ratTwOn(r[12]):cActive(r[13]));
const tlTag=r=>r[4]?'township only':'county only';
const tlRow=r=>`<tr><td class="y">${tipEsc(r[5])}</td><td>${tipEsc(r[7]+' '+r[8])}</td><td>${tipEsc([r[4],r[3]].filter(Boolean).join(', '))} <span class="kd tl">${tlTag(r)}</span></td><td>${tipEsc(r[2])}${r[9]?'. '+tipEsc(r[9]):''}</td><td class="b">${tipEsc(r[11])||(r[10]?'':'—')}${r[10]?(r[11]?' &middot; ':'')+'<a href="'+r[10]+'" target="_blank" rel="noopener">'+(/library\/books/.test(r[10])?'book':'image')+'</a>':''}</td></tr>`;
const tlTable=rs=>`<div class="tlw"><table class="ht tl"><thead><tr><th>Date</th><th>Name as written</th><th>Place</th><th>Record and note</th><th>Source</th></tr></thead><tbody>${rs.map(tlRow).join('')}</tbody></table></div>`;
const tlRows=(cat,grp)=>TLR.filter(r=>r[0]===cat&&(!grp||r[1]===grp)&&tlVis(r)).sort((a,b)=>(a[6]||9999)-(b[6]||9999));
/* data: served by /data.js */
function tlGroups(cat){return TLG[cat].map(g=>{const rs=tlRows(cat,g);return rs.length?`<h3 class="sub">${g} <span class="im">${rs.length}</span></h3>${tlTable(rs)}`:''}).join('')}
function renderTL(){
  [['cen','cenn','cenlist',cenOn],['mil','miln','millist',milOn]].forEach(([c,n,box,on])=>{const k=tlRows(c).length;
    document.getElementById(n).textContent=on?k+(k===1?' record':' records'):'switched off in Filters';
    document.getElementById(box).innerHTML=on?(tlGroups(c)||'<p class="zhint">Nothing falls in the selected years and townships.</p>'):'';
    const ex=document.getElementById(c+'extra');if(ex)ex.hidden=!on});
  document.getElementById('courttl').innerHTML=courtOn?tlGroups('court'):'';
}
/* data: served by /data.js */
const mgOf=x=>{const t=plain(x);return MG.find(([h,re])=>re.test(t))[0]};
function renderCM(){
  document.getElementById('unplacedm').innerHTML=UNPLACED_M.filter(u=>UCAT(u)==='deed').map(u=>`<li>${u}</li>`).join('');document.getElementById('nodeeds').hidden=!landOn;
  document.getElementById('swleg').hidden=!courtOn;
  const coll=cat=>{const f=cat==='court'?isCourt:cat==='bmd'?(i=>isMisc(i)&&isBMD(i)):(i=>isMisc(i)&&!isBMD(i)),out=[];
    R.forEach(r=>r.items.forEach(i=>{if(f(i)&&!(cat==='court'&&isWill(i)))out.push(`<b>${r.k}</b> ${r.t}: ${i}`)}));if(cat==='court')R.forEach(r=>r.items.forEach(i=>{if(isWill(i))out.push(`<span class="kd">will or estate</span> <b>${r.k}</b> ${r.t}: ${i}`)}));
    UNPLACED_M.forEach(u=>{if(cat==='court'?UCAT(u)==='court':(UCAT(u)==='misc'&&isBMD(u)===(cat==='bmd')))out.push('<span class="kd tl">'+(/Hanover|Pequannock/.test(u)?'township only':'no place')+'</span> '+u)});
    if(cat==='court')out.push('<b>◇</b> '+SWINE);return out};
  [['court','courtlist','courtn'],['bmd','bmdlist','bmdn'],['misc','misclist','miscn']].forEach(([cat,ul,n])=>{const a=coll(cat),on=cat==='court'?courtOn:cat==='bmd'?bmdOn:miscOn,GS=cat==='bmd'?BG:MG,gof=cat==='bmd'?bgOf:mgOf,k=a.length+tlRows(cat).length;
    document.getElementById(n).textContent=on?k+(k===1?' record':' records'):'switched off in Filters';
    document.getElementById(ul).innerHTML=!on?'':cat==='court'?a.map(x=>`<li>${x}</li>`).join(''):GS.map(([h,re])=>{const g=a.filter(x=>gof(x)===h),rs=tlRows(cat,h);return g.length+rs.length?`<h3 class="sub">${h} <span class="im">${g.length+rs.length}</span></h3>${g.length?`<ul class="notes">${g.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${rs.length?tlTable(rs):''}`:''}).join('')});
  renderTL();
}
/* data: served by /data.js */
/* Display-only nudges (SVG units) so crowded lettered markers stay separate and clickable; the records' coordinates are unchanged. */
/* 19 Dec 2026 (markers S, T, U, V, Caldwell): the four lie within about 3 km and overlapped at 300-500%. Drawn positions only, in map
   units (about 110 m each): S 10 east and 6 south, T 12 east and 8 north, U 9 west and 3 north, V 11 west and 17 north. The stored
   coordinates, the pop-ups and the records are unchanged. */
if(typeof MKOFF!=='undefined'){if(!MKOFF.S)MKOFF.S=[10,6];if(!MKOFF.T)MKOFF.T=[12,-8];if(!MKOFF.U)MKOFF.U=[-9,-3];if(!MKOFF.V)MKOFF.V=[-11,-17];if(!MKOFF.W)MKOFF.W=[16,-14];if(!MKOFF.X)MKOFF.X=[0,-18];if(!MKOFF.Y)MKOFF.Y=[-4,-18];if(!MKOFF.Z)MKOFF.Z=[-16,-14];if(!MKOFF.F)MKOFF.F=[10,4]}
/* data: served by /data.js */
/* Display-only town-label placement overrides: [dx,dy,anchor] */
/* data: served by /data.js */
/* data: served by /data.js */
const svg=document.getElementById('map'),NS='http://www.w3.org/2000/svg';
const el=(t,a,p=svg)=>{const e=document.createElementNS(NS,t);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);p.appendChild(e);return e};
/* showUnd: records without a year are shown whatever years are chosen (Record years > Include undated records; Michelle, 2 Dec 2026) */
let showUnd=true;
let view='all',y0=1000,y1=2100,showLbl=true,showTwp=true,showRds=false,showJL=false,showWJ=false,showTer=true,showWS=false,showRam=true,showCty=false,showC30=true,sel=null,layer='all',grpSet=new Set(),P;
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */

/* One map, one projection (approved by Michelle, 1 Dec 2026: one continuous map on a web-map engine). Every place is
   stored as latitude and longitude; this turns them into map units with the Web Mercator projection, the one the base map
   engine (MapLibre) uses, so the drawings and the base map line up everywhere, in both research regions. The scale and
   the origin are those of the opening view the map has always had (the frame FRAMEMAX, 743.5 map units per degree of
   longitude, origin at its north-west corner), so the opening view and every hand-set label nudge keep their size.
   Nothing stored is changed; positions differ from the old flat projection by under 1% inside New Jersey. */
const MERC_S=1000/1.345*360,MERC_LON0=-74.745,MERC_LAT1=41.52;
const mercY=a=>{const f=a*Math.PI/180;return(1-Math.log(Math.tan(Math.PI/4+f/2))/Math.PI)/2};
const MERC_Y0=mercY(MERC_LAT1);
function proj(){return(a,b)=>[(b-MERC_LON0)/360*MERC_S,(mercY(a)-MERC_Y0)*MERC_S]}
/* map units back to latitude and longitude (for the base map) */
function unproj(x,y){const lon=x/MERC_S*360+MERC_LON0,my=y/MERC_S+MERC_Y0;return[Math.atan(Math.sinh(Math.PI*(1-2*my)))*180/Math.PI,lon]}
/* The map opens on the whole region (OVBOX, lat/lon) as an overview; the detailed historical map is drawn in the
   same projection and fades in once the view is narrower than about 1.25 times the historical map's frame. */
/* the whole map (both research regions and the land between them), lat/lon; the map can be moved anywhere inside it */
const WORLDLL={lat:[37.75,43.75],lon:[-81.65,-72.55]};
const OVBOX={lat:[40.35,41.62],lon:[-75.20,-73.10]},OVBOX_S={lat:[40.50,41.36],lon:[-74.90,-73.62]};
/* phones get a closer overview (the collection's counties), so names stay readable */
const ovSmall=()=>window.innerWidth<600;
/* The starting view. The map element keeps the overview's own shape until it would be taller than the window
   (CSS max-height on #map); a map box wider than that shape shows more land east and west at the same scale,
   never stretched, up to the edge of the county outlines held in overview.js (OV_WIDEN). */
const OV_WIDEN=1.22;
/* New Jersey counties formed after 1 June 1830 that hold records (Snyder, Story of New Jersey's Civil Boundaries: Passaic 7 Feb 1837, Union 19 Mar 1857) */
const OV_LATER={Passaic:1837,Union:1857};
function ovBox(){const B=ovSmall()?OVBOX_S:OVBOX;let[x0,y0]=P(B.lat[1],B.lon[0]),[x1,y1]=P(B.lat[0],B.lon[1]),w=x1-x0,h=y1-y0;
  try{const s=document.getElementById('map');if(s){const a0=w/h;s.style.aspectRatio=a0.toFixed(4);const cw=s.clientWidth,ch=s.clientHeight;
    if(cw>0&&ch>0){const a=Math.min(cw/ch,a0*OV_WIDEN);if(a>a0*1.01){const nw=h*a;x0-=(nw-w)/2;w=nw}}}}catch(e){}
  return[x0,y0,w,h]}
const path=pts=>pts.map((p,i)=>(i?'L':'M')+P(...p).map(n=>n.toFixed(1)).join(',')).join(' ');
const txt=(x,y,t,c,anchor='start')=>{const e=el('text',{x,y,class:c,'text-anchor':anchor});e.textContent=t;return e};
/* One naming style for map labels (Michelle's decision 4 = A, 2 Dec 2026). Display only: the stored names, record text,
   the records panel and the help keep their own wording. County labels: capitals without "Co."; a later change or a
   formation date goes on a second, smaller line; the state is left to the state label. States elsewhere: N.J., N.Y.,
   Pa., Conn. On the map: "R.", "Mtn.", "Mts."; full words in text. */
const ST_AB={NJ:'N.J.',NY:'N.Y.',PA:'Pa.',CT:'Conn.'};
function cName(t){let s=String(t).trim(),sub='',m;
  if((m=s.match(/\s*\(NOW ([^)]*)\)\s*$/i))){sub='(now '+m[1].toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())+')';s=s.slice(0,m.index)}
  else if((m=s.match(/\s*\((1[6-9]\d\d)\)\s*$/))){sub='formed '+m[1];s=s.slice(0,m.index)}
  s=s.replace(/,\s*N\.Y\.\s*$/,'').replace(/\s+CO\.?(?=\s|$)/i,'').replace(/\s+/g,' ').trim();return[s.toUpperCase(),sub]}
const mapWord=t=>t.replace(/\bR\.(?=\s|$)/g,'River').replace(/\bMountains\b/g,'Mts.').replace(/\bMountain\b/g,'Mtn.').replace(/\b(Mtn|Mts)\b(?!\.)/g,'$1.');
/* a second line under a label, at the label's own x (declutter moves both together, setLX) */
/* 19 Dec 2026: a long map label is set on two lines so it stays readable and inside the map on phones. A trailing "(years)" goes on its own
   line; otherwise a label longer than 26 characters breaks at the most even space or slash. The label text itself does not change. */
function lblBreakNarrow(s){if(s&&s.indexOf('\n')>0)return s.split('\n').reduce((a,l)=>a.concat(lblBreakNarrow(l)||[l]),[]);/* phone: break after each slash, join short pieces up to 18 characters, years on their own line */
  let yrs='';const m=/ \((?:[^()]*)\)$/.exec(s);if(m&&m.index>0){yrs=s.slice(m.index+1);s=s.slice(0,m.index)}
  const parts=s.match(/[^\/]*\/|[^\/]+$/g)||[s];const L=[];for(const p of parts){if(L.length&&(L[L.length-1]+p).length<=18)L[L.length-1]+=p;else L.push(p)}
  if(yrs)L.push(yrs);return L.length>1?L:null}
function lblBreak(s){if(s&&s.indexOf('\n')>0)return s.split('\n');if(!s||s.length<=22)return null;const m=/ \((?:[^()]*)\)$/.exec(s);if(m&&m.index>0&&m.index<=30)return[s.slice(0,m.index),s.slice(m.index+1)];
  if(s.length<=26)return null;let best=null,bm=1e9;for(let i=1;i<s.length-1;i++){const c=s[i];if(c===' '||s[i-1]==='/'){const a=s.slice(0,i).trim(),b=s.slice(i).trim();if(!a||!b)continue;const mx=Math.max(a.length,b.length);if(mx<bm){bm=mx;best=[a,b]}}}return best}
const lblTwo=(e,s)=>{const nar=(document.getElementById('map').clientWidth||1000)<560&&s&&s.indexOf('/')>0;const br=nar?lblBreakNarrow(s):lblBreak(s);if(br){e.textContent=br[0];e.dataset.nm=s;br.slice(1).forEach(l=>twoLine(e,l,''))}return e};
function twoLine(e,sub,cls='lsub'){if(!e||!sub)return e;const t=document.createElementNS('http://www.w3.org/2000/svg','tspan');
  t.setAttribute('x',e.getAttribute('x'));t.setAttribute('dy','1.1em');if(cls)t.setAttribute('class',cls);t.textContent=sub;e.appendChild(t);return e}
/* A lettered place's label sits on its drawn side unless, at the current zoom, it would run past the left edge of the
   part of the map in view; then it moves to the right of its marker. Labels keep one size on screen, so this is decided
   again at every layout (declutter) and after each pan or zoom, not only when the map is drawn: after the page loaded and
   the map was zoomed, labels used to keep the side chosen at the opening zoom until a switch redrew the map (Michelle,
   10 Dec 2026). */
/* true if a label drawn to the left of its marker would run past the left edge of the part of the map now in view
   (a hidden label measures 0 wide: it keeps its drawn side until it is shown) */
function pinFlip(t){if(t.dataset.an0!=='end')return false;const q=t.getBoundingClientRect();if(!(q.width>0))return false;
  /* measured on screen, where the label is drawn at its on-screen size */
  const svg=t.ownerSVGElement,r=svg.getBoundingClientRect(),pr=svg.parentNode.getBoundingClientRect();
  return q.left<Math.max(r.left,pr.left,0)+2}
/* after a pan or zoom: does any label need the other side? (measured with the label put back on its drawn side) */
function pinNeedsSide(){for(const t of document.querySelectorAll('#map text.pinlab')){if(!t.dataset.an0||t.classList.contains('lhide'))continue;
  const a=t.getAttribute('text-anchor'),x=t.getAttribute('x'),y=t.getAttribute('y');t.setAttribute('text-anchor',t.dataset.an0);setLX(t,t.dataset.x0);t.setAttribute('y',t.dataset.y0);
  const want=pinFlip(t)?'start':t.dataset.an0;t.setAttribute('text-anchor',a);setLX(t,x);t.setAttribute('y',y);if(want!==a)return true}return false}
function pinSide(t){if(!t.dataset.an0)return;t.classList.remove('lhide');t.setAttribute('text-anchor',t.dataset.an0);setLX(t,t.dataset.x0);t.setAttribute('y',t.dataset.y0);
  try{if(pinFlip(t)){t.setAttribute('text-anchor','start');setLX(t,t.dataset.xs);t.setAttribute('y',+t.dataset.y0+6)}}catch(e){}
  t.dataset.lx=t.getAttribute('x');t.dataset.ly=t.getAttribute('y')}
function setLX(e,v){e.setAttribute('x',v);e.querySelectorAll('tspan[x]').forEach(t=>t.setAttribute('x',v))}
const cLab=(e,t)=>{if(!e)return e;const[m,sub]=cName(t);e.textContent=m;e.dataset.nm=m;return twoLine(e,sub)};
/* the name a label shows, without its second line or a "(twp.)" note: used to find one feature named twice */
const lName=e=>(e.dataset.nm||(e.firstChild&&e.firstChild.nodeType===3?e.firstChild.textContent:e.textContent)).trim().toLowerCase();
/* map labels write River in full (Michelle, 8 Dec 2026; replaces the R. of the 2 Dec naming standard) and shorten
   Mountain(s) to Mtn./Mts.; a label with data-full keeps its words exactly (Hackensack River, 7 Dec 2026) */
function mapWords(root){root.querySelectorAll('text.rivlabel,text.terlabel,text.maplabel,text.ov-rivl,text.ridgelabel,text.terbig').forEach(e=>{
  const n=e.firstChild;if(e.dataset.full)return;if(n&&n.nodeType===3){const v=mapWord(n.textContent);if(v!==n.textContent)n.textContent=v}})}
/* ---- Passaic and Hudson courses (approved by Michelle, 1 Dec 2026) ---------------------------------
   The historical map's Passaic (RIVERS[0]) and Hudson (RIVERS[16]) were schematic. They are drawn here from
   the same sources as the 100% overview (OVG.rv in overview.js: Passaic, Natural Earth 1:10m; Hudson, the
   Census county edges along it), so the rivers do not jump when the map changes from overview to detail.
   The stored map data is NOT changed: RIVERS_ORIG / BOUNDS_ORIG keep the original drawings, and deleting
   this block puts them back exactly. Nothing else moves. Where a brook or a township line used to end on
   the old course, a short joining stroke is added to the new course (or the line stops where it now meets
   the river), so the lines still meet the river; no existing point of those lines is moved. */
const RIVERS_ORIG=JSON.parse(JSON.stringify(RIVERS)),BOUNDS_ORIG=JSON.parse(JSON.stringify(BOUNDS));
const RIVER_JOINS=[];
(function(){if(typeof OVG==='undefined'||!OVG.rv)return;
  const same=(a,b)=>a&&b&&Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;
  /* only if the stored drawings are still the ones this was made for */
  if(!RIVERS[0]||!same(RIVERS[0][1][0],[40.712,-74.118])||!RIVERS[16]||!same(RIVERS[16][1][0],[41.505,-74.005]))return;
  const part=n=>OVG.rv.filter(r=>r.n===n).map(r=>r.p);const pa=part('Passaic'),hu=part('Hudson');if(pa.length<2||hu.length<2)return;
  const NP=pa[1].concat(pa[0].slice(1)),NH=hu[0].concat(hu[1].slice(1));
  const K=Math.cos(40.85*Math.PI/180),xy=p=>[p[1]*K,p[0]],ll=q=>[+q[1].toFixed(5),+(q[0]/K).toFixed(5)];
  const near=(p,line)=>{const P=xy(p);let best=null;for(let i=0;i<line.length-1;i++){const A=xy(line[i]),B=xy(line[i+1]),dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy;
      const t=L?Math.max(0,Math.min(1,((P[0]-A[0])*dx+(P[1]-A[1])*dy)/L)):0,Q=[A[0]+t*dx,A[1]+t*dy],d=Math.hypot(P[0]-Q[0],P[1]-Q[1]);if(!best||d<best.d)best={d,q:Q}}return best};
  const cross=(a,b,line)=>{const A=xy(a),B=xy(b);for(let i=0;i<line.length-1;i++){const C=xy(line[i]),D=xy(line[i+1]);
      const r=[B[0]-A[0],B[1]-A[1]],s=[D[0]-C[0],D[1]-C[1]],den=r[0]*s[1]-r[1]*s[0];if(!den)continue;
      const t=((C[0]-A[0])*s[1]-(C[1]-A[1])*s[0])/den,u=((C[0]-A[0])*r[1]-(C[1]-A[1])*r[0])/den;if(t>1e-9&&t<=1&&u>=0&&u<=1)return[A[0]+t*r[0],A[1]+t*r[1]]}return null};
  const ON=.0009; /* about 100 m: a line ending this close to the old course was drawn to meet it */
  const fix=(pts,oldL,newL,what,i)=>{[0,1].forEach(end=>{const n=pts.length;if(n<2)return;const e=end?pts[n-1]:pts[0],prev=end?pts[n-2]:pts[1];
      if(near(e,oldL).d>ON)return;const nn=near(e,newL);if(nn.d<.0002)return;
      const c=cross(prev,e,newL);
      if(c){const q=ll(c);if(end)pts[n-1]=q;else pts[0]=q;RIVER_JOINS.push([what,i,'stops at the river',e])}
      else{const q=ll(nn.q);if(end)pts.push(q);else pts.unshift(q);RIVER_JOINS.push([what,i,'joined',e])}})};
  const oP=RIVERS[0][1],oH=RIVERS[16][1];
  RIVERS.forEach((r,i)=>{if(i===0||i===16)return;fix(r[1],oP,NP,'river',i);fix(r[1],oH,NH,'river',i)});
  BOUNDS.forEach((b,i)=>{fix(b,oP,NP,'township line',i);fix(b,oH,NH,'township line',i)});
  RIVERS[0]=[RIVERS[0][0],NP];RIVERS[16]=[RIVERS[16][0],NH]})();

/* ---- Hackensack and Saddle rivers (Phase 9 Batch 5, chosen by Michelle 7 Dec 2026, option A, after a before/after comparison) ------------
   The historical map's Saddle (RIVERS[14]) and Hackensack (RIVERS[15]) were sketched with no source. They are
   drawn here from the USGS National Hydrography Dataset, region 0203 (Dec 2023), flowlines named "Hackensack River"
   (GNIS 876860) and "Saddle River" (GNIS 879901), lightly simplified (about 15 m), present-day courses. Inside the
   modern reservoirs DeForest Lake, Lake Tappan and Oradell Reservoir the river is drawn dashed. RIVERS_ORIG keeps the
   sketches unchanged; deleting this block puts them back. Brooks and township lines that ended on a sketched course
   get a short joining stroke to the new one, as for the Passaic and Hudson above. */
const HKS={"hack":{"solid":[[[41.1833,-73.9897],[41.1837,-73.9886],[41.1836,-73.9875],[41.1828,-73.987],[41.1829,-73.9861],[41.1824,-73.9855],[41.1822,-73.9856],[41.182,-73.9848],[41.1806,-73.9847],[41.1812,-73.9821],[41.1806,-73.9814],[41.1802,-73.9794],[41.1795,-73.9786],[41.1792,-73.9774],[41.1785,-73.9769],[41.1783,-73.9764],[41.1772,-73.9759],[41.1771,-73.9753],[41.1774,-73.9748],[41.1759,-73.9744],[41.1755,-73.9731],[41.1744,-73.9737],[41.1739,-73.9737],[41.1737,-73.9742],[41.1732,-73.9743],[41.1727,-73.974],[41.1723,-73.9742],[41.1719,-73.9737],[41.172,-73.9732],[41.1716,-73.973],[41.1717,-73.9717],[41.1721,-73.9713],[41.1719,-73.9705],[41.1709,-73.969],[41.1697,-73.9682],[41.1687,-73.9687],[41.1675,-73.9682],[41.166,-73.9684],[41.1652,-73.9681],[41.1648,-73.9684],[41.1642,-73.9684],[41.1631,-73.9679],[41.1608,-73.9677],[41.16,-73.967],[41.1599,-73.9651],[41.1597,-73.9647]],[[41.1062,-73.9667],[41.1048,-73.9669],[41.1037,-73.9675],[41.1035,-73.9664],[41.1022,-73.9661],[41.1015,-73.9655],[41.1006,-73.9655],[41.0995,-73.9648],[41.0989,-73.9651],[41.0984,-73.966],[41.0985,-73.9664],[41.0981,-73.9668],[41.0982,-73.9673],[41.0978,-73.9671],[41.0975,-73.9672],[41.0971,-73.9664],[41.0964,-73.9658],[41.0956,-73.9644],[41.0958,-73.9629],[41.0952,-73.9629],[41.0944,-73.961],[41.093,-73.9595],[41.0928,-73.9595],[41.0927,-73.9602],[41.092,-73.9606],[41.0915,-73.9601],[41.0909,-73.9607],[41.0904,-73.9604],[41.0901,-73.9609],[41.0894,-73.9605],[41.0887,-73.9621],[41.0869,-73.9621],[41.0858,-73.9635],[41.0809,-73.9637],[41.0806,-73.964],[41.0806,-73.9645],[41.0808,-73.9648],[41.0814,-73.9648],[41.0814,-73.9652],[41.0805,-73.9659],[41.0802,-73.9668],[41.0795,-73.9661],[41.0789,-73.9667],[41.0785,-73.9663],[41.0783,-73.9664],[41.078,-73.9672],[41.0774,-73.9679],[41.077,-73.9678],[41.0768,-73.9684],[41.076,-73.9684],[41.0757,-73.9693],[41.0744,-73.9696],[41.0744,-73.9706],[41.0741,-73.9709],[41.0735,-73.9707],[41.0736,-73.9716],[41.0726,-73.9717],[41.0726,-73.9726],[41.0718,-73.9725],[41.0709,-73.9746],[41.0704,-73.9754],[41.066,-73.9784],[41.0644,-73.9841],[41.063,-73.9859],[41.0625,-73.986],[41.0605,-73.9858]],[[41.0183,-74.001],[41.0179,-74.0026],[41.0168,-74.0034],[41.0152,-74.0034],[41.014,-74.0046],[41.013,-74.0046],[41.0121,-74.0051],[41.012,-74.0058],[41.013,-74.0071],[41.0129,-74.0078],[41.0102,-74.0102],[41.0089,-74.0104],[41.0086,-74.0099],[41.0093,-74.0088],[41.0102,-74.0095],[41.0102,-74.0084],[41.0087,-74.0075],[41.0083,-74.0063],[41.0075,-74.0058],[41.0068,-74.0057],[41.0061,-74.0065],[41.0056,-74.0063],[41.0052,-74.007],[41.0041,-74.0075],[41.0039,-74.0072],[41.0039,-74.0061],[41.0032,-74.0052],[41.0032,-74.0042],[41.003,-74.004],[41.0026,-74.0046],[41.0024,-74.0043],[41.0025,-74.0038],[41.003,-74.0036],[41.0028,-74.0029],[41.0007,-74.0031],[41.0003,-74.0033],[40.9998,-74.0027],[40.9997,-74.0016],[40.9992,-74.0009],[40.9988,-74.0009],[40.9984,-74.0013],[40.998,-74.0014],[40.9978,-74.001],[40.9973,-74.001],[40.9966,-74.0002],[40.9968,-73.9995],[40.9972,-73.9994],[40.9973,-73.9992],[40.9965,-73.9986],[40.9963,-73.9971],[40.9956,-73.9973],[40.9958,-73.9965],[40.9954,-73.9961],[40.9963,-73.9954],[40.9979,-73.9949],[40.9991,-73.9952],[40.9996,-73.9949],[40.9993,-73.9945],[40.9985,-73.9946],[40.9983,-73.9941],[40.9987,-73.992],[40.9996,-73.9902],[40.9996,-73.9896],[40.9989,-73.989],[40.9986,-73.9881],[40.999,-73.9857],[40.9965,-73.9865],[40.9955,-73.987],[40.9946,-73.9879],[40.9932,-73.9875],[40.9927,-73.9878],[40.9921,-73.9876],[40.9915,-73.9878],[40.9911,-73.9881],[40.9909,-73.9887],[40.9904,-73.9888],[40.9882,-73.991],[40.9877,-73.9914],[40.9872,-73.9915],[40.9862,-73.9923],[40.9853,-73.9924],[40.9849,-73.9916]],[[40.954,-74.029],[40.9531,-74.0289],[40.9523,-74.0281],[40.9514,-74.0281],[40.9503,-74.0287],[40.9491,-74.028],[40.9483,-74.0271],[40.9489,-74.0259],[40.9488,-74.0251],[40.9478,-74.0248],[40.947,-74.023],[40.9461,-74.0233],[40.9449,-74.0226],[40.9446,-74.0234],[40.9457,-74.0242],[40.9456,-74.0261],[40.9452,-74.0261],[40.9434,-74.0244],[40.9425,-74.0249],[40.9405,-74.0248],[40.9402,-74.0251],[40.9401,-74.0263],[40.939,-74.0258],[40.9375,-74.0269],[40.9366,-74.0281],[40.9334,-74.0292],[40.9316,-74.0292],[40.9311,-74.0298],[40.9309,-74.0307],[40.9304,-74.031],[40.9299,-74.0309],[40.9296,-74.0301],[40.929,-74.0297],[40.928,-74.03],[40.927,-74.0299],[40.9268,-74.0304],[40.9272,-74.0317],[40.9264,-74.0321],[40.9257,-74.0328],[40.9251,-74.0328],[40.9246,-74.0318],[40.9238,-74.0314],[40.9229,-74.0328],[40.9187,-74.0333],[40.9171,-74.0326],[40.9152,-74.0305],[40.9136,-74.03],[40.9126,-74.0271],[40.911,-74.0267],[40.9101,-74.0253],[40.9091,-74.0257],[40.9074,-74.0248],[40.9065,-74.0265],[40.9059,-74.027],[40.9052,-74.0273],[40.904,-74.0273],[40.9033,-74.0279],[40.9026,-74.0299],[40.9018,-74.0313],[40.9013,-74.0317],[40.8998,-74.0319],[40.8976,-74.0311],[40.8968,-74.0311],[40.896,-74.0313],[40.8924,-74.0357],[40.891,-74.0367],[40.8898,-74.0372],[40.8885,-74.0368],[40.888,-74.0358],[40.8873,-74.0335],[40.8871,-74.0333],[40.8863,-74.0334],[40.8846,-74.0343],[40.8828,-74.0357],[40.8808,-74.0378],[40.8796,-74.0396],[40.8788,-74.0397],[40.8777,-74.0392],[40.8769,-74.0356],[40.8762,-74.035],[40.8752,-74.0349],[40.8718,-74.0359],[40.8685,-74.0358],[40.8665,-74.0355],[40.8631,-74.0328],[40.8605,-74.0329],[40.8589,-74.0325],[40.8566,-74.0302],[40.8542,-74.0285],[40.8526,-74.0286],[40.8478,-74.0305],[40.8464,-74.0305],[40.8442,-74.0296],[40.8431,-74.0296],[40.8415,-74.0299],[40.8402,-74.0306],[40.8392,-74.0309],[40.8377,-74.0307],[40.8346,-74.0294],[40.8335,-74.0293],[40.8328,-74.0296],[40.832,-74.0303],[40.8294,-74.0344],[40.8288,-74.0349],[40.828,-74.0352],[40.8258,-74.035],[40.8228,-74.034],[40.8193,-74.031],[40.8184,-74.0305],[40.8171,-74.0304],[40.8149,-74.031],[40.8104,-74.0331],[40.8088,-74.0346],[40.8081,-74.0358],[40.8076,-74.0378],[40.8075,-74.0465],[40.806,-74.06],[40.8045,-74.0632],[40.8035,-74.0647],[40.8016,-74.0665],[40.7983,-74.069],[40.7977,-74.0706],[40.7969,-74.0747],[40.7963,-74.0758],[40.7952,-74.0772],[40.7943,-74.0779],[40.7891,-74.0803],[40.7816,-74.0876],[40.7782,-74.09],[40.7769,-74.0901],[40.7723,-74.0888],[40.7672,-74.0879],[40.7649,-74.0878],[40.7629,-74.089],[40.7588,-74.0931],[40.7557,-74.095],[40.7541,-74.0952],[40.7521,-74.0951],[40.7508,-74.0945],[40.75,-74.0936],[40.7493,-74.0921],[40.7491,-74.0885],[40.7502,-74.0824],[40.7502,-74.0788],[40.7499,-74.0771],[40.749,-74.0757],[40.748,-74.075],[40.7469,-74.0749],[40.7455,-74.0751],[40.7432,-74.077],[40.7418,-74.0794],[40.7408,-74.0819],[40.7386,-74.0902],[40.7366,-74.094],[40.7343,-74.0958],[40.7307,-74.0979],[40.7282,-74.0988],[40.7229,-74.1001],[40.7202,-74.1018],[40.7193,-74.103],[40.7171,-74.1075],[40.7154,-74.1102],[40.7123,-74.1139],[40.7097,-74.1164]]],"dash":[[[41.1597,-73.9647],[41.1588,-73.9639],[41.1578,-73.9589],[41.1563,-73.9595]],[[41.1561,-73.9595],[41.1467,-73.9598],[41.1251,-73.964],[41.1223,-73.9653],[41.1177,-73.9651],[41.1085,-73.9671],[41.1062,-73.9667]],[[41.0605,-73.9858],[41.0573,-73.9844],[41.0548,-73.9822],[41.051,-73.982],[41.0482,-73.9858],[41.0464,-73.9867],[41.0448,-73.9879],[41.044,-73.988],[41.0432,-73.9926],[41.0381,-73.9958],[41.036,-73.9962],[41.0334,-73.9958],[41.028,-73.993],[41.0253,-73.9918],[41.0242,-73.9916],[41.0218,-73.9919],[41.0208,-73.9925],[41.0201,-73.9938],[41.0193,-73.9963],[41.0183,-74.001]],[[40.9849,-73.9916],[40.9837,-73.9917],[40.9834,-73.9912],[40.9826,-73.9908],[40.9781,-73.9833],[40.9767,-73.9842],[40.9764,-73.9852],[40.9764,-73.9893],[40.9759,-73.9932],[40.9722,-73.9998],[40.9713,-74.0034],[40.97,-74.0066],[40.9665,-74.0122],[40.9632,-74.0167],[40.961,-74.0214],[40.9596,-74.026],[40.9588,-74.0273],[40.9575,-74.0287],[40.9564,-74.0294],[40.9549,-74.0295],[40.954,-74.029]]]},"saddle":{"solid":[[[41.1071,-74.0739],[41.1054,-74.0747],[41.1021,-74.0751],[41.1012,-74.0756],[41.1002,-74.0751],[41.0997,-74.0754],[41.0992,-74.075],[41.0983,-74.075],[41.0974,-74.0772],[41.0959,-74.0765],[41.095,-74.0784],[41.0939,-74.0784],[41.0938,-74.0786],[41.0928,-74.0782],[41.0924,-74.0785],[41.0925,-74.079],[41.0914,-74.079],[41.091,-74.0795],[41.0891,-74.0798],[41.0885,-74.0797],[41.0877,-74.0802],[41.0869,-74.0803],[41.0857,-74.0802],[41.085,-74.081],[41.0843,-74.0808],[41.0834,-74.0815],[41.0831,-74.0824],[41.0825,-74.0829],[41.0812,-74.083],[41.0807,-74.0832],[41.0803,-74.0839],[41.0796,-74.0835],[41.0796,-74.0839],[41.0783,-74.0843],[41.0771,-74.0854],[41.0765,-74.0851],[41.0759,-74.0854],[41.0742,-74.085],[41.074,-74.0853],[41.0734,-74.085],[41.0727,-74.085],[41.0716,-74.0865],[41.0705,-74.0904],[41.0698,-74.0906],[41.0692,-74.0902],[41.0687,-74.0902],[41.0676,-74.091],[41.0658,-74.0917],[41.0641,-74.0937],[41.0629,-74.0937],[41.0619,-74.0934],[41.0611,-74.0941],[41.0604,-74.0942],[41.0594,-74.0948],[41.0572,-74.0973],[41.0556,-74.0964],[41.0549,-74.0966],[41.0544,-74.0963],[41.0541,-74.0978],[41.0534,-74.0979],[41.0531,-74.0989],[41.0522,-74.0997],[41.0518,-74.1005],[41.0505,-74.1008],[41.0494,-74.0994],[41.0484,-74.0991],[41.0475,-74.0994],[41.0465,-74.1007],[41.0461,-74.1015],[41.045,-74.1015],[41.0449,-74.1018],[41.0441,-74.102],[41.0432,-74.1014],[41.0422,-74.1001],[41.0409,-74.0998],[41.0386,-74.1012],[41.038,-74.1001],[41.0371,-74.0996],[41.0359,-74.0997],[41.0352,-74.0999],[41.0345,-74.101],[41.0334,-74.1016],[41.0323,-74.1009],[41.032,-74.1002],[41.0309,-74.0994],[41.0298,-74.1005],[41.0285,-74.1006],[41.0285,-74.1017],[41.0282,-74.1019],[41.0272,-74.1015],[41.0269,-74.1011],[41.0253,-74.1002],[41.0254,-74.0996],[41.0249,-74.0995],[41.0246,-74.1],[41.0239,-74.0999],[41.0224,-74.1011],[41.0211,-74.1026],[41.0206,-74.1041],[41.0191,-74.1038],[41.0181,-74.1028],[41.017,-74.1028],[41.0167,-74.1023],[41.0157,-74.1028],[41.0154,-74.1027],[41.015,-74.1018],[41.0152,-74.0999],[41.0142,-74.0999],[41.0142,-74.0993],[41.0131,-74.0976],[41.013,-74.0967],[41.0116,-74.0963],[41.011,-74.0964],[41.0104,-74.0969],[41.009,-74.0967],[41.0061,-74.094],[41.0051,-74.0937],[41.0025,-74.0936],[41.001,-74.0932],[41.0002,-74.0939],[40.9994,-74.0933],[40.9987,-74.0936],[40.9986,-74.0942],[40.9976,-74.0931],[40.9974,-74.0921],[40.9969,-74.0916],[40.995,-74.0916],[40.9944,-74.0912],[40.9938,-74.0915],[40.9931,-74.0912],[40.9927,-74.0904],[40.992,-74.0902],[40.9922,-74.0888],[40.9916,-74.0883],[40.9898,-74.0887],[40.9874,-74.0886],[40.9859,-74.0898],[40.9854,-74.0908],[40.9846,-74.0914],[40.9835,-74.0911],[40.9821,-74.0911],[40.9817,-74.0907],[40.9807,-74.0908],[40.98,-74.0913],[40.9794,-74.0929],[40.9784,-74.0927],[40.9777,-74.0919],[40.9771,-74.0924],[40.9764,-74.0918],[40.9754,-74.0917],[40.9734,-74.0921],[40.9724,-74.0925],[40.9717,-74.0943],[40.9704,-74.0955],[40.9698,-74.0966],[40.9683,-74.0971],[40.9669,-74.0966],[40.9659,-74.0971],[40.9641,-74.0969],[40.9637,-74.095],[40.9628,-74.094],[40.9624,-74.0939],[40.96,-74.0951],[40.9593,-74.095],[40.9575,-74.0976],[40.955,-74.1001],[40.9541,-74.1001],[40.9534,-74.1004],[40.9524,-74.0998],[40.952,-74.1003],[40.9513,-74.1002],[40.9511,-74.1013],[40.9503,-74.1007],[40.9491,-74.1007],[40.948,-74.1014],[40.9474,-74.1011],[40.9471,-74.1],[40.9466,-74.0996],[40.9464,-74.0985],[40.9455,-74.0971],[40.9449,-74.0956],[40.9439,-74.0945],[40.9431,-74.094],[40.942,-74.094],[40.9404,-74.0946],[40.9387,-74.0947],[40.9359,-74.0936],[40.9349,-74.0928],[40.9335,-74.0923],[40.9304,-74.0928],[40.9285,-74.0921],[40.9271,-74.0909],[40.9257,-74.0912],[40.9247,-74.0903],[40.9225,-74.0903],[40.9214,-74.0896],[40.9202,-74.0897],[40.9185,-74.089],[40.9162,-74.0896],[40.9142,-74.091],[40.9127,-74.0914],[40.9099,-74.0894],[40.9083,-74.0875],[40.9071,-74.0859],[40.9055,-74.0823],[40.905,-74.0818],[40.9021,-74.0809],[40.9006,-74.0813],[40.8999,-74.0812],[40.8985,-74.0799],[40.8955,-74.0788],[40.895,-74.0788],[40.8936,-74.0791],[40.8909,-74.0802],[40.8896,-74.0813],[40.8881,-74.082],[40.8856,-74.0823],[40.8841,-74.084],[40.8829,-74.0841],[40.8809,-74.0856],[40.8777,-74.0872],[40.877,-74.0893],[40.8759,-74.0901],[40.8753,-74.09],[40.8747,-74.0887],[40.8738,-74.089],[40.8721,-74.0886],[40.8713,-74.0891],[40.8705,-74.0894],[40.8699,-74.0902],[40.8694,-74.0905],[40.8692,-74.0919],[40.8676,-74.0939],[40.8678,-74.0949],[40.8687,-74.0952],[40.869,-74.0957],[40.8688,-74.0964],[40.8678,-74.0966],[40.8668,-74.0975],[40.8653,-74.0978],[40.8651,-74.0981],[40.8656,-74.0989],[40.8657,-74.0997],[40.8651,-74.101],[40.8646,-74.1015],[40.8626,-74.1019],[40.8615,-74.1028],[40.8617,-74.1031],[40.8623,-74.1028],[40.8629,-74.1033],[40.862,-74.1044],[40.8631,-74.1055],[40.8632,-74.1075]]],"dash":[]}};
const RIV_DASH=[];
(function(){const same=(a,b)=>a&&b&&Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;
  if(!RIVERS[14]||!same(RIVERS_ORIG[14][1][0],[41.08,-74.095])||!RIVERS[15]||!same(RIVERS_ORIG[15][1][0],[41.06,-73.985]))return;
  const K=Math.cos(40.95*Math.PI/180),xy=p=>[p[1]*K,p[0]],ll=q=>[+q[1].toFixed(5),+(q[0]/K).toFixed(5)];
  const near=(p,lines)=>{const P=xy(p);let best=null;lines.forEach(line=>{for(let i=0;i<line.length-1;i++){const A=xy(line[i]),B=xy(line[i+1]),dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy;
      const t=L?Math.max(0,Math.min(1,((P[0]-A[0])*dx+(P[1]-A[1])*dy)/L)):0,Q=[A[0]+t*dx,A[1]+t*dy],d=Math.hypot(P[0]-Q[0],P[1]-Q[1]);if(!best||d<best.d)best={d,q:Q}}});return best};
  const ON=.0009;
  const fix=(pts,oldL,newLs,what,i)=>{[0,1].forEach(end=>{const n=pts.length;if(n<2)return;const e=end?pts[n-1]:pts[0];
      if(near(e,[oldL]).d>ON)return;const nn=near(e,newLs);if(!nn||nn.d<.0002)return;const q=ll(nn.q);if(end)pts.push(q);else pts.unshift(q);RIVER_JOINS.push([what,i,'joined',e])})};
  const oS=RIVERS[14][1],oH=RIVERS[15][1],nS=HKS.saddle.solid,nH=HKS.hack.solid.concat(HKS.hack.dash);
  RIVERS.forEach((r,i)=>{if(i===14||i===15)return;fix(r[1],oS,nS,'river',i);fix(r[1],oH,nH,'river',i)});
  BOUNDS.forEach((b,i)=>{fix(b,oS,nS,'township line',i);fix(b,oH,nH,'township line',i)});
  const wS=RIVERS[14][0],wH=RIVERS[15][0];
  /* the USGS Saddle ends about 0.5 km short of the drawn Passaic (Natural Earth): a short stroke joins it at its mouth */
  {const sp=nS[0],e=sp[sp.length-1],nn=near(e,[RIVERS[0][1]]);if(nn&&nn.d<.008&&nn.d>.0002){sp.push(ll(nn.q));RIVER_JOINS.push(['river',14,'joined to Passaic',e])}}
  RIVERS[14]=[wS,nS[0]];nS.slice(1).forEach(q=>RIVERS.push([wS,q]));
  RIVERS[15]=[wH,HKS.hack.solid[0]];HKS.hack.solid.slice(1).forEach(q=>RIVERS.push([wH,q]));
  HKS.hack.dash.forEach(q=>RIV_DASH.push([wH,q]))})();

/* Visual hierarchy of the geographic background, kept in one place so it stays consistent.
   Research records (markers, their labels, township names and count circles) are the
   foreground and are deliberately NOT touched by these: they keep full contrast. These
   values only soften the terrain the records sit on, and change no position or feature. */
const G_RIV_W=.85,      /* river line width, as a fraction of the drawn width */
      G_RIV_O=.72,      /* river line opacity */
      G_RIDGE_O=.13,    /* tan ridge band opacity (was .2) */
      G_CHEV_O=.5,      /* ridge chevron opacity (was .75) */
      G_BOUND_O=.55;    /* secondary boundary line opacity */
const lnk=(e,fn,tip)=>{if(!e)return e;e.classList.add('lk');e.addEventListener('click',ev=>{ev.stopPropagation();fn()});const ti=document.createElementNS(NS,'title');ti.textContent=tip;e.appendChild(ti);return e};
/* ---- land deeds by present-day township: municipalities, histories, and which deed places fall in each ---- */
const WP='https://en.wikipedia.org/wiki/';
/* data: served by /data.js */
/* place -> present townships. 'n' = a named place, township proposed; 't' = the record gives only an old township, so every present township it could lie in is listed */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
let lbMode='county';
const munIds=cty=>Object.keys(MUN).filter(m=>!cty||MUN[m].c===cty).sort((a,b)=>MUN[a].n.localeCompare(MUN[b].n));
function updTwCount(){const e=document.getElementById('twcount');if(e){const n=[...munOn].length,t=Object.keys(MUN).length;e.textContent='('+n+'/'+t+' selected)'}}
function syncCounty(){updTwCount();document.querySelectorAll('input[data-c]').forEach(i=>{const ids=munIds(i.dataset.c),n=ids.filter(m=>munOn.has(m)).length;i.checked=n===ids.length;i.indeterminate=n>0&&n<ids.length})}
document.addEventListener('click',e=>{const b=e.target.closest('.arr button');if(b)setMode(b.dataset.m)});
const cActive=c=>{const ids=munIds(c);return ids.length?ids.some(m=>munOn.has(m)):(XON.has(c)||nyOn.has(c))};
function autoView(){const a=MUN_ORDER.filter(cActive),hasM=a.includes('Morris'),hasE=a.some(c=>['Essex','Passaic','Bergen','Union'].includes(c));
  void a;void hasM;void hasE;view='all'}
let cAdd=false;
let nyShow=false;
const nyCount=c=>{try{return TFK.filter(k=>TF[k].c===c).reduce((n,k)=>n+Object.values(tfData(k,true)).reduce((a,b)=>a+b.length,0),0)}catch(e){return 0}};
function buildCBtns(){const box=document.getElementById('cbtns');box.querySelectorAll('button,.nonec,label,.nyw').forEach(b=>b.remove());document.querySelectorAll('#nybox .nyt,#nybox .nyw').forEach(b=>b.remove());
  const emp=MUN_ORDER.filter(c=>!munIds(c).length),nyOpen=nyShow||emp.some(c=>nyOn.has(c));let nyw=null;
  if(emp.length){const t=document.createElement('button');t.type='button';t.className='nyt';box.appendChild(t);t.setAttribute('aria-expanded',nyOpen);const nyN=emp.reduce((n,c)=>n+nyCount(c),0);t.textContent=nyOpen?'▾ Hide the '+emp.length+' NY counties':'▸ Show '+emp.length+' NY counties ('+(nyN?nyN+(nyN>1?' records':' record'):'0 records yet')+')';t.onclick=()=>{nyShow=!nyOpen;if(!nyShow&&emp.some(c=>nyOn.has(c))){emp.forEach(c=>nyOn.delete(c));draw();renderList()}buildCBtns()};
    nyw=document.createElement('span');nyw.className='nyw';nyw.hidden=!nyOpen;}
  MUN_ORDER.forEach(c=>{const ids=munIds(c),n=ids.filter(m=>munOn.has(m)).length,l=document.createElement('label');l.className='ck';
    l.innerHTML=`<input type="checkbox" data-cc="${c}"><b>${MUN_CTY[c]}</b>${ids.length?'':(()=>{const n=nyCount(c);return ' <span class="cty">('+(n?n+(n>1?' records':' record')+', no townships listed yet':'no records yet')+')</span>'})()}`;const i=l.querySelector('input');i.checked=n===ids.length;i.indeterminate=n>0&&n<ids.length;if(!ids.length){i.checked=nyOn.has(c);i.onchange=e=>{e.target.checked?nyOn.add(c):nyOn.delete(c);if(nyOn.size)view='all';draw();renderList();if(nyOn.size){fitTo([...nyOn].flatMap(k=>NYEXT[k]||[]));document.getElementById('mapsec').scrollIntoView({behavior:'smooth',block:'nearest'})}}}
    else i.onchange=e=>{ids.forEach(m=>e.target.checked?munOn.add(m):munOn.delete(m));refreshCounties(true)};(ids.length||!nyw?box:nyw).appendChild(l)});
  if(nyw){const nb=document.getElementById('nybox')||box;nb.appendChild(box.querySelector('.nyt'));nb.appendChild(nyw)}return;
  const mk=(c,on)=>{const b=document.createElement('button');b.type='button';b.dataset.c=c;b.textContent=MUN_CTY[c];b.setAttribute('aria-pressed',on);
    b.onclick=()=>{const ids=munIds(c);if(on)ids.forEach(m=>munOn.delete(m));else ids.forEach(m=>munOn.add(m));cAdd=false;refreshCounties(true)};box.appendChild(b)};
  const act=MUN_ORDER.filter(cActive),off=MUN_ORDER.filter(c=>!cActive(c));
  act.forEach(c=>mk(c,true));
  if(!act.length){const n=document.createElement('span');n.className='nonec';n.textContent='none selected';box.appendChild(n)}
  if(off.length){const a=document.createElement('button');a.type='button';a.className='addc';a.textContent=cAdd||!act.length?'Add county:':'+ Add county';a.setAttribute('aria-expanded',cAdd||!act.length);
    a.onclick=()=>{cAdd=!cAdd;buildCBtns()};box.appendChild(a);
    if(cAdd||!act.length)off.forEach(c=>mk(c,false))}}
function refreshCounties(rebuild){autoView();buildCBtns();if(rebuild)buildLandBox();else syncCounty();all()}
function setMode(m){lbMode=m;document.querySelectorAll('.arr button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));buildLandBox();buildTwpList();buildYearList()}
let landOn=true;const munOn=new Set(Object.keys(MUN));
const munsOf=k=>(PMAP[k]||[]).slice(1);
/* Morris records that are land deeds, surveys or land records (D, K and R are an estate division, a will and church baptisms, so they stay on the map whatever is ticked) */
const landVis=k=>!PMAP[k]||munsOf(k).some(m=>munOn.has(m));

/* ---- township box (top) and per-township deed lists ---- */
const shortN=m=>MUN[m].n.replace(/ \(.*\)/,'');
function munCount(m){let d=0,t=0,p=0;D.forEach(x=>{const pm=PMAP[x[0]];if(pm&&pm.slice(1).includes(m)){pm[0]==='t'?t++:d++}});R.forEach(r=>{if((PMAP['m:'+r.k]||[]).slice(1).includes(m))p++});return{d,t,p}}
const cntLabel=c=>[c.d?c.d+(c.d>1?' deeds':' deed')+' at named places':'',c.t?c.t+' deeds recorded only by old township':'',c.p?c.p+(c.p>1?' Morris places':' Morris place'):''].filter(Boolean).join('; ');
const cntShort=c=>[c.d?c.d+(c.d>1?' deeds':' deed'):'',c.t?'+'+c.t+' more':'',c.p?c.p+(c.p>1?' places':' place'):''].filter(Boolean).join(' ')||'0';
function buildLandBox(){
  const cols=document.getElementById('lbcols');cols.innerHTML='';
  const lab=(m,showCty)=>{const c=munCount(m),l=document.createElement('label');l.className='ck lb';
    l.innerHTML=`<input type="checkbox" data-m="${m}" ${munOn.has(m)?'checked':''}><span>${MUN[m].n}${showCty?'<span class="cty"> · '+MUN_CTY[MUN[m].c]+'</span>':''}</span><a class="lbn" href="#tw-${m}" title="${cntLabel(c)}: open the list in the Records section">${cntShort(c)}</a>`;
    l.querySelector('input').onchange=e=>{e.target.checked?munOn.add(m):munOn.delete(m);refreshCounties(false)};
    l.querySelector('a').onclick=()=>{showTab('deeds');const d=document.getElementById('tw-'+m);if(d)d.open=true};
    return l};
  if(lbMode==='county'){
    MUN_ORDER.forEach(cty=>{const ids=munIds(cty);if(!ids.length)return;
      const col=document.createElement('div'),h=document.createElement('h4');
      h.innerHTML=`<label class="ck"><input type="checkbox" data-c="${cty}"><span>${MUN_CTY[cty]}</span></label>`;
      h.querySelector('input').onchange=e=>{ids.forEach(m=>e.target.checked?munOn.add(m):munOn.delete(m));refreshCounties(true)};
      col.appendChild(h);ids.forEach(m=>col.appendChild(lab(m,false)));cols.appendChild(col)});
  }else{
    const col=document.createElement('div');col.className='az';
    munIds().forEach(m=>col.appendChild(lab(m,true)));cols.appendChild(col);
  }
  syncCounty();
  const master=document.getElementById('landall');master.checked=landOn;
  master.onchange=e=>{landOn=e.target.checked;buildTwpList();all()};
  document.getElementById('lbAll').onclick=()=>{Object.keys(MUN).forEach(m=>munOn.add(m));refreshCounties(true)};
  document.getElementById('lbNone').onclick=()=>{munOn.clear();refreshCounties(true)};
}
function buildTwpList(){
  const box=document.getElementById('twplist');box.innerHTML='';
  const groups=lbMode==='county'?MUN_ORDER.map(cty=>[cty,munIds(cty)]):[[null,munIds()]];
  window.__shN=1000;
  groups.forEach(([cty,ids])=>{
    if(!ids.length)return;
    if(cty){const h=document.createElement('h3');h.className='sub';h.textContent=MUN_CTY[cty]+' ('+ids.length+' '+(ids.length>1?'townships and boroughs':'township')+')';box.appendChild(h)}
    /* shared township-only deeds and Morris places, listed once per county */
    const plan=shPlan(ids,m=>{const o=[];D.forEach((x,ix)=>{const pm=PMAP[x[0]];if(pm&&pm[0]==='t'&&pm.slice(1).includes(m))o.push({k:'D'+ix,sh:true,tw:PL[x[0]][0],x})});
      R.forEach(r=>{const pm=PMAP['m:'+r.k];if(pm&&pm[0]==='t'&&pm.slice(1).includes(m)&&itemsOf(r).length)o.push({k:'M'+r.k,sh:true,tw:'',pk:r.k,r})});return o});
    const shTbl=rs=>`<table class="twt"><thead><tr><th>Year</th><th>Deed</th><th>Parties</th><th>Acres</th><th>Place on the map</th></tr></thead><tbody>${rs.map(x=>`<tr><td class="y">${x[1]}</td><td class="b">${x[2]}${yLink(x[5])}</td><td>${x[3]}</td><td class="a">${x[4]||'—'}</td><td>${PL[x[0]][0]}<span class="bs">township only</span></td></tr>`).join('')}</tbody></table>`;
    plan.blocks.forEach(bk=>{/* this list shows every municipality whatever is ticked, so its shared blocks do too */
      const dx=bk.rows.filter(r=>r.x).map(r=>r.x).sort((p,q)=>p[1]-q[1]),mr=bk.rows.filter(r=>r.r).map(r=>r.r);
      const det=document.createElement('details');det.id=bk.id;det.className='shblk';
      det.innerHTML=`<summary><span>${shTitle(bk)} <span class="shap">(${shApplies(bk)})</span></span><span class="tc">${bk.rows.length} ${bk.rows.length===1?'entry':'entries'}</span></summary>
        <div class="twb">${shHist(bk)}<p class="twh"><b>Could lie in:</b> ${bk.ms.slice().sort((p,q)=>MUN[p].n.localeCompare(MUN[q].n)).map(m=>MUN[m].n).join(', ')}. Recorded only by old township, so listed here once rather than under every modern municipality.</p>
        ${[...new Set(dx.map(x=>x[0]))].map(id=>`<p class="why2"><b>${PL[id][0]}</b>: ${PL[id][4]}.</p>`).join('')}${dx.length?shTbl(dx):''}
        ${mr.length?`<h4 class="twm">Morris land records</h4>${mr.map(r=>`<div class="twr"><b>${r.k}</b> ${r.t}<span class="bs">township only</span><ul>${itemsOf(r).filter(i=>!REC_HOLD.has(RID.M[r.k][r.items.indexOf(i)])).map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('')}`:''}</div>`;
      box.appendChild(det)});
    const shK=new Set();plan.blocks.forEach(bk=>bk.rows.forEach(r=>shK.add(r.k)));
    ids.forEach(m=>{
      const mu=MUN[m],c=munCount(m),det=document.createElement('details');det.id='tw-'+m;
      const rows=[],trows=[];D.forEach((x,ix)=>{const pm=PMAP[x[0]];if(pm&&pm.slice(1).includes(m)&&!shK.has('D'+ix))(pm[0]==='t'?trows:rows).push(x)});rows.sort((a,b)=>a[1]-b[1]);trows.sort((a,b)=>a[1]-b[1]);
      const tbl=(rs)=>`<table class="twt"><thead><tr><th>Year</th><th>Deed</th><th>Parties</th><th>Acres</th><th>Place on the map</th></tr></thead><tbody>${rs.map(x=>{const p=PL[x[0]];return `<tr><td class="y">${x[1]}</td><td class="b">${x[2]}${yLink(x[5])}</td><td>${x[3]}</td><td class="a">${x[4]||'—'}</td><td>${p[0]}<span class="bs">${PMAP[x[0]][0]==='n'?'named place':'township only'}</span>${PMAP[x[0]][0]==='n'?alsoIn(x[0]):''}</td></tr>`}).join('')}</tbody></table>`;
      const mor=R.filter(r=>(PMAP['m:'+r.k]||[]).slice(1).includes(m)&&itemsOf(r).length&&!shK.has('M'+r.k));const shb=plan.of.get(m)||[];
      const alsoIn=k=>{const o=munsOf(k).filter(z=>z!==m).map(shortN);return o.length?'<span class="also">also '+o.join(', ')+'</span>':''};
      const ratBlock=(ratOn&&m==='pequannock')?`<h4 class="twm">Tax ratables (${ratTw('pequannock').length} entries)</h4><p class="why2">Pequannock Twp. as recorded in the ratable books. Old Pequannock Twp. covered far more than today's township, and the books give no lot, so this is listed here as the township only.</p><table class="twt"><thead><tr><th>Year</th><th>Person</th><th>Acres or stock</th><th>Book and page</th></tr></thead><tbody>${ratTw('pequannock').sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]).map(r=>`<tr><td class="y">${r[1]}${r[4]?'–'+r[4]:''}</td><td>${r[0]}</td><td>${r[2]}</td><td class="b">${r[3]||'—'}</td></tr>`).join('')}</tbody></table>`:'';
      const src=mu.s.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('; ');
      det.innerHTML=`<summary><span>${mu.n}${cty?'':'<span class="cty"> · '+MUN_CTY[mu.c]+'</span>'}</span><span class="tc">${cntLabel(c)}</span></summary>
        <div class="twb"><p class="twh"><b>History.</b> ${mu.h}</p><p class="twsrc">Sources: ${src}</p>
        ${rows.length?`<h4 class="twm">Deeds at named places (${rows.length})</h4>${tbl(rows)}`:''}
        ${trows.length?`<details class="tonly"><summary>${trows.length} deeds recorded only by old township (could lie only here)</summary>${[...new Set(trows.map(x=>x[0]))].map(id=>`<p class="why2"><b>${PL[id][0]}</b>: ${PL[id][4]}. Could lie in: ${munsOf(id).map(z=>MUN[z].n).join(', ')}.</p>`).join('')}${tbl(trows)}</details>`:''}
        ${mor.length?`<h4 class="twm">Morris land records</h4>${mor.map(r=>`<div class="twr"><b>${r.k}</b> ${r.t}<span class="bs">${PMAP['m:'+r.k][0]==='n'?'named place':'township only'}</span>${alsoIn('m:'+r.k)}<ul>${itemsOf(r).filter(i=>!REC_HOLD.has(RID.M[r.k][r.items.indexOf(i)])).map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('')}`:''}
        ${ratBlock}${shRef(shb,['entry','entries'])}
        </div>`;
      box.appendChild(det)});
  });
}

function rows(id){return D.filter(d=>d[0]===id&&d[1]>=y0&&d[1]<=y1&&landOn&&landVis(id))}
const yrsOf=t=>LKY.has(t)?(LKY.get(t)?[LKY.get(t)]:[]):[...t.replace(/<[^>]+>/g,' ').matchAll(/\b(1[78]\d\d)\b/g)].map(m=>+m[1]);
const inYr=t=>{const ys=yrsOf(t);return (showUnd&&!ys.length)||ys.some(y=>y>=y0&&y<=y1)};
function mShow(r){if(r.mrg)return false;const dated=mItems(r).filter(i=>yrsOf(i).length);
  return (!grpSet.size||grpSet.has(r.g))&&(!dated.length||dated.some(inYr))&&landVis('m:'+r.k)&&(PMAP['m:'+r.k]||cActive('Morris'))&&mItems(r).length>0}

/* ---- base map data (lat, lon), checked against modern geography and the 1801–1809 turnpike charters ---- */
const inPoly=(la,lo,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[yi,xi]=poly[i],[yj,xj]=poly[j];if((yi>la)!==(yj>la)&&lo<(xj-xi)*(la-yi)/(yj-yi)+xi)c=!c}return c};
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* Ramapo layer (Map Layers > Ramapo Valley/Mountains/River). Data, not drawn by hand:
   river: USGS NHD HU4 0203 (Dec 2023), flowlines named "Ramapo River" (GNIS 879599), simplified ~30 m;
   drainage area: USGS/NRCS WBD HUC10 0203010302 "Ramapo River" (2024), simplified ~130 m;
   Ramapo Mountains: GNIS 962157 (Range) point. GNIS has no "Ramapo Valley"; no valley boundary is drawn. */
const RAM_RIV=[[[40.9762,-74.2816],[40.9756,-74.2793]],[[41.0492,-74.2272],[41.0484,-74.2279]],[[41.0652,-74.2091],[41.0633,-74.2126]],[[41.0883,-74.1826],[41.0864,-74.1828],[41.0848,-74.1846]],[[40.9736,-74.2775],[40.9734,-74.2776]],[[41.0888,-74.1824],[41.0888,-74.1825]],[[41.1895,-74.1826],[41.1881,-74.1817]],[[41.0035,-74.2772],[41.0018,-74.2774],[40.9975,-74.2761]],[[41.0754,-74.1978],[41.0742,-74.2016],[41.0729,-74.2037],[41.0712,-74.205],[41.07,-74.2051]],[[41.0553,-74.2229],[41.0529,-74.2246],[41.0507,-74.2271],[41.0492,-74.2272]],[[41.0563,-74.2186],[41.056,-74.2186]],[[41.0963,-74.172],[41.096,-74.1721]],[[41.1188,-74.1603],[41.1178,-74.161],[41.1153,-74.16],[41.1141,-74.1578],[41.1105,-74.1583],[41.1087,-74.1574],[41.1069,-74.1573],[41.1062,-74.1562],[41.104,-74.1561],[41.1031,-74.1556]],[[41.1881,-74.1817],[41.1841,-74.1819],[41.1837,-74.183],[41.1823,-74.1838],[41.1745,-74.1867],[41.1746,-74.1874],[41.1742,-74.1878],[41.1705,-74.19]],[[41.0966,-74.172],[41.0963,-74.172]],[[41.2079,-74.1835],[41.2065,-74.1846],[41.2059,-74.1843],[41.2058,-74.1836]],[[41.0875,-74.1734],[41.0876,-74.1786],[41.0892,-74.1804]],[[41.0608,-74.2161],[41.0607,-74.2162]],[[41.0175,-74.2601],[41.0169,-74.2606]],[[41.0123,-74.2694],[41.0116,-74.2706],[41.0056,-74.2759],[41.0035,-74.2772]],[[41.0169,-74.2606],[41.0161,-74.2622],[41.0161,-74.2641],[41.0152,-74.2653]],[[41.08,-74.1885],[41.0799,-74.189]],[[40.98,-74.2817],[40.9788,-74.2819]],[[40.9856,-74.2796],[40.9831,-74.2815]],[[40.9734,-74.2776],[40.9716,-74.2781],[40.9716,-74.2795]],[[41.0189,-74.2602],[41.0175,-74.2601]],[[41.0783,-74.1895],[41.0774,-74.1909]],[[41.0996,-74.1616],[41.0985,-74.1625]],[[41.2017,-74.1836],[41.2003,-74.1821]],[[41.1031,-74.1556],[41.1022,-74.1572],[41.1008,-74.1583],[41.0996,-74.1616]],[[41.2332,-74.1775],[41.2321,-74.1779],[41.2309,-74.1791]],[[41.0848,-74.1846],[41.0849,-74.1861],[41.0842,-74.1877]],[[41.2052,-74.183],[41.2044,-74.1829],[41.2025,-74.1838],[41.2017,-74.1836]],[[41.0191,-74.2602],[41.0189,-74.2602]],[[41.229,-74.1819],[41.2262,-74.1853]],[[41.2003,-74.1821],[41.1995,-74.1822]],[[41.0774,-74.1909],[41.0776,-74.1949]],[[40.9915,-74.2812],[40.9885,-74.2799],[40.9856,-74.2796]],[[41.2472,-74.1691],[41.2461,-74.1698],[41.2447,-74.1718],[41.2396,-74.1731],[41.2333,-74.1774]],[[41.2111,-74.1824],[41.2103,-74.1824]],[[41.022,-74.2573],[41.0222,-74.2576]],[[41.141,-74.1748],[41.1404,-74.1729],[41.1401,-74.1659],[41.1395,-74.1637],[41.1389,-74.163]],[[40.9924,-74.2785],[40.9923,-74.2787]],[[41.07,-74.2051],[41.0694,-74.2052]],[[41.272,-74.1384],[41.2714,-74.142],[41.2716,-74.1444],[41.272,-74.1462],[41.2732,-74.1474],[41.2733,-74.1486],[41.2739,-74.1491],[41.2739,-74.1503],[41.2719,-74.1531],[41.2672,-74.1555]],[[41.2333,-74.1774],[41.2332,-74.1775]],[[41.1576,-74.1887],[41.1559,-74.1896],[41.1555,-74.1908],[41.1551,-74.1909],[41.1519,-74.1902],[41.1484,-74.1887]],[[41.2079,-74.1834],[41.2079,-74.1835]],[[41.0554,-74.2219],[41.0558,-74.2224],[41.0553,-74.2229]],[[41.0546,-74.2193],[41.0538,-74.2206],[41.0543,-74.2218]],[[41.0674,-74.2055],[41.0652,-74.2091]],[[41.0676,-74.2053],[41.0674,-74.2055]],[[40.9956,-74.2763],[40.9936,-74.2768]],[[40.9975,-74.2761],[40.9956,-74.2763]],[[41.0776,-74.1949],[41.0775,-74.1961]],[[41.0219,-74.2571],[41.022,-74.2573]],[[41.0291,-74.2477],[41.028,-74.2493]],[[41.1995,-74.1822],[41.1963,-74.1834],[41.1934,-74.1836],[41.1925,-74.183],[41.1915,-74.1835],[41.1895,-74.1826]],[[41.0988,-74.1693],[41.0982,-74.1707]],[[41.0681,-74.2049],[41.0676,-74.2053]],[[41.098,-74.1657],[41.0986,-74.1659],[41.0988,-74.1666]],[[41.2307,-74.1794],[41.2294,-74.1813]],[[41.2554,-74.1629],[41.2553,-74.163]],[[41.219,-74.1846],[41.2186,-74.1841],[41.2167,-74.1834]],[[41.0988,-74.1689],[41.0988,-74.1693]],[[40.9809,-74.2814],[40.98,-74.2817]],[[41.2294,-74.1813],[41.229,-74.1819]],[[41.0888,-74.1825],[41.0883,-74.1826]],[[41.096,-74.1721],[41.0944,-74.1719]],[[41.0775,-74.1961],[41.0773,-74.1967],[41.0754,-74.1977]],[[41.2553,-74.163],[41.2544,-74.1638],[41.2537,-74.1655],[41.2511,-74.1678],[41.2499,-74.1684],[41.2487,-74.1682],[41.2472,-74.1691]],[[41.2058,-74.1836],[41.2052,-74.183]],[[41.0426,-74.2333],[41.0414,-74.2339],[41.0405,-74.2369],[41.0383,-74.2385],[41.037,-74.2405]],[[41.0455,-74.2322],[41.0426,-74.2333]],[[41.0633,-74.2126],[41.0624,-74.2144]],[[41.1614,-74.1886],[41.1589,-74.189],[41.1576,-74.1887]],[[40.9923,-74.2787],[40.9921,-74.2804],[40.9915,-74.2812]],[[41.028,-74.2493],[41.0254,-74.2524],[41.0222,-74.2543],[41.0216,-74.2557],[41.0219,-74.2571]],[[41.2262,-74.1853],[41.224,-74.1866]],[[41.0968,-74.165],[41.097,-74.1657]],[[41.1705,-74.19],[41.1691,-74.1907],[41.1663,-74.1904],[41.1632,-74.1912]],[[40.9788,-74.2819],[40.9772,-74.2819]],[[41.0985,-74.1625],[41.0968,-74.165]],[[41.2672,-74.1555],[41.2646,-74.1572],[41.2634,-74.1574],[41.2623,-74.1589],[41.2592,-74.1595],[41.2586,-74.1601]],[[41.0754,-74.1977],[41.0754,-74.1978]],[[41.0891,-74.1813],[41.0888,-74.1824]],[[41.037,-74.2405],[41.0352,-74.2433],[41.0324,-74.2438],[41.0309,-74.2434]],[[41.0298,-74.2454],[41.0296,-74.2466]],[[40.9755,-74.2789],[40.9744,-74.2775]],[[41.0842,-74.1877],[41.0818,-74.1888]],[[41.0892,-74.1804],[41.0891,-74.1813]],[[41.0543,-74.2218],[41.0545,-74.2224],[41.0554,-74.2219]],[[40.9772,-74.2819],[40.9762,-74.2816]],[[41.097,-74.1657],[41.098,-74.1657]],[[41.1484,-74.1887],[41.1452,-74.1867],[41.1432,-74.1843],[41.141,-74.1776],[41.141,-74.1748]],[[41.0607,-74.2162],[41.0599,-74.2167]],[[41.0624,-74.2144],[41.0608,-74.2161]],[[41.0967,-74.1719],[41.0966,-74.172]],[[41.213,-74.1827],[41.2123,-74.1822]],[[41.2103,-74.1824],[41.2079,-74.1834]],[[41.0806,-74.1881],[41.08,-74.1885]],[[41.0988,-74.1682],[41.0988,-74.1689]],[[41.1389,-74.163],[41.1379,-74.1641],[41.1354,-74.1633],[41.1342,-74.1653],[41.1316,-74.1674],[41.1251,-74.1645]],[[41.0887,-74.1728],[41.0875,-74.1734]],[[41.014,-74.2667],[41.0132,-74.2674]],[[41.0818,-74.1888],[41.0806,-74.1881]],[[41.0915,-74.1721],[41.0887,-74.1728]],[[41.0988,-74.1666],[41.0988,-74.1682]],[[40.9716,-74.2795],[40.9723,-74.2806],[40.9713,-74.2819]],[[40.9936,-74.2768],[40.9924,-74.2785]],[[41.1632,-74.1912],[41.1622,-74.1891],[41.1614,-74.1886]],[[41.0296,-74.2466],[41.0291,-74.2477]],[[41.224,-74.1866],[41.2229,-74.1866]],[[41.2574,-74.1616],[41.2565,-74.1628],[41.2554,-74.1629]],[[41.0982,-74.1707],[41.0967,-74.1719]],[[41.0694,-74.2052],[41.0681,-74.2049]],[[41.0152,-74.2653],[41.014,-74.2667]],[[40.9756,-74.2793],[40.9755,-74.2789]],[[41.0484,-74.2279],[41.0462,-74.2296],[41.0455,-74.2322]],[[41.0799,-74.189],[41.0783,-74.1895]],[[40.9831,-74.2815],[40.9809,-74.2814]],[[41.0222,-74.2576],[41.0222,-74.2586],[41.0214,-74.2599],[41.0191,-74.2602]],[[41.2309,-74.1791],[41.2307,-74.1794]],[[41.0599,-74.2167],[41.0582,-74.2181]],[[41.0132,-74.2674],[41.0124,-74.2689]],[[41.0309,-74.2434],[41.0298,-74.2454]],[[41.0572,-74.2186],[41.0563,-74.2186]],[[41.0124,-74.2689],[41.0123,-74.2694]],[[41.0582,-74.2181],[41.0572,-74.2186]],[[40.9744,-74.2775],[40.9736,-74.2775]],[[41.2586,-74.1601],[41.2574,-74.1616]],[[41.0944,-74.1719],[41.093,-74.1713],[41.0915,-74.1721]],[[41.2215,-74.1868],[41.219,-74.1846]],[[41.2167,-74.1834],[41.213,-74.1827]],[[41.2123,-74.1822],[41.2111,-74.1824]],[[41.056,-74.2186],[41.0546,-74.2193]],[[41.1251,-74.1645],[41.1236,-74.1621],[41.1188,-74.1603]],[[41.2229,-74.1866],[41.2219,-74.1864],[41.2215,-74.1868]]];
const RAM_AREA=[[41.3603,-74.1675],[41.3543,-74.1621],[41.3534,-74.1553],[41.3446,-74.1523],[41.3381,-74.1547],[41.3347,-74.1502],[41.3336,-74.1439],[41.3255,-74.1428],[41.3224,-74.1295],[41.3139,-74.1253],[41.3085,-74.118],[41.3081,-74.1098],[41.3106,-74.1024],[41.3063,-74.1013],[41.2979,-74.0907],[41.2994,-74.0861],[41.2975,-74.082],[41.2911,-74.0857],[41.282,-74.0955],[41.279,-74.0911],[41.2766,-74.0916],[41.2633,-74.1053],[41.2613,-74.1035],[41.2587,-74.1045],[41.2562,-74.0977],[41.2386,-74.0916],[41.2377,-74.0892],[41.2275,-74.1007],[41.2259,-74.099],[41.2265,-74.0932],[41.2233,-74.0911],[41.2161,-74.1056],[41.2133,-74.0988],[41.2107,-74.0974],[41.2054,-74.1061],[41.2036,-74.1049],[41.1946,-74.1134],[41.1928,-74.1088],[41.2024,-74.0946],[41.2007,-74.078],[41.2038,-74.0721],[41.2032,-74.0641],[41.2125,-74.0557],[41.2089,-74.0482],[41.207,-74.0493],[41.2043,-74.0466],[41.2032,-74.0511],[41.1932,-74.055],[41.1917,-74.0607],[41.1899,-74.0615],[41.1631,-74.0649],[41.1618,-74.0585],[41.1568,-74.0613],[41.1527,-74.0592],[41.1514,-74.0616],[41.1457,-74.0635],[41.1408,-74.0581],[41.1369,-74.0638],[41.1366,-74.0722],[41.1287,-74.0757],[41.127,-74.0791],[41.1215,-74.0787],[41.1195,-74.0822],[41.1196,-74.0842],[41.1232,-74.0854],[41.1228,-74.0912],[41.1192,-74.0947],[41.1135,-74.0952],[41.1075,-74.1004],[41.1005,-74.1023],[41.0982,-74.1103],[41.1002,-74.1154],[41.0953,-74.1161],[41.0916,-74.1242],[41.0822,-74.1254],[41.0786,-74.1286],[41.0667,-74.1326],[41.0702,-74.1383],[41.0656,-74.1409],[41.0683,-74.1444],[41.065,-74.1534],[41.0499,-74.1612],[41.0455,-74.1731],[41.0427,-74.1751],[41.0441,-74.178],[41.0417,-74.1795],[41.0403,-74.1847],[41.0578,-74.183],[41.0613,-74.1883],[41.0498,-74.1916],[41.0495,-74.1983],[41.041,-74.1993],[41.036,-74.1977],[41.0309,-74.2009],[41.0299,-74.198],[41.0268,-74.202],[41.024,-74.2009],[41.0211,-74.2035],[41.0163,-74.2008],[41.0133,-74.2043],[41.0084,-74.2033],[41.0058,-74.2064],[41.0055,-74.1991],[41.0035,-74.1979],[41.0012,-74.1958],[41.0022,-74.1927],[40.9999,-74.1921],[40.9956,-74.1965],[40.9968,-74.2033],[40.9933,-74.2088],[40.9843,-74.2061],[40.9778,-74.2098],[40.9775,-74.2239],[40.9817,-74.2311],[40.9703,-74.2347],[40.9675,-74.2396],[40.9674,-74.2447],[40.9624,-74.2477],[40.9618,-74.2533],[40.9731,-74.2644],[40.9691,-74.2704],[40.9717,-74.2815],[40.9868,-74.2838],[40.9892,-74.2858],[40.9931,-74.2845],[40.9968,-74.2802],[41.0001,-74.282],[41.005,-74.2897],[41.008,-74.2902],[41.0251,-74.2838],[41.0339,-74.273],[41.0384,-74.2722],[41.0471,-74.2659],[41.0478,-74.2612],[41.0586,-74.2555],[41.0611,-74.2502],[41.0676,-74.2498],[41.0797,-74.2419],[41.0867,-74.2335],[41.0942,-74.2307],[41.0951,-74.2263],[41.0986,-74.2277],[41.0999,-74.2257],[41.1074,-74.2259],[41.118,-74.2177],[41.1231,-74.2224],[41.1244,-74.2293],[41.1362,-74.2179],[41.1394,-74.2176],[41.1439,-74.2247],[41.1503,-74.2262],[41.1553,-74.2206],[41.16,-74.2224],[41.1637,-74.2212],[41.1661,-74.2234],[41.18,-74.2133],[41.1833,-74.2155],[41.185,-74.2217],[41.1897,-74.222],[41.194,-74.2293],[41.1927,-74.2316],[41.1886,-74.2322],[41.1882,-74.2368],[41.1821,-74.2385],[41.1852,-74.2416],[41.19,-74.2392],[41.1963,-74.2399],[41.2003,-74.2472],[41.2032,-74.2484],[41.2034,-74.2518],[41.2069,-74.2498],[41.2087,-74.2454],[41.2124,-74.2441],[41.2186,-74.2481],[41.227,-74.2382],[41.2361,-74.2359],[41.2411,-74.2325],[41.2431,-74.2326],[41.2467,-74.2388],[41.2476,-74.2453],[41.2518,-74.2478],[41.2662,-74.2341],[41.2707,-74.2333],[41.2751,-74.2248],[41.2764,-74.2277],[41.2811,-74.2234],[41.2843,-74.2261],[41.2917,-74.2251],[41.2942,-74.2209],[41.301,-74.2196],[41.3108,-74.2109],[41.3132,-74.2126],[41.3145,-74.2209],[41.3265,-74.2168],[41.3321,-74.209],[41.3362,-74.2067],[41.3282,-74.2052],[41.3264,-74.2031],[41.3337,-74.1922],[41.3336,-74.1873],[41.341,-74.1858],[41.3435,-74.1814],[41.3478,-74.1793],[41.3514,-74.1798],[41.3562,-74.1757],[41.3595,-74.1753],[41.361,-74.1731],[41.3603,-74.1675]];
const RAM_MTN=[41.1209,-74.2004];
/* County boundaries layer: present-day outlines (U.S. Census 2010, the same shapes as the overview map
   in overview.js), drawn over the historical map. Historical county lines differed; see #ctyref. */
function drawCounties(L){if(typeof OVG==='undefined')return;const g=el('g',{class:'ctylay','pointer-events':'none'});
  /* with the base map, it draws the lines (complete counties, everywhere); without it, the lines are drawn here */
  if(!svg.classList.contains('hasbase'))OVG.c.forEach(c=>c.r.forEach(r=>el('path',{class:'cty-line',d:path(r)+'Z'},g)));
  OVG.c.forEach(c=>{if(c.l)L(c.l[0],c.l[1],c.n+(c.s==='NJ'?'':', '+(ST_AB[c.s]||c.s)),'ctynow','middle')})}
/* County lines on 1 June 1830 (C1830, frontend/counties1830.js, built by tools/county1830_geo.py from the Newberry Library's
   Atlas of Historical County Boundaries; Michelle's decisions B, C and E, 1 Dec 2026). Each line says how it was drawn (k):
   p from a present-day line that Newberry's 1830 line follows within 0.6 km (probably unchanged, not proven); d an existing
   line kept where Newberry differs by more than 0.6 km and records no change; a Newberry's own 1830 line (documented, drawn
   approximately). A top-level group, so it shows over the overview map too. Lines between states are the base map's.
   Second-region lines (s starting "second region", or r2) are drawn there always, so not repeated here. */
function drawC1830(){if(typeof C1830==='undefined')return;const g=el('g',{class:'c1830','pointer-events':'none'});
  C1830.l.forEach(l=>{if(l.r2||/^second region/.test(l.s))return;el('path',{d:path(l.p),class:'c30 c30-'+l.k},g)})}
/* Township lines about 1830 (TWX, frontend/townships.js, built by tools/township_geo.py; method and sources in
   #twpref and docs/townships-1830.md): Essex, Morris, Passaic, Bergen (with Hudson), Union, Sussex, Warren and Somerset.
   Drawn with the Township boundaries layer in the style of the stored lines. With TWX.b set, the stored schematic
   Morris and Essex lines (BOUNDS) are not drawn, because TWX draws those townships; BOUNDS and TWPL stay unchanged
   in the data (delete "b" to show BOUNDS again). TWX.m moves where a stored TWPL name is shown when the stored point
   falls outside its township; record circles still use TWPL. TWX.t: [lat, lon, name, key]; TWX.c: county names.
   TWX.h: stored TWPL names not shown, because the township did not yet exist about 1830 (Paterson, 1831).
   TWX.a: [points, [township, township], source] lines that run inside a present-day town, traced from Snyder's county
   maps (Bulletin 67) and drawn dashed ("drawn approximately"); TWX.s[source] = [map and page, error].
   Paths and labels run past the historical map's frame (Sussex, Warren, Somerset), so labels are not clipped. */
function drawTwx(){if(typeof TWX==='undefined')return;const g=el('g',{class:'twx','pointer-events':'none'});
  TWX.l.forEach(([p])=>el('path',{d:path(p),fill:'none',stroke:'var(--bound)','stroke-width':1.3,'stroke-dasharray':'1 4','stroke-linecap':'round','stroke-opacity':G_BOUND_O},g));
  /* a 4th element is a change after 1830 (Snyder), named when the reader points at the line */
  (TWX.a||[]).forEach(([p,ab,,note])=>{const e=el('path',{d:path(p),class:'twa',fill:'none',stroke:'var(--bound)','stroke-width':1.3,'stroke-dasharray':'6 4','stroke-linecap':'butt','stroke-opacity':G_BOUND_O},g);
    if(note){e.classList.add('twa-n');el('title',{},e).textContent=ab.join('–')+' line, c. 1830, drawn approximately (Snyder). Changed later: '+note}});
  TWX.t.forEach(([a,b,t,k])=>{const[x,y]=P(a,b);const e=txt(x,y,t,'twplabel'+(showWJ&&inPoly(a,b,WJPOLY)?' wj':''),'middle');if(k)e.dataset.tk=k;g.appendChild(e)});
  (TWX.c||[]).forEach(([a,b,t])=>{const[x,y]=P(a,b);g.appendChild(cLab(txt(x,y,t,'cntylabel','middle'),t))})}
/* Saddle River Twp. lay west of the Saddle River; its stored name point sits on the river, so the name is shown
   inside the township instead (consolidated corrections, Dec 2026; display only, the stored point is unchanged) */
const TW_MOVE={'Saddle River':[40.958,-74.128]};
const twLL=(a,b,t)=>{const m=TW_MOVE[t]||(typeof TWX!=='undefined'&&TWX.m&&TWX.m[t]);return m?[m[0],m[1]]:[a,b]};
function drawRamapo(L){const g=el('g',{class:'ram','pointer-events':'none'});
  el('path',{class:'ram-area',d:path(RAM_AREA)+'Z'},g);
  RAM_RIV.forEach(p=>el('path',{class:'ram-riv',d:path(p),'stroke-width':1.6*G_RIV_W},g));
  /* the labels go in the layer's own group, so the layer (on from the start) shows at every zoom, the opening view included */
  const put=t=>{if(t)g.appendChild(t);return t};
  /* names kept apart (Michelle, 2 Dec 2026): the drainage area named east of the valley, the mountains west of the river */
  put(L(41.10,-74.105,'Ramapo River drainage area','terlabel ramlab ramarea ramd','start'));
  put(L(RAM_MTN[0],RAM_MTN[1],'Ramapo Mountains','terlabel ramlab ramd','end',-14,-8));
  put(L(41.035,-74.243,'Ramapo River','rivlabel ramlab ramd','end',-6,0));
  /* at the opening (county) zoom: two short names either side of the area, clear of the county names */
  put(L(41.215,-74.262,'Ramapo Mts.','terlabel ramlab ramz','end',0,0));
  put(twoLine(L(41.215,-74.118,'Ramapo R.','rivlabel ramlab ramz','start',0,0),'& Valley',null));
  /* Ramapo Valley (Michelle's choice, 1 Dec 2026): GNIS names no "Ramapo Valley", so no outline is drawn; the name is
     set along the river between Pompton Lakes and Sloatsburg and marked approximate */
  {const a=P(41.0,-74.27),b=P(41.13,-74.167),ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,[x,y]=P(41.07,-74.198);
    const t=put(L(41.07,-74.198,'Ramapo Valley (approx.)','terlabel ramlab ramval ramd','middle',0,0));
    if(t)t.setAttribute('transform',`rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}) translate(0 ${(-9).toFixed(1)})`)}}
/* With the Ramapo layer on, the river is drawn from USGS data, so the older sketched Ramapo (New Jersey and New York
   parts) is not drawn as well; the stored sketch is unchanged */
const isRamapoSketch=pts=>pts.length&&Math.abs(pts[pts.length-1][0]-41.14)<.005&&Math.abs(pts[pts.length-1][1]+74.165)<.005&&Math.abs(pts[0][0]-40.99)<.005
/* terrain layer, schematic: ridges, Highlands upland, former Lake Passaic basin and meadows (sources in #tersec) */
/* data: served by /data.js */
function drawTerrain(g,w,h){
  g.setAttribute('pointer-events','none');
  const pts=a=>a.map((p,i)=>(i?'L':'M')+P(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join(' ');
  /* the Highlands from the NJ Geological Survey's province map (TERG.hl, frontend/terrain.js; Michelle's choice, 1 Dec
     2026) in place of the sketched outline, which stays in the stored data (TER.hl) unchanged */
  const HLG=typeof TERG!=='undefined'&&TERG.hl&&TERG.hl.length;
  /* and in New York the Hudson Highlands from the NY State Museum's province map (TERG.hlny), drawn the same way and
     as published: the two surveys are not joined at the state line (Michelle's choice, 1 Dec 2026) */
  if(HLG){[...TERG.hl,...(TERG.hlny||[])].forEach(poly=>{const d=poly.map(r=>pts(r)+'Z').join(' ');
      el('path',{d,fill:'var(--ridge)','fill-opacity':.09,'fill-rule':'evenodd',stroke:'var(--ridge)','stroke-width':1.4,'stroke-dasharray':'6 4','stroke-opacity':.55},g)})}
  else{el('path',{d:pts(TER.hl)+'Z',fill:'var(--ridge)','fill-opacity':.09,stroke:'none'},g);
    el('path',{d:pts(TER.hl.slice(0,15)),fill:'none',stroke:'var(--ridge)','stroke-width':1.4,'stroke-dasharray':'6 4',opacity:.55},g)}
  el('path',{d:pts(TER.lake)+'Z',fill:'var(--river)','fill-opacity':.07,stroke:'var(--river)','stroke-width':1,'stroke-dasharray':'3 4',opacity:.6},g);
  el('path',{d:pts(TER.meadow)+'Z',fill:'var(--river)','fill-opacity':.15,stroke:'var(--river)','stroke-width':1,'stroke-dasharray':'2 3','stroke-opacity':G_RIV_O},g);
  const s=TER.swamp,ep=[];for(let i=0;i<24;i++){const a=i/24*2*Math.PI;ep.push([s.c[0]+s.ry*Math.sin(a),s.c[1]+s.rx*Math.cos(a)])}
  el('path',{d:pts(ep)+'Z',fill:'var(--river)','fill-opacity':.15,stroke:'var(--river)','stroke-width':1,'stroke-dasharray':'2 3','stroke-opacity':G_RIV_O},g);
  TER.ridges.forEach(r=>{
    el('path',{d:pts(r),fill:'none',stroke:'var(--ridge)','stroke-width':11,'stroke-opacity':G_RIDGE_O,'stroke-linecap':'round','stroke-linejoin':'round'},g);
    const q=r.map(p=>P(p[0],p[1]));let carry=7;
    for(let i=0;i<q.length-1;i++){const[x0,y0]=q[i],[x1,y1]=q[i+1],d=Math.hypot(x1-x0,y1-y0);let t=carry;
      while(t<d){const x=x0+(x1-x0)*t/d,y=y0+(y1-y0)*t/d;el('path',{d:`M${(x-5).toFixed(1)},${(y+3.5).toFixed(1)}L${x.toFixed(1)},${(y-5).toFixed(1)}L${(x+5).toFixed(1)},${(y+3.5).toFixed(1)}Z`,fill:'var(--ridge)','fill-opacity':G_CHEV_O},g);t+=16}
      carry=t-d}});
  /* features from published data are named also beyond the historical map's frame, where the base map goes on */
  const labAny=(la,lo,t,c,an,dx,dy)=>{const[x,y]=P(la,lo);const e=el('text',{x:x+(dx||0),y:y+(dy||0),class:c,'text-anchor':an||'start'},g);e.textContent=t;return e};
  const lab=(la,lo,t,c,an,dx,dy)=>{const[x,y]=P(la,lo);if(x>6&&x<w-6&&y>12&&y<h-6){const e=el('text',{x:x+(dx||0),y:y+(dy||0),class:c,'text-anchor':an||'start'},g);e.textContent=t}};
  /* the Highlands name inside the Highlands (the old place, by Newton, is in the Kittatinny Valley) */
  if(HLG)labAny(41.05,-74.555,'HIGHLANDS','terbig','middle');
  if(HLG&&TERG.hlny)labAny(41.45,-74.0,'HUDSON HIGHLANDS','terbig','middle');
  else{lab(41.064,-74.733,'HIGHLANDS','terbig','start');lab(41.064,-74.733,'upland: ridges up to','tersub','start',0,15);lab(41.064,-74.733,'about 1,500 ft','tersub','start',0,29)}
  /* Kittatinny Mountain, its crest traced from USGS elevation data, and High Point (GNIS) */
  if(typeof TERG!=='undefined'&&TERG.kit){const r=TERG.kit;
    el('path',{d:pts(r),fill:'none',stroke:'var(--ridge)','stroke-width':11,'stroke-opacity':G_RIDGE_O,'stroke-linecap':'round','stroke-linejoin':'round'},g);
    const q=r.map(p=>P(p[0],p[1]));let carry=7;
    for(let i=0;i<q.length-1;i++){const[x0,y0]=q[i],[x1,y1]=q[i+1],d=Math.hypot(x1-x0,y1-y0);let t=carry;
      while(t<d){const x=x0+(x1-x0)*t/d,y=y0+(y1-y0)*t/d;el('path',{d:`M${(x-5).toFixed(1)},${(y+3.5).toFixed(1)}L${x.toFixed(1)},${(y-5).toFixed(1)}L${(x+5).toFixed(1)},${(y+3.5).toFixed(1)}Z`,fill:'var(--ridge)','fill-opacity':G_CHEV_O},g);t+=16}
      carry=t-d}
    {const a=P(41.07,-74.93),b=P(41.18,-74.78),ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,[x,y]=P(41.125,-74.855);
      {const e=el('text',{x,y,class:'terlabel','text-anchor':'middle',transform:`rotate(${ang.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}) translate(0 19)`},g);e.textContent='Kittatinny Mtn'}}
    const[hla,hlo,hft]=TERG.hp,[hx,hy]=P(hla,hlo);
    {el('path',{d:`M${(hx-6).toFixed(1)},${(hy+4.5).toFixed(1)}L${hx.toFixed(1)},${(hy-6).toFixed(1)}L${(hx+6).toFixed(1)},${(hy+4.5).toFixed(1)}Z`,fill:'var(--ridge)',stroke:'var(--paper)','stroke-width':1},g);
      labAny(hla,hlo,'High Point','terlabel','start',9,2);labAny(hla,hlo,'about '+(Math.round(hft/10)*10).toLocaleString('en-US')+' ft','tersub','start',9,15)}}
  lab(40.990,-74.545,'Green Pond Mtn','terlabel zsec','end',-8,0);
  lab(40.988,-74.455,'Copperas Mtn','terlabel zsec','start',6,0);
  lab(40.968,-74.733,'Longwood & Berkshire valleys','terlabel zsec','start',0,3);
  lab(40.918,-74.368,'Hook Mtn','terlabel zsec','end',-8,0);
  lab(40.705,-74.490,'Long Hill','terlabel zsec','end',-8,0);
  lab(40.913,-74.215,'First Watchung Mtn','terlabel zsec','start',8,-6);
  lab(40.895,-74.232,'Second Watchung Mtn','terlabel zsec','end',-14,-3);
  lab(40.722,-74.470,'Great Swamp','terlabel zsec','middle',0,4);
  lab(40.683,-74.480,'Former Lake Passaic basin: flat valley floor','terlabel zsec','middle',0,0);
  lab(40.846,-74.392,'Passaic meadows','terlabel zsec','start',30,-10);
}
/* data: served by /data.js */
/* township lines c. 1830 */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* roads: [points, label, labelLat, labelLon, anchor, where] where: c core-only label, m label outside core view, a always */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* New York counties shown: all of them to begin with (every location starts ticked) */
const nyOn=new Set(MUN_ORDER.filter(c=>stateOf(c)==='NY'&&!munIds(c).length));
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* The frame of the detailed historical map is fixed (it used to widen and narrow as New York counties were ticked, which
   redrew the whole map at a new scale); ticking a county now only shows or hides it. */
function setFrame(){const la=[...FRAMEMAX.lat],lo=[...FRAMEMAX.lon];if(!P)P=proj();const p=proj(),c=p(la[0],lo[1]);
  VIEWS.all={lat:la,lon:lo,W:c[0],H:c[1]}}
function fitTo(pts){if(!pts.length)return;const A=VIEWS.all,xy=pts.map(p=>P(Math.min(A.lat[1],Math.max(A.lat[0],p[0])),Math.min(A.lon[1],Math.max(A.lon[0],p[1])))),xs=xy.map(q=>q[0]),ys=xy.map(q=>q[1]),{W,H}=VIEWS[view];
  const f=Math.min(1,Math.max(.25,1.1*Math.max((Math.max(...xs)-Math.min(...xs))/W,(Math.max(...ys)-Math.min(...ys))/H)));Z.zoomTo((Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2,f)}
/* data: served by /data.js */
/* data: served by /data.js */
/* data: served by /data.js */
/* the rivers drawn on the base map from USGS data (TERG.rv): named here, on the historical map, where they cross it */
const riversOnBase=()=>typeof TERG!=='undefined'&&TERG.rv&&document.getElementById('map').classList.contains('hasbase');
/* where each name goes: near this point, set along the river (the nearest stretch of it) */
const RIVLAB=[[41.00,-74.905,'Paulins Kill'],[40.86,-75.00,'Pequest R.'],[40.79,-74.86,'Musconetcong R.'],[41.17,-74.585,'Wallkill R.'],
  [40.535,-74.55,'Raritan R.'],[40.70,-74.775,'S. Br. Raritan R.'],[40.67,-74.655,'N. Br. Raritan R.'],[41.155,-74.88,'Flat Brook'],
  [41.82,-75.11,'Delaware R.'],[42.12,-75.02,'E. Br. Delaware R.'],[42.15,-75.12,'W. Br. Delaware R.']];
function drawRivLabels(){if(!riversOnBase())return;
  RIVLAB.forEach(([a,b,t])=>{let best=null;const[tx,ty]=P(a,b);
    TERG.rv.forEach(r=>{if(r.n!==t||r.r)return;const q=r.p.map(p=>P(p[0],p[1]));
      q.forEach((p,i)=>{const d=Math.hypot(p[0]-tx,p[1]-ty);if(!best||d<best.d)best={d,q,i}})});
    if(!best)return;const{q,i}=best,A=q[Math.max(0,i-4)],B=q[Math.min(q.length-1,i+4)];
    let ang=Math.atan2(B[1]-A[1],B[0]-A[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<=-90)ang+=180;
    const[x,y]=q[i],e=txt(x,y,t,'rivlabel rivrot','middle');e.style.setProperty('--rot',ang.toFixed(1)+'deg')});
  /* the reservoirs (present-day water over the old river courses) are named with the year they were placed in service */
  (TERG.res||[]).forEach(r=>{const o=r.p.reduce((a,b)=>b[0].length>a[0].length?b:a)[0];
    const la=o.reduce((s,p)=>s+p[0],0)/o.length,lo=o.reduce((s,p)=>s+p[1],0)/o.length,[x,y]=P(la,lo);
    txt(x,y+16,r.n,'rivlabel','middle');txt(x,y+28,'(in service '+r.y+')','rivlabel','middle')})}
/* a sketched ridge that lies mostly inside the Highlands drawn from the NJ and NY surveys (TERG.hl, TERG.hlny) is
   superseded by them and not drawn (the stored sketch is unchanged). Only the sketches of the Highlands themselves are
   tested: a separately named mountain (Schunemunk, the Palisades, the Shawangunk) stays, wherever it lies */
const HL_SKETCH=new Set(['Ramapo Mts','Hudson Highlands','']);
function inHighlands(p,n){if(typeof TERG==='undefined'||!TERG.hlny||!HL_SKETCH.has(n||''))return false;const polys=[...TERG.hl,...TERG.hlny];
  const inRing=(la,lo,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a1,o1]=r[i],[a2,o2]=r[j];
    if((a1>la)!==(a2>la)&&lo<(o2-o1)*(la-a1)/(a2-a1)+o1)c=!c}return c};
  const inside=([la,lo])=>polys.some(poly=>inRing(la,lo,poly[0])&&!poly.slice(1).some(h=>inRing(la,lo,h)));
  const s=[];for(let i=0;i<p.length-1;i++)for(let t=0;t<4;t++)s.push([p[i][0]+(p[i+1][0]-p[i][0])*t/4,p[i][1]+(p[i+1][1]-p[i][1])*t/4]);
  s.push(p[p.length-1]);return s.filter(inside).length/s.length>=.6}
function drawNYTer(L){const any=cs=>cs.some(c=>nyOn.has(c));
  NYRIV.forEach(r=>{if(!any(r.c)||(showRam&&r.n==='Ramapo R.')||(r.n==='Wallkill R.'&&riversOnBase()))return;if(!(r.n==='Delaware R.'&&typeof TWX!=='undefined'&&TWX.r))el('path',{d:path(r.p),fill:'none',stroke:'var(--river)','stroke-width':r.w*G_RIV_W,'stroke-opacity':G_RIV_O,'stroke-linecap':'round','stroke-linejoin':'round'});L(r.la[0],r.la[1],r.n,'rivlabel','start',6,-4)});
  if(!showTer)return;
  NYRIDGE.forEach(r=>{if(!any(r.c)||inHighlands(r.p,r.n))return;el('path',{d:path(r.p),fill:'none',stroke:'var(--ridge)','stroke-width':11,'stroke-opacity':G_RIDGE_O,'stroke-linecap':'round','stroke-linejoin':'round'});
    const q=r.p.map(p=>P(p[0],p[1]));let carry=7;
    for(let i=0;i<q.length-1;i++){const[x0,y0]=q[i],[x1,y1]=q[i+1],d=Math.hypot(x1-x0,y1-y0);let t=carry;
      while(t<d){const x=x0+(x1-x0)*t/d,y=y0+(y1-y0)*t/d;el('path',{d:`M${(x-5).toFixed(1)},${(y+3.5).toFixed(1)}L${x.toFixed(1)},${(y-5).toFixed(1)}L${(x+5).toFixed(1)},${(y+3.5).toFixed(1)}Z`,fill:'var(--ridge)','fill-opacity':G_CHEV_O});t+=16}
      carry=t-d}
    /* the sketched ridge once labelled "Ramapo Mts" crosses the river and runs into the Hudson Highlands; it is kept,
       named as part of the Highlands (Michelle's choice, 1 Dec 2026), and the Ramapo Mountains are named from GNIS */
    if(r.n)L(r.la[0],r.la[1],r.n==='Ramapo Mts'?'Highlands (approx.)':r.n,'terlabel','start',10,0)});
  NYVAL.forEach(v=>{if(any(v.c))L(v.la[0],v.la[1],v.n,'terlabel','middle')})}
function drawNY(L){if(!nyOn.size)return;const on=c=>nyOn.has(c);drawNYTer(L);
  el('path',{d:path([[41.357,-74.694],[41.000,-73.894]]),fill:'none',stroke:'var(--bound)','stroke-width':2,'stroke-dasharray':'10 4 2 4'});if(on('Orange')||on('Rockland'))L(41.215,-74.380,'NEW JERSEY – NEW YORK LINE (approx.)','maplabel','middle');
  const cs=new Set();nyOn.forEach(c=>(NYCOAST[c]||[]).forEach(i=>cs.add(i)));cs.forEach(i=>el('path',{d:path(NYC_COAST[i]),fill:'none',stroke:'var(--river)','stroke-width':1.6*G_RIV_W,'stroke-opacity':G_RIV_O,'stroke-linejoin':'round'}));
  if(on('Westchester')||on('Putnam')){el('path',{d:path(NYCT),fill:'none',stroke:'var(--bound)','stroke-width':2,'stroke-dasharray':'10 4 2 4'});twoLine(L(41.300,-73.560,'N.Y. – CONN. LINE','maplabel','end'),'(approx.)')}
  nyOn.forEach(c=>{const l=NYLAB[c];if(l){const y=(l[2].match(/\((1[89]\d\d)\)/)||[])[1];cLab(L(l[0],l[1],l[2],'cntylabel'+(y&&+y>1830?' cnty-later':''),'middle'),l[2])}TFK.filter(k=>TF[k].ny&&TF[k].c===c).map(k=>[TF[k].ll[0],TF[k].ll[1],TF[k].n.replace(/ \(then .*\)/,'')]).forEach(([a,b,t])=>{const[x,y]=P(a,b);if(x<0||y<0)return;el('circle',{cx:x,cy:y,r:2.2,fill:'var(--muted)'});txt(x+5,y-5,t,'ctx nyt')})})}
/* towns: lat, lon, name, core? */
/* data: served by /data.js */

function draw(){tipHide();
  svg.innerHTML='';setFrame();P=proj(view);const{W,H}=VIEWS[view];svg.setAttribute('viewBox',ovBox().map(n=>+n.toFixed(2)).join(' '));
  const core=view==='core';
  const inb=(a,b,m=0)=>{const[x,y]=P(a,b);return x>m&&x<W-m&&y>m&&y<H-m};
  const L=(a,b,t,c,an,dx=0,dy=0)=>{const[x,y]=P(a,b);if(x>0&&x<W&&y>0&&y<H)return txt(x+dx,y+dy,t,c,an)};
  if(showTer){const gt=el('g',{});drawTerrain(gt,W,H)}
  if(showWJ)el('path',{d:path(WJPOLY)+'Z',fill:'var(--jline)','fill-opacity':.1,stroke:'none'});
  if(showRam)drawRamapo(L);
  if(showCty)drawCounties(L);
  if(showC30)drawC1830();
  RIVERS.forEach(([w,pts])=>(showRam&&isRamapoSketch(pts))||el('path',{d:path(pts),fill:'none',stroke:'var(--river)','stroke-width':(core?w:w*.85)*G_RIV_W,'stroke-opacity':G_RIV_O,'stroke-linecap':'round','stroke-linejoin':'round'}));
  RIV_DASH.forEach(([w,pts])=>el('path',{d:path(pts),fill:'none',stroke:'var(--river)','stroke-width':(core?w:w*.85)*G_RIV_W*.8,'stroke-opacity':G_RIV_O,'stroke-dasharray':'3 2.5','stroke-linecap':'butt'}));
  /* The Delaware (state line with Pennsylvania), drawn from present-day boundaries by tools/township_geo.py (TWX.r).
     While it is drawn, the schematic Delaware stored in NYRIV is not (NYRIV itself is unchanged). */
  if(typeof TWX!=='undefined'&&TWX.r){TWX.r.forEach(pts=>el('path',{d:path(pts),fill:'none',stroke:'var(--river)','stroke-width':(core?2.5:2.5*.85)*G_RIV_W,'stroke-opacity':G_RIV_O,'stroke-linecap':'round','stroke-linejoin':'round'}));
    [[41.13,-75.005],[40.47,-75.09]].forEach(([a,b])=>L(a,b,'Delaware R.','rivlabel','end',-8,0))}
  drawRivLabels();
  el('path',{d:path(POND)+'Z',fill:'var(--river)','fill-opacity':.28,stroke:'var(--river)','stroke-width':1,'stroke-opacity':G_RIV_O});
  drawLFZ(W,H);
  RIDGES.forEach(p=>el('path',{d:path(p),fill:'none',stroke:'var(--ridge)','stroke-width':2,'stroke-dasharray':'2 5','stroke-opacity':G_BOUND_O}));
  if(showTwp){
    if(typeof TWX==='undefined'||!TWX.b)BOUNDS.forEach(p=>el('path',{class:'twb',d:path(p),fill:'none',stroke:'var(--bound)','stroke-width':1.3,'stroke-dasharray':'1 4','stroke-linecap':'round','stroke-opacity':G_BOUND_O}));
    drawTwx();
    TWPL.forEach(([a0,b0,t])=>{if(typeof TWX!=='undefined'&&TWX.h&&TWX.h.includes(t))return;const[a,b]=twLL(a0,b0,t);L(a,b,t,'twplabel'+(showWJ&&inPoly(a,b,WJPOLY)?' wj':''),'middle')});
    /* a county formed after 1830 (the stored label carries its year, e.g. "BRONX CO. (1914)") is a present-day name: grey */
    /* two stored county names are shown elsewhere in their county so they do not cover place names (Michelle's approval,
       2 Dec 2026): MORRIS CO. sat on Pequannock, BERGEN CO. on Saddle R. The stored CNTY data is unchanged. */
    const CNTY_AT={'MORRIS CO.':[40.945,-74.585],'BERGEN CO.':[41.015,-74.052]};
    CNTY.map(([a,b,t])=>CNTY_AT[t]?[CNTY_AT[t][0],CNTY_AT[t][1],t]:[a,b,t]).forEach(([a,b,t])=>{const y=(t.match(/\((1[89]\d\d)\)/)||[])[1];cLab(L(a,b,t,'cntylabel'+(y&&+y>1830?' cnty-later':'')+(showWJ&&inPoly(a,b,WJPOLY)?' wj':''),'middle'),t)});
  }
  if(showRds){
    ROADS.forEach(([pts,lab,la,lo,an,wh])=>{
      el('path',{d:path(pts),fill:'none',stroke:'var(--road)','stroke-width':1.6,'stroke-dasharray':'7 4','stroke-linecap':'round'});
      if(lab&&(wh==='a'||(wh==='c'&&core)||(wh==='m'&&!core)))L(la,lo,lab,'roadlabel',an,0,-5)});
    el('path',{d:path(CANAL),fill:'none',stroke:'var(--river)','stroke-width':1.6,'stroke-dasharray':'1.5 4','stroke-linecap':'round'});
    if(core)L(40.850,-74.173,'Morris Canal (1831)','roadlabel','end');else L(40.912,-74.385,'Morris Canal (1831)','roadlabel','start',0,-6);
  }
  if(showJL){
    const jp=(pts,w,dash,op)=>el('path',{d:path(pts),fill:'none',stroke:'var(--jline)','stroke-width':w,'stroke-dasharray':dash||'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:op||1});
    const LAWL=a=>[a,-74.740+0.321*(40.872-a)];
    jp([[41.000,-74.300],[41.003,-74.330],[41.012,-74.360],[41.022,-74.395],[41.035,-74.420],[41.047,-74.435],[41.060,-74.460],[41.085,-74.480]],2,'1 5',.7);
    jp([[40.897,-74.273],[40.893,-74.295],[40.880,-74.312],[40.862,-74.327],[40.845,-74.332],[40.822,-74.337],[40.800,-74.348],[40.778,-74.357],[40.757,-74.368],[40.738,-74.373],[40.722,-74.390],[40.703,-74.420],[40.685,-74.465],[40.675,-74.520],[40.684,-74.545]],core?3:2.2,'8 6');
    jp([[40.897,-74.273],[40.920,-74.278],[40.945,-74.283],[40.968,-74.281],[40.990,-74.283],[41.000,-74.300]],core?6:4.5);
    jp([[41.000,-74.300],[41.000,-74.050]],core?6:4.5);
    jp([LAWL(40.92),LAWL(40.60)],3,'3 6');
    L(41.000,-74.085,'Coxe–Barclay line (1688), due east along 41°N','jlabel','end',0,-8);
    L(41.000,-74.085,'Proposed 1688, rescinded 1718: not permanent','jlabel','end',0,-21);
    L(40.757,-74.330,'East Jersey side','jside','start',0,0);
    L(41.056,-74.540,'West Jersey side (proposed, 1688)','jside','start',0,0);
    if(view==='morris')L(40.835,-74.640,'West Jersey side (proposed, 1688)','jside','start',0,0);
    if(view==='core')L(40.915,-74.318,'West Jersey (proposed)','jside','start',0,0);
    L(40.700,-74.664,'Lawrence line (1743), approx.; accepted 1855','jlabel','start',0,0);
    L(40.690,-74.664,'East of it: East Jersey','jside','start',0,0);
    if(view!=='core'){txt(8,18,'Keith line (1687) lies west of this map.','maplabel');txt(8,31,'Coxe–Barclay continues SW to the Lamington R.','maplabel')}
  }
  /* water and ridge names */
  if(core){L(40.898,-74.140,'Passaic River','rivlabel');L(40.930,-74.280,'Pompton R.','rivlabel','end');L(40.803,-74.183,'Second R.','rivlabel');L(40.836,-74.172,'Third R.','rivlabel');L(40.852,-74.236,'Peckman R.','rivlabel','end');L(40.905,-74.100,'Saddle R.','rivlabel');
    L(40.790,-74.243,'FIRST MTN','ridgelabel');L(40.800,-74.279,'SECOND MTN','ridgelabel');}
  else{L(40.775,-74.360,'Passaic River','rivlabel','start',6);L(40.958,-74.283,'Pompton R.','rivlabel','end',-6);L(40.893,-74.440,'Rockaway R.','rivlabel','start',0,16);L(41.000,-74.360,'Pequannock R.','rivlabel zsec',view==='morris'?'end':'start',view==='morris'?-8:0,view==='morris'?10:0);
    L(41.018,-74.492,'Green Pond','rivlabel zsec','end',-8);L(40.955,-74.535,'Burnt Meadow Br.','rivlabel zsec','end',-6);L(40.962,-74.462,'Beaver Br.','rivlabel zsec','start',8);L(40.846,-74.542,'Den Br.','rivlabel zsec','start',6,14);L(40.806,-74.462,'Whippany R.','rivlabel zsec','start',14,view==='morris'?36:30);
    if(view==='all'){L(40.960,-74.0951,'Saddle R.','rivlabel','start',6);{const e=L(40.930,-74.0309,'Hackensack River','rivlabel','start',6);if(e)e.dataset.full='1'}L(40.985,-73.8936,'Hudson R.','rivlabel','start',8);}}
  /* towns */
  TOWNS.forEach(([a,b,t,c])=>{if(core?!c:c)return;if(!inb(a,b,4))return;const[x,y]=P(a,b);el('circle',{class:'tdot',cx:x,cy:y,r:2.2,fill:'var(--muted)'});
    const right=x>W-150,low=(t==='Chester'||t==='Mendham'||t==='Morris Plains'||t==='Charlottenburg'||t==='Madison'||t==='Whippany'||t==='Mt Pleasant');const tlo=TLO[t];if(tlo)txt(x+tlo[0],y+tlo[1],t,'ctx',tlo[2]);else txt(x+(right?-5:t==='Parsippany'?10:5),y+(low?14:-5),t,'ctx',right?'end':'start')});
  if(view==='all')drawNY(L);

  txt(8,H-10,'Approximate positions, not to survey. N ↑','maplabel');
  /* Swine Field */
  if(courtOn&&!swineOn()&&inb(40.824,-74.306)){const[x,y]=P(40.824,-74.306);const sg=el('g',{class:'mk',tabindex:0,role:'button','aria-label':'Swine Field court case'});el('rect',{x:x-6,y:y-6,width:12,height:12,transform:`rotate(45 ${x} ${y})`,fill:'var(--paper)',stroke:'var(--accent)','stroke-width':2},sg);const sp=()=>popShow('Swine Field (court case, not a deed)',`${/approximate/.test(SWINE)?'':'<p>Approximate position.</p>'}<ul><li>${SWINE}</li></ul>`,()=>{showTab('court');document.getElementById('records').scrollIntoView({behavior:'smooth',block:'start'})},'Open the Court tab');sg.addEventListener('click',sp);sg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sp()}});
   if(showLbl){const rt=!core&&x>W-130;const swl=txt(x+(rt?-10:10),y+16,core?'Swine Field: Simon Kent, tenant 1766–70':'Swine Field 1766–70','yrlabel pinlab',rt?'end':'start');swl.dataset.px=x;swl.dataset.py=y}}

  /* deed townships (one marker per township as recorded; no counts) */
  const labs=[];
  if(layer!=='morris')Object.entries(TGP).forEach(([id,p])=>{
    const r=rowsG(id);if(!r.length&&!(core&&p[5]))return;
    const[x,y]=P(p[1],p[2]);if(x<0||x>W||y<0||y>H)return;
    const key='e:'+id;
    const rad=r.length?12*(core?1:.8):6;
    const g=el('g',{class:'mk oldtw','aria-hidden':'true','data-mk':key});
    el('circle',{cx:x,cy:y,r:rad,fill:'var(--accent)',stroke:sel===key?'var(--ink)':'var(--paper)','stroke-width':sel===key?3:2},g);
    const goR=()=>{pick(key,true);setTimeout(()=>{const n=document.querySelector('.place.on');n&&n.scrollIntoView({block:'nearest',behavior:'smooth'})},80)};const pop=()=>{tipHide();const rs=r.slice().sort((a,b)=>a[1]-b[1]);popShow(p[0]+': land records',`<p>${rs.length} ${rs.length===1?'record':'records'} in the years chosen in Filters, by township as recorded. The marker is the middle of the township's named places, not a lot.</p><ul>${rs.map(d=>`<li><b>${d[1]}</b>, ${tipEsc(d[2])}: ${endDot(tipEsc(d[3])+(d[4]?' ('+tipEsc(d[4])+' ac)':''))}</li>`).join('')}</ul>`,popHide,'Done')};
    g.addEventListener('click',pop);tipHook(g,()=>tipE(id,p,r));
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pop()}});
    if(false){
      const ys=r.map(d=>d[1]),yr=Math.min(...ys)===Math.max(...ys)?''+ys[0]:Math.min(...ys)+'–'+Math.max(...ys);
      const names=[...new Set(r.map(d=>firstNames(d[3])).flat())].slice(0,4).join(', ');
      labs.push({key,x:x+rad+4,y,rad,name:!core&&p[5]?p[0].replace(' Twp.',''):p[0],sub:yr+(names?' · '+names:'')});
    }
  });
  labs.sort((a,b)=>a.y-b.y);const placed=[];
  labs.forEach(l=>{const left=l.x>W-270;const ax=left?l.x-2*l.rad-8:l.x;const an=left?'end':'start';
    let ly=l.y;const span=[left?ax-210:ax,left?ax:ax+210];
    for(const q of placed){if(q.s[0]<span[1]&&span[0]<q.s[1]&&Math.abs(ly-q.y)<25)ly=q.y+25;}
    placed.push({y:ly,s:span});
    if(Math.abs(ly-l.y)>6)el('line',{x1:left?l.x-2*l.rad-4:l.x-4,y1:l.y,x2:ax,y2:ly-6,stroke:'var(--muted)','stroke-width':.8});
    const go=()=>{pick(l.key,true);setTimeout(()=>{const n=document.querySelector('.place.on');n&&n.scrollIntoView({block:'nearest',behavior:'smooth'})},80)},tp='Open the land records these years and names come from';lnk(txt(ax,ly-2,l.name,'placelabel',an),go,tp);lnk(txt(ax,ly+10,l.sub,'yrlabel',an),go,tp);});

  /* Morris places (lettered markers) */
  if(layer!=='deeds')R.forEach(r=>{
    if(r.mrg)return;let[x,y]=P(r.lat,r.lon);const mo=MKOFF[r.k];if(mo){x+=mo[0];y+=mo[1]}if(x<0||x>W||y<0||y>H)return;
    const key='m:'+r.k,show=mShow(r);
    /* 10 Dec 2026 (Michelle): a place with no records at all is drawn at full strength in its own grey style, with a readable label;
       only a place hidden by the Filters is faded. The pop-up and legend say it has no records. */
    const empty=mEmpty(r),fade=show?'':(empty?' empty':' dim');
    const hgc=(show&&!empty)?hgOf(key):null,hgx=hgc?hgExt():0;
    const g=el('g',{class:'mk pin b-'+r.b+fade+(sel===key?' pinsel':''),tabindex:0,role:'button','aria-label':r.k+': '+(r.tn||r.t)+' ('+rBas(r).toLowerCase()+')'+(empty?', no records listed here':''),'data-mk':key});
    el('circle',{cx:x,cy:y,r:sel===key?14:10.5,fill:COL[r.b],stroke:sel===key?'var(--ink)':'var(--paper)','stroke-width':sel===key?3:2},g);
    /* approximate places carry a dashed inner ring (the marker colour itself no longer shows precision) */
    if(r.b==='tag')el('circle',{class:'pring',cx:x,cy:y,r:(sel===key?14:10.5)-3.2},g);
    /* Known Haplogroups: a solid outer ring round the marker, clear of it, never changing the marker itself */
    if(hgc){const hr=(sel===key?14:10.5)+1+HG_GAP+hgW()/2;el('circle',{class:'pring hgr',cx:x,cy:y,r:hr,style:'--hg:'+hgc.v+';stroke-width:'+hgW().toFixed(2)},g)}
    if(earlyLyr&&show&&mItems(r).filter(inYr).some(i=>{const y=yrsOf(i)[0];return y&&y<=EARLY_MAX}))g.insertBefore(el('circle',{class:'early',cx:x,cy:y,r:(sel===key?14:10.5)+4.5}),g.firstChild);
    const t=el('text',{x,y:y+4,'text-anchor':'middle',class:'k'},g);t.textContent=r.k;el('circle',{class:'hit',cx:x,cy:y,r:Math.max(17,(sel===key?14:10.5)+hgx+3)},g);
    const goR=()=>{pick(key,true);setTimeout(()=>{const n=document.querySelector('.place.on');n&&n.scrollIntoView({block:'nearest',behavior:'smooth'})},80)};const pop=()=>{tipHide();if(empty){popShow('Place '+r.k+': '+(r.tn||r.t),`<p>${rBas(r)}. No records are listed at this place at present. The marker and label show where the place is; they do not mean records are attached.</p><p style="margin-top:8px">Source: ${r.src}</p>`,popHide,'',[]);return}const its=mItems(r).filter(inYr),ids=its.map(i=>mId(r,i)).filter(Boolean);if(r.k==='E'){sel=key;draw();renderList();popShow('Place E: '+(r.tn||r.t),isaacHtml(r)+`<h4 class="pph">Other entries at this marker</h4><ul>${its.map(i=>`<li>${i}</li>`).join('')}</ul><p style="margin-top:8px">Source: ${r.src}</p><p><button type="button" class="ppx" id="pphide">Hide the property dots</button></p>`,popHide,'',ids.concat(isaacRids().filter(x=>!ids.includes(x))));const hb=document.getElementById('pphide');if(hb)hb.onclick=()=>{sel=null;draw();renderList();popHide()};return}if(r.k==='X'){popShow('Place X: '+(r.tn||r.t),xPopHtml(r,its),popHide,'',ids);return}popShow('Place '+r.k+': '+(r.tn||r.t),`<p>${rBas(r)}. ${its.length} ${its.length===1?'record':'records'} in the years and record types chosen in Filters.</p><ul>${its.map(i=>`<li>${i}</li>`).join('')}</ul>${r.k==='F'&&swineOn()?swineResHtml():''}<p style="margin-top:8px">Source: ${r.src}</p>`,popHide,'',ids);if(r.k==='F'&&swineOn())swineResHook()};
    g.addEventListener('click',pop);tipHook(g,()=>tipR(r));
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pop()}});
    const lb=LBL[r.k];if(showLbl&&lb){const flip=x>W-190&&(lb[3]||'start')==='start';const tl=txt(x+(flip?-14-hgx:lb[1]+(lb[1]<0?-hgx:hgx)),y+lb[2],lb[0],'placelabel pinlab'+fade+(/^[STUV]$/.test(r.k)?' svlab':'')+(sel===key?' pinsel':''),flip?'end':(lb[3]||'start'));lblTwo(tl,lb[0]);tl.dataset.mk=r.k;tl.dataset.px=x;tl.dataset.py=y;tl.dataset.an0=tl.getAttribute('text-anchor')||'start';tl.dataset.x0=tl.getAttribute('x');tl.dataset.y0=tl.getAttribute('y');tl.dataset.xs=x+Math.abs(lb[1])+hgx;pinSide(tl)}
  });
  isaacDots(W,H);
}
/* 20 Dec 2026 (Michelle, 06:14 UTC): marker X popup text, display only. The stored map entry and its record are untouched. */
function xPopHtml(r,its){
  const B=n=>`<b class="pn">${n}</b>`,A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const U1='https://www.familysearch.org/ark:/61903/3:1:3Q9M-C376-T9M5-N?i=441&amp;cat=479019';
  return `<p>Township only: Saddle River Twp., Bergen Co. Deed of 17 September 1806, ${B('Elias and Elizabeth Kent')} (both of Caldwell, Essex Co.) to ${B('David Kent')}, $40, 1.8 acres, acknowledged 27 December 1806; bounded by ${B('John Riker')}'s and ${B('Isaac Riker')}'s land, which are not located on the map. The grantee is described as of Caldwell. His identity and whether he is the same man as any other ${B('David Kent')} on the map remain unresolved. No haplogroup is assigned. Drawn offset from its stored point; not a more exact location. ${its.length} ${its.length===1?'record':'records'} in the years and record types chosen in Filters.</p><ul>${its.map(i=>`<li>${i}</li>`).join('')}</ul>`+
  `<p style="margin-top:8px">Source: ${A(U1,'Bergen Co. Deeds E 169 (transcribed volume), FamilySearch film 008577127, images 441\u2013442 of 696')}</p>`+
  `<h4 class="pph">Related Research</h4>`+
  `<p>[3] ${B('David Kent')}, husband of ${B('Mary Freeman')}, has been identified as Revolutionary War pensioner W.13521 (d. 12 January 1833). Supporting evidence includes ${B('John Freeman')}'s will, Essex County Wills Book C, pp. 465\u2013467 (DGS 913282, images 246\u2013247), naming \u201C${B('David Kint')} my son in law, my said Daughter ${B('Mary')}'s husband,\u201D and the pension declaration dated 23 June 1830, W.13521, p. 23 (\u201C${B('David')} his X mark ${B('Kent')}\u201D). No record directly equates the two identities. His identification as the grantee in the 1806 deed remains unresolved.</p>`+
  `<p>${A('https://www.familysearch.org/ark:/61903/3:1:3QSQ-G93Q-S1MJ',"John Freeman's will, image 246")}<br>${A('https://www.familysearch.org/ark:/61903/3:1:3QSQ-G93Q-SBBR',"John Freeman's will, image 247")}</p>`+
  `<p>[4] 17 November 1807, Essex Common Pleas, ${B('David H. &amp; Elias Kent')} (${B('Kint')}), Court Records 1805\u20131808.</p>`+
  `<p>18 November 1809, ${B('John Dwayne')} v. ${B('David H. Kent')} and ${B('Elias Kent')} (debts), Justice of the Peace docket 1809\u20131810, p. 1012, from the compiler's sheet \u201CEarly Court References in Essex and Morris Counties NJ.\u201D Original images not cited.</p>`+
  `<p>[6] Partition of the real estate of ${B('John Sindlebox')}, deceased, Essex County Deeds L2, pp. 563\u2013566; judges' order dated 21 September 1819, commissioners' return dated 28 September 1820, recorded June 1821. Heirs include \u201C${B('Eleanor')}, wife of ${B('Thomas J. Riker')}\u201D and \u201C${B('Jane')}, wife of ${B('Ralph J. Riker')}.\u201D</p>`+
  `<p>${A('https://www.familysearch.org/ark:/61903/3:1:3Q9M-CSGD-P363-6?i=287&amp;cat=215486','FamilySearch: Essex Deeds L2 image')}</p>`}
function firstNames(s){
  const kentSide=s.split('→').map(x=>x.trim()).filter(x=>/K(e|i)nt/.test(x));
  return kentSide.map(x=>{const m=x.match(/([A-Z][a-z]+(?: [A-Z]\.)?(?: & [A-Z][a-z]+)?) K(?:e|i)nt/);if(!m)return'';const p=m[1].split(' & ');return /[A-Z][a-z]+ $/.test(x.slice(0,m.index))&&p[1]?p[1]:p[0]}).filter(Boolean);
}

const list=document.getElementById('list');
function renderList(){
  list.innerHTML='';let any=false;
  const head=t=>{const h=document.createElement('h3');h.className='sec';h.textContent=t;list.appendChild(h)};
  if(layer!=='deeds'){let first=true;
    R.forEach(r=>{if(!mShow(r))return;any=true;if(first){head('Morris County records');first=false}
      const all_=mItems(r),its=all_.filter(inYr),hid=all_.length-its.length,key='m:'+r.k;
      const d=document.createElement('article');d.className='place'+(sel===key?' on':'');d.id='pl-'+key.replace(':','-');d.tabIndex=0;
      d.innerHTML=`<h3><span class="key" style="background:var(--pin)">${r.k}</span>${r.tn||r.t}</h3><div class="basis">${rBas(r)}</div><ul>${its.map(i=>`<li>${i}</li>`).join('')}</ul>${hid?`<div class="hid">${hid} more outside the selected years</div>`:''}<div class="src">Source: ${r.src}</div>`;
      d.addEventListener('click',()=>pick(key,false));d.addEventListener('keydown',e=>{if(e.key==='Enter')pick(key,false)});
      list.appendChild(d)})}
  if(layer!=='morris'){
    const ids=Object.keys(TG).map(id=>[id,rowsG(id)]).filter(([,r])=>r.length).sort((a,b)=>b[1].length-a[1].length);
    if(ids.length)head('Land deeds by township as recorded');
    ids.forEach(([id,r])=>{any=true;const p=TGP[id],key='e:'+id;
      const placeRows=pid=>r.filter(x=>x[0]===pid);
      const places=TG[id].ids.filter(pid=>placeRows(pid).length).map(pid=>{const q=PL[pid],basis={deed:'deed wording',tag:'workbook tag',twp:'township only'}[q[3]];return `${q[0]} <span style="color:var(--muted)">(${basis}${NOW[pid]?'; now '+NOW[pid].replace(/\.$/,''):''})</span>`});
      const d=document.createElement('article');d.className='place'+(sel===key?' on':'');d.id='pl-'+key.replace(':','-');d.tabIndex=0;
      d.innerHTML=`<h3><i class="dot" style="background:var(--accent)"></i>${p[0]}<span class="basis">Township as recorded</span></h3><p class="why">${p[4]}</p><p class="why"><b>Places named in the deeds:</b></p><ul class="why">${places.map(x=>`<li>${x}</li>`).join('')}</ul>
        <table><tbody>${r.sort((a,b)=>a[1]-b[1]).map(x=>`<tr><td class="y">${x[1]}</td><td>${x[3]}<span class="also">${PL[x[0]][0]}</span></td><td class="b">${x[2]}${yLink(x[5])}</td><td class="a">${x[4]||'—'}</td></tr>`).join('')}</tbody></table>`;
      d.addEventListener('click',()=>pick(key,false));d.addEventListener('keydown',e=>{if(e.key==='Enter')pick(key,false)});
      list.appendChild(d);});}
  if(!any)list.innerHTML='<p class="empty">Nothing falls in the selected years and filters.</p>';
}
function pick(key,scroll){sel=scroll?(sel===key?null:key):key;
  draw();renderList();
  if(scroll&&sel){const n=document.getElementById('pl-'+key.replace(':','-'));n&&n.scrollIntoView({block:'nearest',behavior:'smooth'})}
  if(!scroll&&sel)focusKey(key)}
/* a click in the place register centres and zooms the map on that place (switching to the Essex or Morris view if the place is off the current view) */
function focusKey(key){const isE=key[0]==='e',id=key.slice(2),pl=isE?TGP[id]:R.find(r=>r.k===id);if(!pl)return;
  const lat=isE?pl[1]:pl.lat,lon=isE?pl[2]:pl.lon;let[x,y]=P(lat,lon);const{W,H}=VIEWS[view];
  void W;void H;
  Z.focus(x,y);
  document.getElementById('map').scrollIntoView({block:window.innerWidth<=900?'center':'nearest',behavior:'smooth'})}
function all(){draw();renderList();renderRatList();renderCM()}

const seg=(id,fn)=>document.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#'+id+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));fn(b.dataset.v)});

const r0=document.getElementById('y0'),r1=document.getElementById('y1');
{const u=document.getElementById('yund');if(u)u.onchange=e=>{showUnd=e.target.checked;all();if(window.SHELL&&SHELL.refresh)try{SHELL.refresh()}catch(_){}}}
function yrs(){y0=Math.min(+r0.value,+r1.value);y1=Math.max(+r0.value,+r1.value);
  document.getElementById('o0').textContent=y0;document.getElementById('o1').textContent=y1;if(window.yrSync)yrSync();all()}
r0.oninput=r1.oninput=yrs;
document.getElementById('twpl').onchange=e=>{showTwp=e.target.checked;draw()};
{const q=document.getElementById('ctyl');if(q)q.onchange=e=>{showCty=e.target.checked;draw()}}
{const q=document.getElementById('c30l');if(q)q.onchange=e=>{showC30=e.target.checked;draw()}}
document.getElementById('rds').onchange=e=>{showRds=e.target.checked;draw()};
document.getElementById('ter').onchange=e=>{showTer=e.target.checked;draw()};
{const q=document.getElementById('wsl');if(q)q.onchange=e=>{showWS=e.target.checked;draw()}}
{const r=document.getElementById('ram');if(r)r.onchange=e=>{showRam=e.target.checked;draw()}}
/* Property (A-Z) (was Property Names): show or hide the lettered places' name and date labels, then lay the labels out again */
document.getElementById('pnames').onchange=e=>{document.getElementById('map').classList.toggle('pnames',e.target.checked);if(typeof declutterSoon==='function')declutterSoon()};
/* on by default (4 Dec 2026); follows the box's state at load, so a browser that restores the visitor's last choice keeps it */
document.getElementById('map').classList.toggle('pnames',document.getElementById('pnames').checked);
/* Tax Ratables layer, off by default (consolidated corrections, Dec 2026). The Early Kent Records (Through 1831) layer was
   taken off the screen on 18 Dec 2026 (no checkbox; earlyLyr stays false); its records and places are unchanged. */
{const t=document.getElementById('taxl'),e=document.getElementById('earlyl');
 if(t){taxLyr=t.checked;t.onchange=()=>{taxLyr=t.checked;draw()}}
 if(e){earlyLyr=e.checked;e.onchange=()=>{earlyLyr=e.checked;draw()}}}
document.getElementById('jl').onchange=e=>{showJL=e.target.checked;draw()};
document.getElementById('wjs').onchange=e=>{showWJ=e.target.checked;draw()};
document.getElementById('unplaced').innerHTML=UNPLACED.map(u=>`<li>${u}</li>`).join('');


/* zoom and pan, the way an embedded web map works: a plain scroll moves the page; Ctrl or ⌘ + scroll,
   or a pinch (trackpad, Safari trackpad, touch), zooms toward the pointer; the buttons and keys zoom toward
   the centre of the view; drag to move; double-click to zoom in.
   Every zoom is worked out in one place (fit): the width is limited first and the position is then
   calculated for that width, so a zoom that meets the minimum or maximum never slides the map. */
const Z=(()=>{
  let base=null,vb=null,drag=null,moved=false,pinch=null;const pts=new Map();
  const lvl=document.getElementById('zlvl');
  const rd=()=>{const v=svg.viewBox.baseVal;return[v.x,v.y,v.width,v.height]};
  let animId=null,aFrom=null,aTo=null,aStart=0,aDur=220;
  function stopAnim(){if(animId){cancelAnimationFrame(animId);animId=null}}
  /* ZMAX: the closest zoom, as a multiple of the starting view. EDGE: how far past its edge the map may be
     moved, as a share of the view (a little, so an edge place can still be brought toward the middle). */
  const ZMAX=15,EDGE=.12;
  /* The whole map: both research regions and the land between them. The map opens on Northern New Jersey & New York
     (base, 100%) and can be zoomed out past it, and moved anywhere inside this box. */
  const WORLD=()=>{const a=P(WORLDLL.lat[1],WORLDLL.lon[0]),b=P(WORLDLL.lat[0],WORLDLL.lon[1]);return[a[0],a[1],b[0]-a[0],b[1]-a[1]]};
  const maxW=()=>{const[,,ww,wh]=WORLD();return Math.max(base[2],ww,wh*base[2]/base[3])};
  /* Detail levels. Tier 1 is the county overview; tier 2 (the detailed historical map with its lettered markers)
     begins exactly when the overview gives way, so the markers arrive with the detailed map; tier 3 adds each
     place's name and dates, one press of + further in; tier 4 lets record labels search further for room.
     k is the zoom measured against the historical map's own frame; H is a margin so a slow pinch sitting on a
     boundary cannot flicker between levels. */
  const T3=1.15,T4=2,H=.06,TOV=.8;let tier=1,ov=true;
  /* Zoom review (preview 9.58, 18 Dec 2026): each detail level also needs the map to be drawn large enough on the screen to
     read. PPU = screen pixels per map unit. On a desktop or tablet the levels above always arrive first, so nothing changes
     there; on a phone (a much smaller map showing the same area) the detailed map, the place names and the wider label
     search now wait until markers are about 19 px or more across, instead of arriving at 125% with markers 11 px across. */
  const P2=.9,P3=.95,P4=1.6;let ppuNow=1;
  const ppuOf=v=>{const w=svg.clientWidth||1000,h=svg.clientHeight||773;return Math.min(w/v[2],h/v[3])};
  const ke=v=>{const a=P(FRAME0.lat[0],FRAME0.lon[0]),b=P(FRAME0.lat[0],FRAME0.lon[1]);return (b[0]-a[0])/v[2]};
  function tierFor(k){if(ov)return 1;const cur=Math.max(2,tier);
    const l3=cur>=3?T3-H:T3+H,l4=cur>=4?T4-H:T4+H,s3=cur>=3?P3-.04:P3+.04,s4=cur>=4?P4-.06:P4+.06;
    return (k<l3||ppuNow<s3)?2:((k<l4||ppuNow<s4)?3:4)}
  /* Markers and labels keep one size on screen once the map is magnified past MARK_PX (screen pixels per map
     unit): the map grows beneath them, so neighbouring places separate as you zoom in. Only the drawn size is
     changed (a CSS scale about each marker's own centre); no position is altered. */
  const MARK_PX=1.33;let zsLast=1,settleT=0,ovLast=1,hitT=0;
  /* the map's size can settle after the first drawing (a phone's layout): draw the view again at the new size */
  try{new ResizeObserver(()=>{if(base&&svg.clientWidth)render(vb||base)}).observe(svg)}catch(e){}
  function zsFor(v){const w=svg.clientWidth||1000,h=svg.clientHeight||773;const ppu=Math.min(w/v[2],h/v[3]);return Math.min(1,MARK_PX/ppu)}
  function render(v){svg.setAttribute('viewBox',v.map(n=>+n.toFixed(3)).join(' '));
    const k=ke(v);ppuNow=ppuOf(v);ov=ov?(k<TOV+.03||ppuNow<P2+.03):(k<TOV-.03||ppuNow<P2-.03);svg.classList.toggle('zov',ov);
    const zs=zsFor(v);window.ZS=zs;svg.style.setProperty('--zs',zs.toFixed(4));
    lvl.textContent=Math.round(base[2]/v[2]*100)+'%';document.getElementById('zout').disabled=v[2]>=maxW()-.5;
    {const cw=svg.clientWidth,ch=svg.clientHeight;if(cw&&ch){const u=1/Math.min(cw/v[2],ch/v[3]);svg.style.setProperty('--ok',u.toFixed(4));
      /* Preview 9.16 (Michelle, 8 Dec 2026): river labels and overview county names keep one size on screen at every zoom.
         --upx turns screen pixels into map units; --rvz does the same for labels that already scale by --zs */
      svg.style.setProperty('--upx',u.toFixed(5));svg.style.setProperty('--rvz',(u/zs).toFixed(5))}}svg.classList.toggle('zout',v[2]>base[2]*1.12);
    /* 19 Dec 2026: the names of the four close-set Caldwell markers (S-V) show once the map is magnified enough to keep them apart (zoom % times map width in px: 270000 = 270% on a 1000 px map); the markers, hover boxes and pop-ups work at every zoom */
    svg.classList.toggle('zsv',base[2]/v[2]*100*(svg.clientWidth||1000)<270000);
    /* township lines and names appear from about 250% (Michelle, 2 Dec 2026); county lines show at every zoom */
    {const tw=base[2]/v[2]>=2.45&&!ov;if(tw!==svg.classList.contains('ztw')){svg.classList.toggle('ztw',tw);if(typeof declutterSoon==='function')declutterSoon();clearTimeout(c30T);c30T=setTimeout(()=>{if(typeof window.C30N==='function')window.C30N()},700)}}
    if(window.BASEMAP)BASEMAP.sync(v);if(typeof window.onMapView==='function')window.onMapView(v,base);/* map layers that follow the view can never stop a zoom (preview 9.65) */try{if(typeof window.oftResView==='function')window.oftResView(v,base)}catch(e){}document.getElementById('zin').disabled=!!vb&&vb[2]<=base[2]/ZMAX+.01;svg.classList.toggle('zoomed',!!vb);
    const was=tier;tier=tierFor(k);svg.classList.toggle('zlo',tier===1);svg.classList.toggle('zmid',tier<3);svg.classList.toggle('zfar',tier>=4);
    /* a new tier means a different set of labels is on the map, so lay them out again */
    if(was!==tier&&typeof declutterSoon==='function'){zsLast=zs;declutterSoon()}
    if(typeof oftCcmFollow==='function')oftCcmFollow();
    clearTimeout(settleT);settleT=setTimeout(settle,160);clearTimeout(hitT);hitT=setTimeout(hitFit,200)}
  /* once the map stops moving: lay the labels out again if markers have changed size enough to open or close
     room between them, and leave a close-up frame (Essex or Morris) for the whole map once the view reaches past it */
  var c30T=0,c30R=0;
  function settle(){if(animId||drag||pinch)return;
    if(view!=='all'&&base){const v=vb||base,{W,H:HH}=VIEWS[view],m=.04*v[2];
      if(v[0]<-m||v[1]<-m||v[0]+v[2]>W+m||v[1]+v[3]>HH+m){view='all';draw();if(typeof renderList==='function')renderList();return}}
    /* 10 Dec 2026: labels are laid out again once the zoom stops if the last layout was made at another scale (a layout
       made part-way through a zoom animation used to stay until a switch redrew the map) */
    const zs=window.ZS||1;if((Math.abs(Math.log(zs/zsLast))>.1||Math.abs(Math.log(zs/(window.__lzs||1)))>.01||(typeof pinNeedsSide==='function'&&pinNeedsSide()))&&typeof declutterSoon==='function'){zsLast=zs;declutterSoon()}
    /* zoomed out past the opening view: the overview's names are laid out again for the new scale */
    const ow=Math.max(base[2],(vb||base)[2]);if(Math.abs(Math.log(ow/ovLast))>.05&&typeof OVW!=='undefined'&&OVW){ovLast=ow;OVW.render()}
    /* 1830 county names: laid out again for the labels now on the map (after the labels' own layout).
       9.20 (Michelle, 9 Dec 2026): two frames after the labels' layout instead of 0.7 s later, so names and count markers settle as the zoom ends */
    clearTimeout(c30T);cancelAnimationFrame(c30R);c30R=requestAnimationFrame(()=>{c30R=requestAnimationFrame(()=>{c30R=0;if(typeof window.C30N==='function')window.C30N()})})}
  function show(){stopAnim();render(vb||base)}
  function tick(ts){if(!aStart)aStart=ts;const t=Math.min(1,(ts-aStart)/aDur),e=1-Math.pow(1-t,3);
    render([0,1,2,3].map(i=>aFrom[i]+(aTo[i]-aFrom[i])*e));
    if(t<1)animId=requestAnimationFrame(tick);else{animId=null;render(aTo);/* 9.20: a finished zoom settles at once */clearTimeout(settleT);settle();}}
  function animateTo(target,dur){stopAnim();aFrom=rd();aTo=target;aStart=0;aDur=dur||220;animId=requestAnimationFrame(tick)}
  const clampW=w=>Math.max(base[2]/ZMAX,Math.min(maxW(),w));
  /* the one place a view is limited: width first, then position for that width, inside the whole map; null = the start view */
  function fit(x,y,w){const[bx,by,bw,bh]=base;w=clampW(w);const h=w*bh/bw,[wx,wy,ww,wh]=WORLD(),mx=w*EDGE,my=h*EDGE;
    x=w>=ww?wx+(ww-w)/2:Math.max(wx-mx,Math.min(wx+ww-w+mx,x));y=h>=wh?wy+(wh-h)/2:Math.max(wy-my,Math.min(wy+wh-h+my,y));
    if(Math.abs(w-bw)<.5&&Math.abs(x-bx)<.5&&Math.abs(y-by)<.5)return null;return[x,y,w,h]}
  let autoAt=0;
  function set(n,anim,dur){vb=fit(n[0],n[1],n[2]);if(anim===false){stopAnim();render(vb||base)}else animateTo(vb||base,dur)}
  function nudge(fx,fy){const[x,y,w,h]=vb||base;set([x+fx*w,y+fy*h,w],false)}
  /* zoom by f keeping map point (cx,cy) where it is; the scale is limited before the position is worked out */
  function at(f,cx,cy,anim,dur){const[x,y,w]=vb||base,w2=clampW(w/f),r=w2/w;set([cx-(cx-x)*r,cy-(cy-y)*r,w2],anim,dur)}
  /* zoom by f keeping what is under the screen point (clientX, clientY) under it, measured on the map as it is
     shown at this moment (which may be part-way through an animation) */
  function atScreen(f,clientX,clientY,anim,dur){const r=svg.getBoundingClientRect(),d=rd(),fx=(clientX-r.left)/r.width,fy=(clientY-r.top)/r.height;
    const ax=d[0]+fx*d[2],ay=d[1]+fy*d[3],w2=clampW((vb||base)[2]/f),h2=w2*base[3]/base[2];set([ax-fx*w2,ay-fy*h2,w2],anim,dur)}
  function pt(e){const r=svg.getBoundingClientRect(),[x,y,w,h]=vb||base;return[x+(e.clientX-r.left)/r.width*w,y+(e.clientY-r.top)/r.height*h]}
  const mid=()=>{const[x,y,w,h]=vb||base;return[x+w/2,y+h/2]};
  /* After the map is redrawn. Same frame: keep the view. A different frame (a close-up of Essex or Morris, the
     whole map, or the map widened for New York): keep showing the same place at the same scale, translated into
     the new frame, so nothing jumps; o holds two reference points in the old frame. */
  function sync(o){const n=rd();
    if(base&&Math.abs(n[2]-base[2])<.5&&Math.abs(n[3]-base[3])<.5&&Math.abs(n[0]-base[0])<.5&&Math.abs(n[1]-base[1])<.5){show();return}
    const old=vb;base=n;vb=null;
    if(old&&o){const a=P(40.6,-74.6),b=P(41.2,-73.9),sx=(b[0]-a[0])/(o[1][0]-o[0][0]),sy=(b[1]-a[1])/(o[1][1]-o[0][1]);
      if(isFinite(sx)&&isFinite(sy)&&sx>0&&sy>0)vb=fit(a[0]+(old[0]-o[0][0])*sx,a[1]+(old[1]-o[0][1])*sy,old[2]*sx)}
    show()}
  let zt=0;const zm=document.getElementById('zmsg'),mac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
  function hint(t){if(!zm)return;zm.textContent=t;zm.classList.add('on');clearTimeout(zt);zt=setTimeout(()=>zm.classList.remove('on'),1500)}
  const WHEEL_HINT=mac?'Hold ⌘ and scroll, or pinch, to zoom the map':'Hold Ctrl and scroll to zoom the map';
  svg.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)){hint(WHEEL_HINT);return}
    e.preventDefault();const k=e.deltaMode?0.05:(e.ctrlKey&&Math.abs(e.deltaY)<40?0.01:0.0018);atScreen(Math.exp(-e.deltaY*k),e.clientX,e.clientY,true,160)},{passive:false});
  /* A Mac trackpad pinch arrives as Ctrl + scroll in Chrome, Firefox and Edge, and reaches the map in Safari too
     (checked on Michelle's Mac, 1 Dec 2026), so no separate Safari gesture handling is added. */
  /* Phones and tablets: at the starting view one finger scrolls the page (so a thumb that lands on the map while
     scrolling is never caught) and two fingers pinch the map; once zoomed in, one finger moves the map. The CSS
     touch-action rules on #map and #map.zoomed do the first part; this stops the page scrolling under a pinch. */
  svg.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
  /* Drop any pointer the browser no longer reports as down. Without this a press that is
     released off the map (or outside the window) leaves its id in `pts` for good, the next
     press looks like a second finger, and from then on every drag pinch-zooms instead of
     panning until the page is reloaded. */
  const prune=e=>{
    /* a mouse or pen has only one pointer down at a time, so any earlier one of that kind
       is finished whatever we were told; a stale touch is cleared by the window listeners */
    if(e.pointerType!=='touch')pts.forEach((q,id)=>{if(q.pointerType===e.pointerType&&id!==e.pointerId)pts.delete(id)})};
  svg.addEventListener('pointerdown',e=>{
    prune(e);pts.set(e.pointerId,e);
    /* NB: the pointer is deliberately NOT captured here. Capturing on pointerdown retargets
       the later pointer events AND the click that follows to this <svg>, so a marker's own
       click listener never runs and its records pop-up never opens. Capture is taken only
       once a drag has actually started (below); a press released off the map is cleaned up
       by the prune above and by the window listeners further down. */
    if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};drag=null;return}
    drag={x:e.clientX,y:e.clientY,vb:(vb||base).slice(),id:e.pointerId,th:e.pointerType==='touch'?10:5};moved=false});
  svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);
    if(pinch&&pts.size===2){const[a,b]=[...pts.values()];const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      const m=pt({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2});if(pinch.d>0)at(d/pinch.d,m[0],m[1],false);pinch.d=d;moved=true;return}
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<drag.th)return;
    if(!moved){moved=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}svg.classList.add('grabbing');
      /* a drag begun during a zoom animation holds the map where it is now, rather than jumping to where the animation was going */
      if(animId){const d=rd();stopAnim();vb=fit(d[0],d[1],d[2]);render(vb||base);drag.vb=(vb||base).slice();drag.x=e.clientX;drag.y=e.clientY;return}}
    const r=svg.getBoundingClientRect(),[x,y,w]=drag.vb;const h=drag.vb[3];set([x-dx/r.width*w,y-dy/r.height*h,w],false)});
  const end=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(drag&&drag.id===e.pointerId){drag=null;svg.classList.remove('grabbing')}
    /* the browser took a one-finger swipe at the starting view as a page scroll: say how to move the map */
    if(e.type==='pointercancel'&&e.pointerType==='touch'&&!vb&&!pts.size)hint('Use two fingers to zoom the map');
    clearTimeout(settleT);settleT=setTimeout(settle,160)};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  /* backstop: a release that happens off the map, or outside the window entirely, still
     clears the pointer, so the map can never be left believing a finger is still down */
  addEventListener('pointerup',end,true);addEventListener('pointercancel',end,true);
  addEventListener('blur',()=>{pts.clear();pinch=null;if(drag){drag=null;svg.classList.remove('grabbing')}});
  svg.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  /* double-click zooms in at the pointer; not on a marker (that opens it) or on an overview county (one click already zooms there) */
  svg.addEventListener('dblclick',e=>{if(performance.now()-autoAt<800||e.target.closest&&(e.target.closest('g.mk')||e.target.closest('.ovw [data-c]')))return;e.preventDefault();atScreen(2,e.clientX,e.clientY,true,240)});
  /* + and − (buttons and keys) step through one fixed set of zoom levels, the same in both regions, so every
     region shows the same percentages and 250% (township lines and names) can be chosen (Michelle, 2 Dec 2026) */
  const ZLADDER=[25,33,50,67,100,150,200,225,250,300,400,500,600,800,1000,1200,1500];
  function zstep(up){const cur=base[2]/(vb||base)[2]*100;
    const nx=up?ZLADDER.find(z=>z>cur*1.1):[...ZLADDER].reverse().find(z=>z<cur/1.1);
    if(nx)at(nx/cur,...mid(),true,240)}
  document.getElementById('zin').onclick=()=>zstep(true);
  document.getElementById('zout').onclick=()=>zstep(false);
  document.getElementById('zreset').onclick=()=>{if(window.regionReset&&window.regionReset(280))return;vb=null;animateTo(base,280)};
  document.getElementById('pl').onclick=()=>nudge(-.25,0);document.getElementById('pr').onclick=()=>nudge(.25,0);
  document.getElementById('pu').onclick=()=>nudge(0,-.25);document.getElementById('pd').onclick=()=>nudge(0,.25);
  svg.tabIndex=0;svg.addEventListener('keydown',e=>{const m={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(m){e.preventDefault();nudge(...m)}else if(e.key==='+'||e.key==='='){zstep(true)}else if(e.key==='-'){zstep(false)}});
  const wb=document.getElementById('zwide');
  /* the map is full width unless a township or county is picked (then its records open beside the map, as before); the button overrides */
  let wideUser=null,lastTf=null;
  window.sideSync=()=>{const g=document.querySelector('.grid'),cur=typeof tfCur!=='undefined'?tfCur:'';if(cur!==lastTf){wideUser=null;lastTf=cur}
    const wide=wideUser!==null?wideUser:!cur;g.classList.toggle('wide',wide);g.classList.toggle('noside',!cur);
    wb.setAttribute('aria-pressed',wide);wb.textContent=wide?'Side by side':'Full width';wb.hidden=!cur};
  wb.onclick=()=>{wideUser=!document.querySelector('.grid').classList.contains('wide');sideSync()};
  function detailPct(){if(!base)return 0;return Math.ceil(Math.max((TOV+.04)/ke(base),(P2+.06)/ppuOf(base))*100)}
  function focus(x,y){autoAt=performance.now();const[bx,by,bw,bh]=base;const w=Math.min((vb||base)[2],bw/2.2,bw*100/detailPct());set([x-w/2,y-w*bh/bw/2,w],true,280)}
  function zoomTo(x,y,f,minPct){autoAt=performance.now();const[bx,by,bw,bh]=base;let w=Math.min(bw,VIEWS[view].W*f);if(minPct)w=Math.min(w,bw*100/minPct);set([x-w/2,y-w*bh/bw/2,w],true,280)}
  /* zoom to a place at a given zoom % (of the starting view), the same in every frame */
  function zoomToPct(x,y,pct){autoAt=performance.now();const[bx,by,bw,bh]=base;const w=bw*100/pct;set([x-w/2,y-w*bh/bw/2,w],true,280)}
  /* show a lat/lon box (a region shortcut), as large as fits the map's shape */
  function goBox(lat,lon,dur){const a=P(lat[1],lon[0]),b=P(lat[0],lon[1]),[,,bw,bh]=base;let w=b[0]-a[0],h=b[1]-a[1];
    if(w/h<bw/bh)w=h*bw/bh;const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;autoAt=performance.now();set([cx-w/2,cy-w*bh/bw/2,w],dur!==0,dur||520)}
  /* a lat/lon centre at a given zoom % (the Virginia (Hampshire) starting view: 100%) */
  function goPct(lat,lon,pct,dur){const[x,y]=P(lat,lon),[,,bw,bh]=base,w=bw*100/pct;autoAt=performance.now();set([x-w/2,y-w*bh/bw/2,w],dur!==0,dur||520)}
  return{sync,focus,zoomTo,zoomToPct,goBox,goPct,detailPct,view:()=>vb||base,home:()=>base,reset:()=>{vb=null;animateTo(base,280)}};
})();

/* ---- Label declutter -------------------------------------------------------
   Runs after every draw and whenever the zoom tier changes (the tier decides which
   labels are on the map at all). Everything is measured in viewBox units, which scale
   with the map, so a layout that reads clearly at one zoom reads the same at every
   zoom, and panning cannot change it. Markers are never moved, never hidden and never
   measured except as obstacles: only text moves, only when it actually clashes, and a
   label that still has nowhere to sit is hidden rather than left overlapping.
   Priority: 1 township names (fixed, always kept) · 2 record name/date labels ·
   3 context town names · 4 river and terrain labels (first to go). ----------- */
const L_PAD=1.6;
/* nudges tried in order, in viewBox units; the first clear one wins, so a label that
   does not clash keeps exactly the position it was drawn at */
const L_CAND=[[0,0],[0,-11],[0,11],[0,-21],[0,21],[-16,0],[16,0],[0,-31],[0,31],[-16,-12],[16,-12],[-16,12],[16,12]];
/* township names only ever shift vertically, so they stay beside their own count circle */
const L_TWP=[[0,0],[0,-10],[0,10],[0,-19],[0,19],[0,-28],[0,28],
  [15,0],[-15,0],[15,-19],[-15,-19],[15,19],[-15,19],[0,-38],[0,38],[26,-28],[-26,-28],[26,28],[-26,28]];
/* past this much displacement a township name gets a thin leader line back to its circle */
const L_LEAD=15;
/* extra room searched for record name/date labels, which are never hidden */
const L_WIDE=[[0,-42],[0,42],[-30,0],[30,0],[-30,-22],[30,-22],[-30,22],[30,22],[0,-53],[0,53],[-44,0],[44,0]];
/* the record labels' full search, ordered nearest-first so a label always takes the closest
   clear spot to its own marker and only drifts as far as it actually has to */
const L_REC=L_CAND.concat(L_WIDE).sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));
/* Markers and labels are drawn at one size on screen (zsSetup, Z.render): each is scaled by ZS about its own pivot,
   so the boxes below are measured as shown, and the gap and the nudges shrink with them. */
const lHit=(a,b)=>{const p=L_PAD*(window.ZS||1);return a.x<b.x+b.w+p&&b.x<a.x+a.w+p&&a.y<b.y+b.h+p&&b.y<a.y+a.h+p};
function lBox(e,dx,dy){try{const b=e.getBBox();if(!b||!b.width)return null;const z=e.closest&&e.closest('.zs'),s=window.ZS||1;
  if(!z||s===1)return{x:b.x+dx,y:b.y+dy,w:b.width,h:b.height};
  const px=+z.dataset.px,py=+z.dataset.py;return{x:px+(b.x+dx-px)*s,y:py+(b.y+dy-py)*s,w:b.width*s,h:b.height*s}}catch(_){return null}}
/* Give every marker, town dot and label a pivot (a marker's centre; a record or township name pivots on its own
   marker, so it stays beside it; any other label on its own anchor) and the class that scales it by --zs. */
function zsSetup(){const svg=document.getElementById('map');if(!svg)return;
  const mark=(e,x,y)=>{if(!isFinite(x)||!isFinite(y))return;e.classList.add('zs');e.dataset.px=x;e.dataset.py=y;e.style.transformOrigin=x+'px '+y+'px'};
  svg.querySelectorAll('g.mk').forEach(g=>{if(g.closest('.ovw'))return;const c=g.querySelector('circle,rect');if(!c)return;
    if(c.tagName==='rect')mark(g,+c.getAttribute('x')+c.getAttribute('width')/2,+c.getAttribute('y')+c.getAttribute('height')/2);else mark(g,+c.getAttribute('cx'),+c.getAttribute('cy'))});
  svg.querySelectorAll('circle.tdot').forEach(c=>mark(c,+c.getAttribute('cx'),+c.getAttribute('cy')));
  svg.querySelectorAll('text').forEach(t=>{if(t.closest('g.mk')||t.closest('.ovw')||t.closest('g.xpl')||t.closest('g.respt')||t.hasAttribute('transform'))return;
    if(t.dataset.px!==undefined)mark(t,+t.dataset.px,+t.dataset.py);else if(t.dataset.tx!==undefined)mark(t,+t.dataset.tx,+t.dataset.ty);
    else mark(t,+(t.dataset.lx!==undefined?t.dataset.lx:t.getAttribute('x')),+(t.dataset.ly!==undefined?t.dataset.ly:t.getAttribute('y')))});setTimeout(hitFit,60)}
/* zoom % used when a township is chosen in Go to Location, whichever frame it opens in */
const TWP_ZOOM=650;
function lVis(e){try{return e.checkVisibility?e.checkVisibility():e.getClientRects().length>0}catch(_){return e.getClientRects().length>0}}
/* 1 township names (never hidden) · 2 geographic place names · 3 record name/date labels
   · 4 river and terrain names. Place names outrank record labels: a town is how a reader
   orients themselves, and a record label that loses here comes back on zooming in. */
/* Ranks (decision 5 = A, 2 Dec 2026): 0 county names (always shown, never on a marker) · then the ranks above ·
   5 notes and dates (shown only where they fit). Markers always win: no label is left covering a marker. */
function lRank(e){const c=e.classList;
  if(c.contains('pinlab'))return 3;
  if(c.contains('cntylabel'))return 0;
  if(c.contains('placelabel')||c.contains('twplabel'))return 1;
  if(c.contains('ctx'))return 2;
  if(c.contains('maplabel')||c.contains('yrlabel'))return 5;
  return 4}
/* A thin line from a moved township name back to the edge of its own count circle, so the
   two still read as one thing. Drawn only when the name had to move; never for markers. */
function lead(e,b){
  const svg=document.getElementById('map');if(!svg||e.dataset.tx===undefined)return;
  const cx=+e.dataset.tx,cy=+e.dataset.ty;
  /* aim at the nearest point on the label box, and start just outside the circle */
  const lx=Math.max(b.x,Math.min(cx,b.x+b.w)),ly=Math.max(b.y,Math.min(cy,b.y+b.h));
  const zs=window.ZS||1,d=Math.hypot(lx-cx,ly-cy);if(d<14*zs)return;
  const r=13.5*zs,sx=cx+(lx-cx)/d*r,sy=cy+(ly-cy)/d*r;
  let g=svg.querySelector('g.leads');
  if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','leads');svg.appendChild(g)}
  const ln=document.createElementNS('http://www.w3.org/2000/svg','line');
  ln.setAttribute('x1',sx.toFixed(1));ln.setAttribute('y1',sy.toFixed(1));
  ln.setAttribute('x2',lx.toFixed(1));ln.setAttribute('y2',ly.toFixed(1));
  g.appendChild(ln)}
/* A township circle that sits almost on a lettered marker is shifted on screen, away from
   the marker, just far enough for both to be read. Display only: no coordinate changes. */
function tmNudge(){const zs=window.ZS||1,NEED=26;
  const pins=[...document.querySelectorAll('#map g.mk.pin')].map(g=>{const c=g.querySelector('circle');return c?[+c.getAttribute('cx'),+c.getAttribute('cy')]:null}).filter(Boolean);
  document.querySelectorAll('#map g.mk.tm').forEach(g=>{const c=g.querySelector('circle.c');if(!c)return;const x=+c.getAttribute('cx'),y=+c.getAttribute('cy');
    let b=null,bd=1e9;pins.forEach(q=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=q}});
    const sep=bd/zs;if(!b||sep>=NEED){g.style.translate='';return}
    let ux=x-b[0],uy=y-b[1],n=Math.hypot(ux,uy);if(n<1e-6){ux=-1;uy=-1;n=Math.SQRT2}
    const k=(NEED-sep)*zs;g.style.translate=(ux/n*k).toFixed(2)+'px '+(uy/n*k).toFixed(2)+'px'})}
function declutter(){window.__lzs=window.ZS||1;try{tmNudge()}catch(e){}
  const svg=document.getElementById('map');if(!svg)return;mapWords(svg);
  const lg=svg.querySelector('g.leads');if(lg)lg.remove();
  /* zoomed out to the county map, only the layers shown there take part (the detailed map is faded out) */
  const zv=svg.classList.contains('zov');
  const all=[...svg.querySelectorAll('text.placelabel,text.pinlab,text.ctx,text.rivlabel,text.terlabel,text.twplabel,text.ctynow,text.cntylabel,text.maplabel,text.yrlabel')].filter(e=>!zv||e.closest('g.ram,g.r2,g.c1830'));
  /* lettered places' labels: choose their side for the current zoom first */
  all.forEach(e=>{if(e.dataset.an0)pinSide(e)});
  /* put every label back where it was drawn, so repeated passes cannot drift */
  all.forEach(e=>{
    if(e.dataset.lx===undefined){e.dataset.lx=e.getAttribute('x')||'0';e.dataset.ly=e.getAttribute('y')||'0'}
    else{setLX(e,e.dataset.lx);e.setAttribute('y',e.dataset.ly)}
    e.classList.remove('lhide')});
  /* obstacles: the marker shapes themselves and the small town dots. Never altered. */
  const obst=[];
  svg.querySelectorAll('g.mk circle:not(.hit):not(.early),g.mk rect:not(.early),circle.tdot').forEach(s=>{
    if(!lVis(s))return;const b=lBox(s,0,0);if(!b)return;
    /* a count circle shifted off a lettered marker (tmNudge) is measured where it is shown */
    const g=s.closest('g.mk'),t=g&&g.style.translate;if(t){const[a,c]=t.split(' ').map(parseFloat);b.x+=a||0;b.y+=c||0}
    obst.push(b)});
  /* ---- One name per township -------------------------------------------------------
     With the Township Boundaries layer on, a township can be named twice: inside its own
     boundary (twplabel) and again beside its numbered record circle (placelabel). Exactly
     one of the pair is ever shown. Up to the close-up step the name sits beside its circle,
     where the reader is looking; from close-up the interior name is preferred, since there
     is then room to read it within its boundary. A township whose interior label falls off
     the drawn map has no interior label at all, so it keeps the one beside its circle. The
     loop below adds the last condition: if the interior name has nowhere clear to sit, it
     gives up and the name beside the circle comes back instead. -------------------------- */
  const mate=new Map(),pair=new Map();
  /* an interior township name drawn without its key (e.g. Orange, Westfield) is paired by its name with the
     record circle's name, so it too is named once (consolidated corrections, Dec 2026) */
  {const bn=new Map(),has=new Set(all.filter(e=>e.classList.contains('twplabel')&&e.dataset.tf).map(e=>e.dataset.tf));
   const ctr=e=>{const q=e.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2,q.width]};
   all.forEach(e=>{if(e.classList.contains('placelabel')&&e.dataset.tf&&!has.has(e.dataset.tf))bn.set(lName(e),e)});
   all.forEach(e=>{delete e.dataset.tfn;if(!e.classList.contains('twplabel')||e.dataset.tf||!bn.has(lName(e)))return;
     const o=bn.get(lName(e)),a=ctr(e),b=ctr(o);if(a[2]&&b[2]&&Math.hypot(a[0]-b[0],a[1]-b[1])<320)e.dataset.tfn=o.dataset.tf})}
  all.forEach(e=>{const k=e.dataset.tf||e.dataset.tfn;if(!k)return;
    const o=pair.get(k)||{};
    if(e.classList.contains('twplabel'))o.inside=e;else if(e.classList.contains('placelabel'))o.beside=e;
    pair.set(k,o)});
  const preferInside=!svg.classList.contains('zmid');
  pair.forEach(o=>{if(!o.inside||!o.beside)return;
    mate.set(o.inside,o.beside);mate.set(o.beside,o.inside);
    (preferInside?o.beside:o.inside).classList.add('lhide')});
  /* One label per place (consolidated corrections, Dec 2026; replaces the "(twp.)" note of decision 4 = A):
     where a township and a village or settlement nearby share a name (Chatham, Mendham, Pompton), only the
     township's name is written, and the village keeps its dot. A zone outline named like a village
     (Little Falls) keeps the zone's name in the same way. Display only. */
  {const own=new Map();all.forEach(e=>{if((e.classList.contains('twplabel')||e.classList.contains('lfzl'))&&lVis(e)){const k=lName(e);if(!own.has(k))own.set(k,[]);own.get(k).push(e)}});
   const ctr=e=>{const q=e.getBoundingClientRect();return[q.left+q.width/2,q.top+q.height/2]};
   all.forEach(e=>{const s=e.querySelector('tspan.ltw');if(s)s.remove();if(!e.classList.contains('ctx')||!own.has(lName(e)))return;
     /* New York town names: only when the two are close, since a village there can share a town's name far away */
     const a=ctr(e);if(!e.classList.contains('nyt')||own.get(lName(e)).some(t=>{const b=ctr(t);return Math.hypot(a[0]-b[0],a[1]-b[1])<160}))e.classList.add('lhide')})}
  /* a county named twice in view (e.g. ESSEX and ESSEX (now Union)) keeps the name that is wholly on screen, the main one first */
  const svr=svg.getBoundingClientRect(),inS=e=>{const q=e.getBoundingClientRect();return q.left>=svr.left&&q.right<=svr.right&&q.top>=svr.top&&q.bottom<=svr.bottom};
  /* 20 Dec 2026 (Michelle): from about 400% zoom the name of marker Z is placed before the other record names, so a crowded spot no longer drops it (display only) */
  const items=all.filter(lVis).map(e=>({e,r:lRank(e),o:e.classList.contains('cntylabel')?(inS(e)?0:2)+(e.querySelector('tspan.lsub')?1:0):0}));
  /* 20 Dec 2026 (Michelle): from 250% the full name of marker F (Swine Field) is placed before the other marker names, and kept where it is, so a crowded western Roseland no longer drops it (display only) */
  const aaF=oftZoomPct()>=250,isSF=e=>e.classList.contains('ctx')&&e.textContent==='Swine Field',aaP=x=>aaF&&(x.e.dataset.mk==='F'&&swineOn()||isSF(x.e))?-1:0;
  items.forEach(x=>{if(aaP(x))x.r=isSF(x.e)?-2:-1});items.sort((a,b)=>a.r-b.r||a.o-b.o);
  const placed=[],late=[];
  const place1=({e,r})=>{
    /* A label the reader has just picked, or that a research selection has ringed, is
       always kept exactly where it is, whatever else is there. */
    if(e.classList.contains('pinsel')||e.classList.contains('rson')||(aaF&&isSF(e))){
      e.classList.remove('lhide');const b=lBox(e,0,0);if(b)placed.push(b);return}
    /* marker F's name (from 250%): the nearest spot clear of markers and labels; if there is none it stays at its own marker, never hidden */
    if(aaF&&e.dataset.mk==='F'&&swineOn()){e.classList.remove('lhide');const mapR=svg.getBoundingClientRect();
      const sides=[['end',e.dataset.x0,e.dataset.y0],['start',e.dataset.xs,+e.dataset.y0+6]];const ok=b=>b&&!obst.some(o=>lHit(b,o))&&!placed.some(p=>lHit(b,p));
      const edge=()=>{const q=e.getBoundingClientRect();return q.left>=mapR.left&&q.right<=mapR.right&&q.top>=mapR.top&&q.bottom<=mapR.bottom};
      const FAR=[];[66,90,120,150,180].forEach(d=>[[1,0],[-1,0],[0,-1],[0,1],[.8,-.6],[-.8,-.6],[.8,.6],[-.8,.6]].forEach(v=>FAR.push([Math.round(v[0]*d),Math.round(v[1]*d)])));
      const TRY=[];sides.forEach(sd=>[[0,0]].concat(L_REC,L_CAND,FAR).forEach(c=>TRY.push([sd,c])));TRY.sort((a,b)=>Math.hypot(a[1][0],a[1][1])-Math.hypot(b[1][0],b[1][1]));
      for(const[[an,x0,y0],[dx,dy]]of TRY){e.setAttribute('text-anchor',an);setLX(e,+x0+dx);e.setAttribute('y',+y0+dy);const b=lBox(e,0,0);
        if(ok(b)&&edge()){e.dataset.lx=e.getAttribute('x');e.dataset.ly=e.getAttribute('y');if(Math.hypot(dx,dy)>=L_LEAD){if(e.dataset.tx===undefined&&e.dataset.px!==undefined){e.dataset.tx=e.dataset.px;e.dataset.ty=e.dataset.py}lead(e,b)}placed.push(b);return}}
      pinSide(e);const b=lBox(e,0,0);if(b)placed.push(b);return}
    /* Township names are never hidden and never move sideways, so each stays beside its
       own count circle; they may shift a line up or down to clear a marker. */
    /* county names always show: the nearest clear spot, else the nearest that covers no marker */
    if(r===0){
      for(const pass of[0,1])for(const[dx,dy]of L_REC){
        const b=lBox(e,dx,dy);if(!b)continue;
        if(obst.some(o=>lHit(b,o))||(!pass&&placed.some(p=>lHit(b,p))))continue;
        if(dx)setLX(e,+e.dataset.lx+dx);if(dy)e.setAttribute('y',+e.dataset.ly+dy);
        placed.push(b);return}
      e.classList.add('lhide');return}
    if(r===1){
      for(const[dx,dy]of L_TWP){
        const b=lBox(e,dx,dy);if(!b)continue;
        if(obst.some(o=>lHit(b,o))||placed.some(p=>lHit(b,p)))continue;
        if(dx)setLX(e,+e.dataset.lx+dx);
        if(dy)e.setAttribute('y',+e.dataset.ly+dy);
        if(Math.hypot(dx,dy)>=L_LEAD)lead(e,b);
        placed.push(b);return}
      /* an interior township name with nowhere clear to sit hands back to the name beside
         its own count circle, so the township is still named exactly once */
      const back=mate.get(e);
      if(back&&e.classList.contains('twplabel')){
        e.classList.add('lhide');back.classList.remove('lhide');
        for(const[dx,dy]of L_TWP){
          const b=lBox(back,dx,dy);if(!b)continue;
          if(obst.some(o=>lHit(b,o))||placed.some(p=>lHit(b,p)))continue;
          if(dx)setLX(back,+back.dataset.lx+dx);
          if(dy)back.setAttribute('y',+back.dataset.ly+dy);
          if(Math.hypot(dx,dy)>=L_LEAD)lead(back,b);
          placed.push(b);return}
        const bb=lBox(back,0,0);if(bb&&obst.some(o=>lHit(bb,o))){back.classList.add('lhide');return}if(bb)placed.push(bb);return}
      const b=lBox(e,0,0);if(b&&obst.some(o=>lHit(b,o))){e.classList.add('lhide');return}if(b)placed.push(b);return}
    /* a date line under a place name stays under it, and gives way to a marker */
    if(e.classList.contains('yrlabel')&&!e.classList.contains('pinlab')){const b=lBox(e,0,0);if(b&&obst.some(o=>lHit(b,o)))e.classList.add('lhide');else if(b)placed.push(b);return}
    /* A record label may only take a spot near its own marker until the reader has zoomed
       right in (350%+), where the map is spread out enough for a further one to stay clear.
       So in a crowded spot it yields to the place name and returns on zooming in, instead of
       pushing the place name off the map. */
    const far=svg.classList.contains('zfar');
    /* place names get the wide nearest-first search too, so a crowded one drifts a little
       rather than dropping off the map */
    /* a name set along its river is never moved off the river (turned about its drawn point): it stays or yields */
    const cands=e.classList.contains('rivrot')?[[0,0]]:(r===2||(r===3&&far))?L_REC:L_CAND;
    for(const[dx,dy]of cands){
      const b=lBox(e,dx,dy);if(!b)continue;
      if(obst.some(o=>lHit(b,o))||placed.some(p=>lHit(b,p)))continue;
      if(dx||dy){setLX(e,+e.dataset.lx+dx);e.setAttribute('y',+e.dataset.ly+dy)}
      placed.push(b);return}
    /* Every marker name that the first pass could not seat gets a second chance after every other label is
       placed: a spot clear of all other labels that covers the fewest markers. No other name is displaced. */
    if(e.classList.contains('pinlab')){late.push(e)}
    e.classList.add('lhide')};
  /* one label per feature: a name already shown in this view (same kind of label) is not shown again */
  /* only names on screen count, and a township name beside its count circle is never matched by name alone (two
     townships can share a name, e.g. Franklin); a New York town is named at its boundary and beside its dot */
  const sr=svg.getBoundingClientRect(),onS=e=>{const q=e.getBoundingClientRect();return q.right>sr.left&&q.left<sr.right&&q.bottom>sr.top&&q.top<sr.bottom};
  const seen=new Set(),fam=(e,r)=>r===0?'c':(e.classList.contains('twplabel')||e.classList.contains('nyt'))?'p':r===4?'w':null;
  items.forEach(it=>{const f=onS(it.e)&&fam(it.e,it.r),k=f&&f+lName(it.e);
    if(k&&seen.has(k)&&!it.e.classList.contains('pinsel')){it.e.classList.add('lhide');return}
    place1(it);if(k&&!it.e.classList.contains('lhide'))seen.add(k)});
  /* Second chance for a marker name the first pass could not seat: the nearest spot (up to about 180 map units away, with a
     thin leader line when it is more than a little away) that overlaps no other label, no marker, and
     no property dot. If there is none the name stays hidden: a name never covers another placemarker. */
  const L_FAR=[];[66,90,120,150,180].forEach(d=>[[1,0],[-1,0],[0,-1],[0,1],[.8,-.6],[-.8,-.6],[.8,.6],[-.8,.6]].forEach(v=>L_FAR.push([Math.round(v[0]*d),Math.round(v[1]*d)])));
  const L_LATE=L_REC.concat(L_FAR).sort((a,b)=>Math.hypot(a[0],a[1])-Math.hypot(b[0],b[1]));
  const obst2=obst.slice();
  if(late.length)svg.querySelectorAll('g.respt,g.xpl,g.ppd').forEach(g=>{if(g.closest('.ovw'))return;const b=lBox(g,0,0);if(b)obst2.push(b)});
  late.forEach(e=>{let best=null;e.classList.remove('lhide');
    for(const[dx,dy]of L_LATE){const b=lBox(e,dx,dy);if(!b||placed.some(p=>lHit(b,p))||obst2.some(o=>lHit(b,o)))continue;best=[dx,dy,b];break}
    if(!best){e.classList.add('lhide');return}
    if(best[0])setLX(e,+e.dataset.lx+best[0]);if(best[1])e.setAttribute('y',+e.dataset.ly+best[1]);
    if(Math.hypot(best[0],best[1])>=L_LEAD){if(e.dataset.tx===undefined&&e.dataset.px!==undefined){e.dataset.tx=e.dataset.px;e.dataset.ty=e.dataset.py}lead(e,best[2])}
    placed.push(best[2])});
  /* other map notes give way to markers */
  svg.querySelectorAll('text.tersub,text.terbig,text.jlabel,text.jside,text.roadlabel,text.ridgelabel').forEach(e=>{if(e.closest('.ovw'))return;
    e.classList.remove('lhide');if(!lVis(e))return;const b=lBox(e,0,0);if(b&&obst.some(o=>lHit(b,o)))e.classList.add('lhide')})}
let lPend=0;
function declutterSoon(){if(lPend)return;lPend=requestAnimationFrame(()=>{lPend=0;declutter()})}
/* redraw, then keep the reader's view: two reference points in the frame being left let Z.sync show the same place
   in the new frame (Essex or Morris close-up, the whole map, or the map widened for New York) */
const _draw=draw;draw=function(){let o=null;try{if(typeof P==='function')o=[P(40.6,-74.6),P(41.2,-73.9)]}catch(e){}_draw();zsSetup();Z.sync(o)};
buildLandBox();buildTwpList();autoView();buildCBtns();document.getElementById('ratall').onchange=e=>{ratOn=e.target.checked;buildTwpList();all()};document.getElementById('cenall').onchange=e=>{cenOn=e.target.checked;all()};document.getElementById('milall').onchange=e=>{milOn=e.target.checked;all()};document.getElementById('courtall').onchange=e=>{courtOn=e.target.checked;buildTwpList();all()};document.getElementById('bmdall').onchange=e=>{bmdOn=e.target.checked;buildTwpList();all()};document.getElementById('miscall').onchange=e=>{miscOn=e.target.checked;buildTwpList();all()};

let ordMode='year';
function showTab(id){if(ordMode==='year'&&id!=='idx')id='year';else if(ordMode==='all'&&id!=='idx')id='all';else if(ordMode==='type'&&(id==='year'||id==='all'))id='deeds';document.querySelectorAll('#records [role=tab]').forEach(b=>{const on=b.dataset.t===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});document.querySelectorAll('#records .tp').forEach(p=>{p.hidden=p.id!=='p-'+id})}
document.querySelectorAll('#records [role=tab]').forEach(b=>{b.onclick=()=>showTab(b.dataset.t);b.onkeydown=e=>{const t=[...document.querySelectorAll('#records [role=tab]')],i=t.indexOf(b);let n=null;if(e.key==='ArrowRight')n=t[(i+1)%t.length];if(e.key==='ArrowLeft')n=t[(i+t.length-1)%t.length];if(n){e.preventDefault();showTab(n.dataset.t);n.focus()}}});
function revealEl(el){for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.classList&&n.classList.contains('tp')&&n.hidden)showTab(n.id.slice(2));if(n.tagName==='DETAILS'&&!n.open)n.open=true}}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;if(a.dataset.tab)showTab(a.dataset.tab);const t=document.getElementById(a.getAttribute('href').slice(1));if(t)revealEl(t)},true);

/* ---- Index of individuals: built from the names as written in every record on the page ---- */
const IDX=(()=>{
  const SUR='(Kent|Kint|Kindt|Kintt)';
  const G="[A-Z][a-z]+(?: [A-Z]\\.)*";               // given name + initials
  const RE=new RegExp("((?:"+G+"(?:, | & | and ))*"+G+"(?: [A-Z][a-z]+)?) "+SUR+"(?:'s|s)?\\b((?:,)? (?:Jr|Sr)\\.?)?","g");
  const STOP=new Set(['Hero','Price','The','Widow','Said','Mr','Mrs','Williams','Francisco','Thomas Kent','Old','Any','And','Of','To','For','Both','Only','No','Two','Three','Other','Early','Named','That','This','These','Morris','Essex','Bergen','Sussex','Passaic','Nearby','Proposed','All','Each','Which','Whether','Various']);
  const FIX={'Chas':'Charles','Kaziah':'Casiah'};
  const m=new Map();
  /* Name Index review (Michelle, 13 Dec 2026), display only; no record is changed. Each person's part in a record follows the
     record's own words, from these reviewed lists. A name with no part listed is a party to the record (or its subject).
     ROLE: record id -> given name as indexed -> 'neighbour' (adjoining owner, now or formerly), 'former' (earlier owner of the
     land in the record), 'witness', or 'named' (named for another reason: a house or survey marker, chain bearer, appraiser...). */
  const ROLE={
    's8ba4688f4f663c13':{'Moses':'neighbour'},'s48a2247aef2bdb24':{'Isaac':'neighbour'},'s44fafa8df689e625':{'Frederick':'neighbour','Frederic':'neighbour'},
    'sfbb414f498ed6564':{'Jacob Jr.':'neighbour'},'sb5403129f873f6e3':{'James':'neighbour'},'s85431b9197e5bab5':{'Elias':'neighbour'},
    'sd94270129b9c6c70':{'Frederick':'neighbour'},'sf2c89174ab96ee10':{'Isaac':'neighbour'},'s266f952afd643eaa':{'Peter':'neighbour'},
    'sc3c31d4269fac47c':{'Elias':'neighbour'},'scfb335fb4e5f4497':{'Isaac':'neighbour'},'sc08623ab80607e11':{'Isaac':'neighbour'},
    '5f6f1492-d10a-4ed3-a326-71729d8b7f95':{'Hendrick':'neighbour'},'86d5bf3b-0db3-4639-90c0-adc79e8bcb5a':{'Stephen':'neighbour'},
    '53fb0102-42d5-4dbc-959c-455519427d71':{'Jacob':'neighbour'},'f161d960-77d1-492d-b6d9-29decffc599d':{'Isaac':'neighbour'},
    'sa49755d8db06f31c':{'Elias D.':'witness'},
    's434a51afafb7afe9':{'David':'named'},'sf0f5b6bee2383ac4':{'David':'named'},'f7eaeadb-bc45-4014-8a6a-96341bf5710a':{'Hendrick':'named'},
    'd6a4988e-a789-4c15-a68d-916acbda5486':{'Hendrick':'named'},'4f897d76-1ed2-4984-9c79-b307621977d6':{'Elias':'named'},
    'cc72f626-c142-4cf8-bb65-ab1853f64c0c':{'Jacob':'named'},'877323f2-144b-4621-94a3-29b82d5d326c':{'Joseph':'named','William':'named'},
    's5c855c011c7179df':{'John':'witness'},'s5fbe21abed7edf09':{'Nancy':'witness','Cindy':'witness'},'s3c3259d7b6328919':{'Sally':'witness'},
    's6d084a93e723b311':{'Peggy':'witness'},'sed89390204d2c7f4':{'Moses':'witness'},'s53e819c37a529a75':{'Lewis':'witness'},
    's2808ccba6f4ace96':{'Jacob':'witness'},'s7953687653397174':{'David':'witness'},'sa614e941c5051175':{'Elias':'witness'},
    's8ebc42af65f21f0d':{'David':'witness'},'scc14b5386031abec':{'John':'witness'},'s2a08866b7904dda1':{'Charles':'witness'},
    'sce721802a255a518':{'David':'witness'},'728d9d47-e832-43d6-9c2c-66db7f1d23e5':{'Elias':'witness'},
    'bbf5e584-f1b6-415d-b912-f9766411bdff':{'William':'witness','John':'named'},'ecb83213-cafd-4311-8547-5fab18823e71':{'William':'witness','David':'named'},
    '2a79ba64-74dc-4a2f-b30c-d7c3bec242ba':{'David Sr.':'witness','William':'witness'},'4cfa0916-3a78-4b81-91ba-a25a53313e25':{'Ann':'witness'},
    's9f649cce9a8a21d8':{'[Fre]derick':'witness'}};
  /* Kents named only in the details of a structured land record, not in its name fields: [record id, given name, spelling, part] */
  const XNAMED=[['6dc43fb5-8901-4b80-8080-a7fd9217037d','Helmer','Kent','former'],['157c8049-24b1-4963-a843-5f9097e4c682','Hendrick','Kent','former'],
    ['d04b7dbd-1430-42c7-8d48-1a7d61086445','Hendrick','Kent','former'],['c81a69c6-82bf-4b39-9834-834ba6143c73','Agnes','Kent','neighbour'],
    ['448e2d0a-a958-453f-9609-1cfbd02c44c0','Agnes','Kent','neighbour'],['448e2d0a-a958-453f-9609-1cfbd02c44c0','Anna','Kent',''],
    ['7ba83e30-2db8-4767-8f33-30779b4b1245','John','Kent','named']];
  /* other names the record also writes for the same person, quoted as written (no identity is drawn from them) */
  XNAMED.forEach(function(n){if(n[3])(ROLE[n[0]]=ROLE[n[0]]||{})[n[1]]=n[3]});
  const WRIT={'4cfa0916-3a78-4b81-91ba-a25a53313e25':{'Ann':'Ann Simpson, who “testifies as Ann Kent, wife of Erasmus Kent”'}};
  const um=new Map();
  /* every record's index reference (date, type, details, place, source), by record id; filled while the lists are read, used by name rows */
  const REFREG={};
  /* uncertain readings: kept apart from the Kent entries, under the name exactly as written ("Kun [?], James") */
  const addU=(label,ref,part)=>{label=label.replace(/\s+/g,' ').trim();let e=um.get(label);if(!e){e={label,sp:new Set(),refs:[]};um.set(label,e)}
    const role=part||((ROLE[ref.rid]||{})[label.replace(/^[^,]*,\s*/,'')]||'');
    if(!e.refs.some(r=>r.rid&&r.rid===ref.rid))e.refs.push(Object.assign({},ref,{role}))};
  /* wives and widows: listed as their own entries, "Kent, Name (maiden), wife of X Kent", or "Kent, [Wife of X]" when no name is given */
  const FEM=new Set(['Abigail','Agnes','Affey','Amanda','Angenitje','Angnitie','Ann','Anna','Antje','Betsey','Betsy','Catharine','Catherine','Cornelia','Dolly','Effie','Eliza','Elizabeth','Ellen','Eunice','Fanny','Hannah','Hester','Jane','Joanna','Keziah','Leatie','Lydia','Margaret','Margriet','Maria','Maritje','Mareytie','Martha','Mary','Matilda','Nancy','Nelly','Peggy','Phebe','Polly','Racheal','Rachel','Rhoda','Ruth','Sally','Sara','Sarah','Susan']);
  /* maiden surnames that no indexed record writes (Michelle, 13 Dec 2026): kept as research references on the record's own line,
     marked as documented elsewhere, probable, hypothesis or compiler's identification; never shown in the heading as if written */
  const RQ_J={g:'Angenitje',s:'Jeralemon',k:"compiler’s identification",n:'No record on this site gives this surname.'},
    RQ_E={g:'Rachel',s:'Ellenthorn',k:'hypothesis',n:'See the note on record sedae569f06a6f6f3 (Rachel Allerton; Genealogies of New Jersey Families, a secondary source). Not written in this record.'},
    RQ_S={g:['Maritje','Mareytie'],s:'Spier',k:'probable, not proved',n:'See the note on record s23edb82c0ebacc56 (Supreme Court case no. 29971, 1767). Not written in this record.'},
    RQ_F={g:'Mary',s:'Freeman',k:'documented in another record',n:'The will of John Freeman (record 849bdd5d) names his daughter Mary, wife of David Kint. The records do not say she is the Mary of this record. Not written in this record.'},
    RQ_L={g:'Elizabeth',s:'Lewis',k:"compiler’s conclusion",n:'Stated in this record’s research note (16 Sep 2026), not in the transcribed entry.'},
    RQ_T={g:'Matilda',s:'Taylor',k:'documented in another record',n:'The War of 1812 bounty land record sb3e9a6ea31d181a0 (Elias Kent) says “Married to Matilda Taylor”. The records do not say it is the Matilda of this record. Not written in this record.'};
  const RESREF={s0517d1e5e09d3d19:RQ_J,s4bb343e25bb42500:RQ_J,sc117690c35f4a008:RQ_J,
    s3dbfd9fe86057c3e:RQ_E,sa2fea4d89c02ba16:RQ_E,sc9c77974bbe0a142:RQ_E,
    sa8073ad4cf07c3d0:RQ_S,s5dcb5dd8b30120f4:RQ_S,s78e46a8524395a35:RQ_S,
    s7203451c4aa7debc:RQ_F,sd499020d9cf10003:RQ_L,s2bc6b05d60294069:RQ_T};
  const wm=new Map();
  const addW=(h,w,maid,sp,ref,widow)=>{h=h.replace(/\s+/g,' ').trim();w=w?w.trim():'';const key=(h+'|'+w+(w?'':(widow?'|w':'|f'))).toLowerCase();
    let e=wm.get(key);if(!e){e={h,w,maid:maid||'',widow:!!widow,sp:new Set(),refs:[],wife:true};wm.set(key,e)}
    if(maid&&!e.maid)e.maid=maid;if(widow)e.widow=true;(sp||[]).forEach(x=>e.sp.add(x));
    if(!e.refs.some(r=>ref.rid?r.rid===ref.rid:(r.t===ref.t&&r.y===ref.y&&r.k===ref.k)))e.refs.push(ref)};
  const HUS="([A-Z][a-z]+(?: [A-Z]\\.?)*(?: (?:Jr|Sr)\\.)?)",NM="([A-Z][a-z]+(?: [A-Z]\\.)?)";
  const scanW=(text,ref)=>{const t=text.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\[([A-Z]\.)\]/g,'$1');let x,used=[];
    const P1=new RegExp(HUS+" (Kent|Kint|Kindt|Kintt)(?:, [A-Za-z]+,)? (?:&|and) "+NM+" his wife","g");
    while((x=P1.exec(t)))if(FEM.has(x[3].split(' ')[0])){addW(x[1],x[3],'',[x[2]],ref);used.push(x.index)}
    const P2=new RegExp(HUS+" (Kent|Kint|Kindt|Kintt)(?:, [A-Za-z]+,)? (?:&|and|,) ?(wife|ux)\\b(?: "+NM+")?","g");
    while((x=P2.exec(t))){if(used.includes(x.index))continue;const nm=x[4]&&FEM.has(x[4].split(' ')[0])?x[4]:'';addW(x[1],nm,'',[x[2]],ref)}
    const P3=new RegExp("\\(wife "+NM+" released dower","g");
    while((x=P3.exec(t))){const hm=t.match(new RegExp(HUS+" (Kent|Kint|Kindt|Kintt)"));if(hm&&FEM.has(x[1]))addW(hm[1],x[1],'',[hm[2]],ref)}};
  const add=(given,sp,ref,x)=>{given=given.replace(/\s+/g,' ').trim();if(!given||STOP.has(given))return;
    const key=given.toLowerCase();let e=m.get(key);if(!e){e={g:given,sp:new Set(),refs:[]};m.set(key,e)}
    const role=x&&x.role!==undefined?x.role:((ROLE[ref.rid]||{})[given]||''),fs=(x&&x.fs)||((WRIT[ref.rid]||{})[given]||'');
    sp.forEach(x=>e.sp.add(x));const old=e.refs.find(r=>ref.rid?r.rid===ref.rid:(r.t===ref.t&&r.y===ref.y&&r.k===ref.k));
    if(!old){e.refs.push(Object.assign({},ref,{role,fs}));return}
    if(old.role&&!role)old.role='';if(fs&&!old.fs)old.fs=fs};
  /* a former Kent surname the record itself writes ("Sarah Payne “late Sarah Kent”", "Anna “alias Anna Kent”"): indexed under
     that Kent name, with the record's words quoted; no relationship or identity is drawn from it */
  const FSRE=/((?:[A-Z][a-z]+ )?(?:[A-Z]\. )?[A-Z][a-z]+ )?["“]?(late|alias|formerly|née|nee) ([A-Z][a-z]+) (Kent|Kint|Kindt|Kintt)\b,?["”]?/g;
  const fsScan=(text,ref)=>{const t=String(text||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&');let x;FSRE.lastIndex=0;
    while((x=FSRE.exec(t))){if(!FEM.has(x[3]))continue;const pre=(x[1]||'').trim();
      if(x[2]==='late'&&pre.split(' ').length<2)continue;   /* "late Isaac Kent" means the late (deceased) man, not a former name */
      add(x[3],[x[4]],ref,{fs:x[0].trim().replace(/,(["”]?)$/,'$1')})}};
  const scan=(text,ref)=>{if(ref.rid&&!REFREG[ref.rid])REFREG[ref.rid]=ref;scanW(text,ref);fsScan(text,ref);const t=text.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&');let x;RE.lastIndex=0;
    while((x=RE.exec(t))){const suf=x[3]?' '+x[3].replace(/[, ]/g,'').replace(/\.?$/,'.'):'';
      let parts=x[1].split(/, | & | and /);
      // "Joseph Williams & Calvin" style: a two-word element is another surname unless it is the last one
      parts.forEach((p,i)=>{p=p.trim();const last=i===parts.length-1;
        if(/ [A-Z][a-z]+$/.test(p)){if(!last)return;const w=p.split(' ');if(!/^(Ann|Jane|Maria|May)$/.test(w[w.length-1])||w.length>2){p=w[w.length-1];}}
        if(STOP.has(p))return;p=FIX[p]||p;add(p+(last?suf:''),[x[2]],ref)})}};
  const yr=t=>{const y=(t.replace(/<[^>]+>/g,'').match(/\b1[78]\d\d\b/)||[])[0];return y?+y:0};
  const cut=t=>{t=t.replace(/<[^>]+>/g,'');return t.length>230?t.slice(0,228).replace(/\s+\S*$/,'')+' …':t};
  /* Phase 6.2, display only: each reference as date, type, details, then place and source. Compiler's informal
     notes and image/film references are left out of the index line (they stay in the record: Open record). */
  const dec=t=>String(t||'').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&rsquo;/g,'’').replace(/&ldquo;/g,'“').replace(/&rdquo;/g,'”').replace(/&middot;/g,'·').replace(/&[a-z]+;/g,' ');
  const tidy=t=>dec(t).replace(/\s*Compiler[’']s note:\s*“[^”]*”\.?/g,'').replace(/\s*Compiler:\s*"[^"]*"\.?/g,'')
    .replace(/\s*\((?:year in the )?compiler[’']s notes?\b[^)]*\)/gi,'').replace(/\s*\[image[^\]]*\]/gi,'')
    .replace(/\s*\([^()]*\b(?:ark|IGN)\b[^()]*\)/g,'').replace(/\s+([.,;])/g,'$1').replace(/\s+/g,' ').replace(/^[\s,;:.]+|[\s,;:]+$/g,'').trim();
  /* Phase 6.3, display only: research commentary (identity guesses, duplicate flags, workbook and lead notes,
     computed birth ranges) is left out of the index line; the record keeps it (Open record). A sentence or
     clause is commentary when, outside any quotation, it uses one of these words. */
  const COMM=/\b(?:possib(?:le|ly)|probably|likely|presumabl[ey]|may be|might|maybe|believe[ds]?|I think|alleged|hypothes[ie]s|unconfirmed|not determined|not settled|unresolved|disagree|not yet pulled|not pulled|unassigned|duplicate|same (?:man|matter|event|person|john|as)|a different|name collision|no connection|is this|does land|or did|her question|her (?:fold3 )?notes|flagged|noted only|far outside|outside the six mapped|belongs to|still not placed|listed with the other|not seen|not matched|not cross-referenced|new initial variant|postdates|would (?:be|explain)|too late|workbook|timeline|compiler|side note|added detail|reading uncertain|whether|which (?:\w+ )?is not|(?:a|the) (?:second|third|fourth|other|separate) \w+ Kent|FAN|lead|leads|differs|confusion|in this (?:research|file|log)|corroborated|new name|ties \w+ to|relevant to|earliest of|bare (?:name|index)|question|unsure|not placed|identity|does not match|otherwise placed|per Michelle|Michelle['’]s|almost certainly|unrelated|different county|links the two|pairing|earliest confirmed|allied-surname|not merged|only basis|not linked|no link|asserted|caution|same extended|individuals?)\b/i;
  const unq=t=>t.replace(/"[^"]*"|“[^”]*”|'[^']{2,}'/g,' ');
  /* a sentence ends at . ! ? before a capital, but not after an initial or a common abbreviation */
  /* (no look-behind in these patterns: Safari before 16.4 cannot read it, and one unreadable pattern stops the whole page) */
  const ABBR=/(?:^|[\s(\[\/])[A-Z]\.$|\b(?:v|vs|Co|Twp|Jr|Sr|Senr|Junr|No|St|Mr|Mrs|Dr|Rev|p|pp|ca|c|ux|Esq|Capt|Sgt|Lt|Gen|Col|Hon|ano|al|ac|Vol|Ch|Wm|Chas|Geo|Jas|Jno|Thos|Benj|Saml|Dan|Eliz|ft|rec|dec'd|Liber|Bk|Ft|Mt)\.$/,LEADW=/^(?:Likely|Possibly|Probably|Perhaps|Presumably|May be|Not |No link|No connection|Same |A name collision|Name collision)\b/;
  const splitSeg=t=>{const out=[];let last=0,m;const re=/([.!?])(\s+)(?=[A-Z\[("“])|\.(\s+)(?=Likely|Possibly|Probably|Perhaps|Presumably|May be|Not |No link|No connection|Same |A name collision|Name collision)|;\s+/g;
    while((m=re.exec(t))){if(m[0].charAt(0)===';'){out.push(t.slice(last,m.index),'; ');last=m.index+m[0].length;continue}
      const ws=m[2]||m[3],end=m.index+1;if(ABBR.test(t.slice(0,end))&&!LEADW.test(t.slice(end+ws.length)))continue;
      out.push(t.slice(last,end),ws);last=end+ws.length}
    out.push(t.slice(last));return out};
  const noComm=(t,keepFirst)=>{t=dec(t).replace(/^UNRESOLVED:\s*/,'').replace(/\s*\[Birth year would be[^\]]*\](?:;.*)?$/i,'')
      .replace(/\s*\((?:[^()]*\b(?:workbook|Timeline|compiler|see note|reading uncertain|range as written)\b[^()]*)\)/gi,'')
      .replace(/\s*[(\[][^()\[\]]*[)\]]/g,(m,off,str)=>str[off-1]==='"'||str[off+m.length]==='"'?m:(COMM.test(unq(m))?'':m))
      .replace(/,\s*(?:likely|probably|possibly|presumably)\b[^.;]*/gi,'').replace(/\s*\bPage (\d+) - /g,' Page $1. ');
    const parts=splitSeg(t);let out='',k=0;
    let open=0,cap=0;const bal=x=>(x.match(/\(/g)||[]).length-(x.match(/\)/g)||[]).length;
    for(let n=0;n<parts.length;n+=2){const seg=parts[n],sep=parts[n+1]||'';if(seg===undefined)continue;
      if(open>0){open+=bal(seg);continue}  /* still inside a dropped parenthesis */
      if(!(n===0&&keepFirst)&&COMM.test(unq(seg))){open=Math.max(0,bal(seg));if(n===0)cap=1;continue}out+=(out?(k?' ':''):'')+seg+(sep.trim()===';'?';':'');k=1}
    return out.replace(/;\s*$/,'').replace(/^[\s,;:.\-]+|[\s,;:\-]+$/g,'').trim().replace(/^[a-z]/,c=>cap?c.toUpperCase():c)};
  const clip=t=>t.length>200?t.slice(0,198).replace(/\s+\S*$/,'').replace(/[,;:]$/,'')+' …':t;
  const DT=/\b(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? \d{4})\b/;
  const lead=i=>{let m=String(i).match(/^<b>([^<]+)<\/b>(,|:)?\s*/);let dt='',so='',x=String(i);
    if(m&&/\b1[6-9]\d\d/.test(m[1])){dt=dec(m[1]);x=x.slice(m[0].length);if(m[2]===','){const s2=dec(x).match(/^([^:]{1,70}):\s+/);if(s2){so=s2[1];x=dec(x).slice(s2[0].length)}}}
    else if((m=dec(i).match(/^((?:c\. )?\d{4}s?(?:[–-]\d{2,4})?):\s*/))){dt=m[1];x=dec(i).slice(m[0].length)}
    return {dt,x:clip(noComm(tidy(x),true)),so}};
  // deeds
  D.forEach((d,ix)=>{const p=PL[d[0]];const m=dec(d[3]).match(DT);const dt=m?m[1]:String(d[1]||'');let x=dec(d[3]);if(m)x=x.replace(new RegExp(',?\\s*'+m[1].replace(/\./g,'\\.')),'');
    scan(d[3],{rid:RID.D[ix],k:'Land deed',tab:'deeds',y:d[1],t:(p?p[0]:'')+', '+d[1]+', '+d[2]+': '+d[3]+(d[4]?' ('+d[4]+' ac)':''),dt,x:clip(noComm(tidy(x),true))+(d[4]?' ('+d[4]+' ac)':''),pl:p?p[0]:'',so:dec(d[2]).split(',')[0]})});
  UNPLACED.forEach((u,ix)=>{const l=lead(u);scan(u,{rid:RID.U[ix],k:'Land deed, no township',tab:'deeds',a:'nodeeds',y:yr(u),t:cut(u),dt:l.dt||(yr(u)?String(yr(u)):''),x:l.x,pl:'No township given',so:l.so})});
  // Morris lettered places
  R.forEach(r=>{r.items.forEach((i,ix)=>{const c=isRatItem(i)?['Tax ratable','rat']:isCourt(i)?['Court record','court']:isMisc(i)?(isBMD(i)?['B/M/D record','bmd']:['Miscellaneous','misc']):['Morris place record','deeds'];
    const l=lead(i);scan(i,{rid:(RID.M[r.k]||[])[ix],k:c[0],tab:c[1],y:yr(i),t:'Place '+r.k+' ('+r.t+'): '+cut(i),dt:l.dt||(yr(i)?String(yr(i)):''),x:l.x,pl:dec(r.t)+' (map marker '+r.k+')',so:l.so})})});
  UNPLACED_M.forEach((u,ix)=>{const c=UCAT(u),l=lead(u);scan(u,{rid:RID.V[ix],dt:l.dt||(yr(u)?String(yr(u)):''),x:l.x,pl:'No place given',so:l.so,k:c==='court'?'Court record, no place':c==='misc'?(isBMD(u)?'B/M/D record':'Miscellaneous, no place'):'Land record, no place',tab:c==='court'?'court':c==='misc'?(isBMD(u)?'bmd':'misc'):'deeds',a:c==='deed'?'nodeeds':'',y:yr(u),t:cut(u)})});
  scan(SWINE,{k:'Court record',tab:'court',y:1766,t:SWINE,dt:'1766–1770',x:'Parker v. Simon Kent: the Swine Field marker, near Swinefield Road and its bridge over the Passaic',pl:'Swine Field',so:'NJ Supreme Court No. 29971'});
  const TK={cen:'Census record',mil:'Military record',court:'Court record',misc:'Miscellaneous',bmd:'B/M/D record'};
  /* Name Index review (13 Dec 2026): a structured record's names are filed under Kent only when its surname field is a Kent
     spelling. Other surnames (Kitchel, Brundage, Burnett ...) are not Kents; a former Kent name the record writes is still found
     (fsScan). Uncertain readings ("Kun [?]", "Kint [?]", "Kind (Kent)", "[Edwin?]") go to a separate group, exactly as written. */
  const KFORM=/^(?:Kent|Kint|Kindt|Kintt|Kenet|Kentt|Kinet)(?:\s*\/\s*(?:Kent|Kint|Kindt|Kintt)|\s*\((?:Kent|Kint|Kindt|Kintt|Kenet|Kentt|Kinet|later [A-Z][a-z]+)\))?$/,
    KUNC=/\?|^Kind \(Kent\)$/,ROLEW=new Set(['Widow','Wid','Wd','Son','Mrs','Mr','Rev','Sgt','Sr','Jr','Jun','Junr','Senr']);
  /* a two-word given name ("Sarah Ann", "Huldah Maria") is one name only when its second word is a given name seen on its own in name fields (so "Israel Corbet" or "Mary Burstedo" is not read as a Kent) */
  const GIVEN=new Set(FEM);
  TLR.forEach(r=>String(r[7]).replace(/\([^)]*\)|\[[^\]]*\]/g,' ').split(/;|&|,|\/| and | for /).forEach(q=>{q=q.trim();if(/^[A-Z][a-z]+$/.test(q)&&!ROLEW.has(q)&&!/^K[ei]n/.test(q))GIVEN.add(q)}));
  RATS.forEach(r=>String(r[0]).replace(/\([^)]*\)/g,' ').split(/[ ,\/&]+/).forEach(q=>{if(/^[A-Z][a-z]+$/.test(q)&&!ROLEW.has(q)&&!/^K[ei]n/.test(q))GIVEN.add(q)}));
  const nameOK=p=>/^[A-Z][a-z]+( [A-Z]\.?)*( (Jr|Sr)\.)?$/.test(p)||(/^[A-Z][a-z]+( [A-Z][a-z]+)+$/.test(p)&&p.split(' ').slice(1).every(w=>GIVEN.has(w)))||/^[A-Z]\.$/.test(p);
  const stated=(r,w)=>{const t=dec(r[7]+' . '+r[9]);return new RegExp('\\b(?:wife|ux)\\b\\W+(?:\\w+\\W+){0,2}'+w+'\\b|\\b'+w+'\\b\\W+(?:his\\s+)?wife\\b','i').test(t)};
  const widowSt=r=>/\bwidow/i.test(dec(r[2]+' . '+r[9]));
  const TREF=[];
  const idxGiven=(r,g,sp,ref,sur)=>{
    /* a married daughter listed with her husband ("Mary Jane (m. John Vreeland Jr)"): her own surname is not stated, so she is not indexed */
    const skipW=new Set(),c7=g.replace(/\s+/g,' ').trim();let cm;
    // A former Kent name the record gives in brackets, e.g. "Sarah Payne (late Sarah Kent)": index that given name on its own, with no relationship implied.
    g.replace(/\(late ([A-Z][a-z]+) (K[ei]n(?:t|et)t?)\)/g,(_,gg,k)=>{add(gg,[k],ref,{fs:_.slice(1,-1)});return _});
    if(/^Sarah \(widow of David\)$|^Sarah \(Shipman\) \(Ellis\)$/.test(c7)){addW('David','Sarah','',sp,/Shipman/.test(c7)?Object.assign({},ref,{fs:c7}):ref,true);skipW.add('Sarah')}
    else if((cm=c7.match(/^([A-Z][a-z]+(?: [A-Z]\.?)?),? (?:&|and) (wife )?([A-Z][a-z]+)(?: \(([A-Z][a-z]+)\)| ([A-Z][a-z]+))?$/))&&!FEM.has(cm[1])&&FEM.has(cm[3])){
      const maid=cm[4]||cm[5]||'';
      /* "wife of" only when the record says wife (or ux); "widow of" only when it says widow; otherwise she is listed on her own */
      if(cm[2]||stated(r,cm[3]))addW(cm[1],cm[3],maid,sp,ref);else if(widowSt(r))addW(cm[1],cm[3],maid,sp,ref,true);else add(cm[3]+(maid?' ('+maid+')':''),sp,ref);
      skipW.add(cm[3])}
    else if((cm=c7.match(/^([A-Z][a-z]+) (?:&|and) wife$/))&&!FEM.has(cm[1]))addW(cm[1],'','',sp,ref);
    /* Phase 9 Batch 3 (Michelle, 7 Dec 2026: "Kent, Sarah, Widow"), display only: "Widow Sarah" / "Wd Sarah" -> Kent, Sarah, Widow;
       an abbreviated given name with an uncertain reading stays as written (Kent, Solm. [?]); names separated by ";" are read one
       by one. Review of 13 Dec: "Son Jacob" is filed under Kent, Jacob (the line shows the record's words); "Wid" with no name ->
       Kent, [Widow]; a given name read with doubt ("[Edwin?]", "[Fre]derick") goes to the uncertain readings. The record text is not changed. */
    const r7=g.replace(/[A-Z][a-z]+(?: [A-Z][a-z]+)? \(m\. [^)]*\),?/g,', ').replace(/(\b[A-Z][a-z]* ?[A-Z][a-z]*)\/([A-Z]\.)/g,'$1\u2044$2').split(/;|&| and | for /).map(q=>q.replace(/\s+/g,' ').trim()).filter(q=>{let mm;
      if((mm=q.match(/^(?:Widow|Wid\.?|Wd\.?)\s+([A-Z][a-z]+)$/))){add(mm[1]+', Widow',sp,ref);return false}
      if(/^(?:Widow|Wid\.?|Wd\.?)$/.test(q)){add('[Widow]',sp,ref);return false}
      if((mm=q.match(/^Son\s+([A-Z][a-z]+)$/))){add(mm[1],sp,ref);return false}
      if(/^[A-Z][a-z]{1,4}\.\s*\[\?\]$/.test(q)){add(q,sp,ref);return false}
      if(/\[[^\]]*\?\]|^\[[A-Z][a-z]*\][a-z]+$/.test(q)&&!/^[A-Z][a-z]+ \[/.test(q)){addU(sur+', '+q.replace(/\s+K[ei]n\w*$/,''),ref);return false}
      return true}).join(', ');
    r7.replace(/"/g,'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').replace(/,\s*(Jr|Sr)\b\.?/g,' $1.').replace(/\b(dec'd|Dec'd|decd|des'd|ux|wife|mother|Sgt)\b/g,' ').split(/,|&|\/| and /).forEach(p=>{p=p.replace(/\s+/g,' ').trim().replace(/\b(Jr|Sr)$/,'$1.');
      if(/^[A-Z][a-z]+ [A-Z][a-z]*\u2044[A-Z]\.$/.test(p)){add(p.replace('\u2044','/'),sp,ref);return}
      if(nameOK(p)&&!STOP.has(p)&&!skipW.has(p))add(p,sp,ref)})};
  TLR.forEach((r,ix)=>{
    const ref={rid:RID.T[ix],k:TK[r[0]]+' ('+r[1]+')',tab:r[0],y:r[6],t:r[5]+': '+r[7]+' '+r[8]+([r[4],r[3]].filter(Boolean).length?', '+[r[4],r[3]].filter(Boolean).join(', '):'')+'. '+r[2]+(r[9]?'. '+r[9]:'')+(r[11]?' ('+r[11]+')':''),
      dt:dec(r[5])||String(r[6]||''),x:(()=>{const nm=(r[7]+' '+r[8]).replace(/\s+/g,' ').trim(),dd=r[9]?noComm(tidy(r[9]),false):dec(r[2]);return clip(tidy(nm+(dd?'. '+dd:'')))})(),pl:[r[4],r[3]].filter(Boolean).join(', '),so:r[9]?dec(r[2]):''};
    TREF[ix]=ref;if(ref.rid)REFREG[ref.rid]=ref;
    const surs=String(r[8]).split(';').map(x=>x.trim()),gs=String(r[7]).split(';').map(x=>x.trim());
    const pairs=surs.length>1&&gs.length===surs.length?gs.map((g,i)=>[g,surs[i]]):[[String(r[7]),surs[0]]];
    /* "Various": the names are written in the details (a list of workbook entries), so they are read there as in written entries */
    if(/^Various$/.test(String(r[7]).trim())&&KFORM.test(String(r[8]).trim()))scan(r[9],ref);
    pairs.forEach(([g,sur])=>{
      if(KFORM.test(sur))idxGiven(r,g,(sur.match(/K[ei]n(?:dt|et|t)t?/g)||['Kent']),ref,sur);
      else if(KUNC.test(sur))g.replace(/\([^)]*\)/g,' ').split(/;|&|,| and /).forEach(q=>{q=q.replace(/\s+/g,' ').trim();if(nameOK(q)||/\[/.test(q))addU(sur+', '+q,ref)})});
    fsScan(r[7]+' . '+r[9],ref)});
  XNAMED.forEach(([rid,g,k,part])=>{const ix=RID.T.indexOf(rid);if(ix>=0)add(g,[k],TREF[ix],{role:part})});
  // ratables and tax lists: the name is its own field
  RATS.forEach((r,ix)=>{let n=r[0];const sp=[];n.replace(/\b(Kent|Kintt|Kint|Kindt)\b/g,(a)=>{sp.push(a);return a});
    let g=n.replace(/\([^)]*\)/g,' ').replace(/\b(Kent|Kintt|Kint|Kindt)\b/g,' ').replace(/[\/,]/g,' ').replace(/& brother/,' ').replace(/\s+/g,' ').trim();
    const w=/^Widow /.test(g);if(w)g=g.replace(/^Widow /,'')+' (widow of)';
    if(/^Sarah \(widow of\)$/.test(g))g='Sarah (widow)';
    if(!sp.length)sp.push('surname not given');
    const tl=isTL(r),isW=/^Widow /.test(r[0].trim())||/\(widow\)/i.test(r[0]),g0=g.replace(/ \(widow(?: of)?\)$/,'');
    const rref={rid:RID.A[ix],k:tl?'Tax list':'Tax ratable',tab:'rat',a:'rat-'+r[5],y:r[1],t:RTW[r[5]].n+', '+(r[1]||'n.d.')+(r[4]?'–'+r[4]:'')+': '+r[0]+', '+r[2].replace(/^tax list, /,'')+(r[3]?' ('+r[3]+')':''),dt:(r[1]||'n.d.')+(r[4]?'–'+r[4]:''),x:clip(noComm(tidy(r[0]+', '+r[2].replace(/^tax list, ?/,'')+(r[3]?' ('+r[3]+')':'')),true)),pl:RTW[r[5]].n,so:tl?'Tax list':'Tax ratable'};
    if(rref.rid)REFREG[rref.rid]=rref;
    if(isW){if(FEM.has(g0))addW('',g0,'',sp,rref,true);else addW(g0,'','',sp,rref,true);return}
    add(g,sp,{rid:RID.A[ix],k:tl?'Tax list':'Tax ratable',tab:'rat',a:'rat-'+r[5],y:r[1],t:RTW[r[5]].n+', '+(r[1]||'n.d.')+(r[4]?'–'+r[4]:'')+': '+r[0]+', '+r[2].replace(/^tax list, /,'')+(r[3]?' ('+r[3]+')':''),dt:(r[1]||'n.d.')+(r[4]?'–'+r[4]:''),x:clip(noComm(tidy(r[0]+', '+r[2].replace(/^tax list, ?/,'')+(r[3]?' ('+r[3]+')':'')),true)),pl:RTW[r[5]].n,so:tl?'Tax list':'Tax ratable'})});
  let all=[...m.values()].map(e=>({g:e.g,sp:e.sp,refs:e.refs,label:'Kent, '+e.g,sk:'Kent, '+e.g}));
  wm.forEach(e=>{const hus=e.h?e.h+' Kent':'';let label,sk;
    if(e.w){label='Kent, '+e.w+' ('+(e.maid||'____')+')'+(hus?', '+(e.widow?'widow':'wife')+' of '+hus:(e.widow?', widow':''));sk='Kent, '+e.w}
    else{label='Kent, ['+(e.widow?'Widow':'Wife')+' of '+e.h+']';sk='Kent, '+(e.widow?'Widow':'Wife')+' of '+e.h}
    all.push({g:e.w||e.h,sp:e.sp,refs:e.refs,label,sk,wife:true,widow:e.widow})});
  um.forEach(e=>all.push({g:e.label,sp:e.sp,refs:e.refs,label:e.label,sk:e.label,unc:true}));
  /* Name rows (Name Index Option B): when the data carries NAMEROWS, the index is built from those rows only, one row per name in a
     record, each with its part, whether the name is written in the record or comes from another source, and the record's own
     words. The typed lists above (ROLE, XNAMED, WRIT, RESREF, SWINE) are then not used; they stay as the fallback until the rows
     are live. A row whose record is not found is left out and counted in IDX.missing, never guessed. */
  const missing=[];
  const fromRows=rows=>{const em=new Map(),rqs=new Map();
    rows.forEach(w=>{const base=w.r?REFREG[w.r]:{};if(!base){missing.push(w);return}
      const kind=w.u?'u':w.w?'w':'n',sn=kind==='n'&&w.sn?w.sn:null,
        /* surname conventions (Michelle, 16 Dec 2026): Isaac Kent = written; Isaac [Kent] = supplied editorially; Isaac [Kent?] = probable, uncertain; Isaac [-?-] = unknown or not established */
        snTxt=sn?(sn.st==='u'?'[-?-]':sn.st==='e'?'['+sn.s+']':sn.st==='q'?'['+sn.s+'?]':sn.s):'',
        label=sn?snTxt+', '+w.g:kind==='n'?'Kent, '+w.g:w.h,key=kind+'|'+label;let e=em.get(key);
      if(!e){e={g:w.g||w.h,sp:new Set(),refs:[],label,sk:kind==='n'?label:(w.s||label)};if(sn){e.sn=1;e.spx=1;e.gk=w.g;e.ssn=sn.st==='u'?'zzzz':sn.s;e.snr='weqXu'.indexOf(sn.st==='u'?'u':sn.st)}if(kind==='w'){e.wife=true;e.widow=w.w===2}if(kind==='u')e.unc=true;em.set(key,e)}
      if(w.sp){e.spx=1;w.sp.forEach(x=>e.sp.add(x))}
      const ln=Object.assign({},base);
      if(sn&&sn.st!=='w')ln.sn=sn;if(w.ss)ln.ss=w.ss;if(w.p)ln.role=w.p;if(w.f)ln.fs=w.f;if(w.o)ln.fo=w.o;if(w.t)ln.q=w.t;if(w.b==='o'){ln.basis='other';ln.src=w.c||{}}if(w.uk)ln.uk=w.uk;
      if(w.ov)Object.assign(ln,w.ov);
      if(w.rq){const k=[w.rq.s,w.rq.k,w.rq.n].join('|');if(!rqs.has(k))rqs.set(k,w.rq);ln.rq=rqs.get(k)}
      e.refs.push(ln)});
    em.forEach(e=>{if(!e.spx&&!e.unc)e.sp.add('Kent');delete e.spx});
    return [...em.values()]};
  const rowsMode=typeof NAMEROWS!=='undefined'&&NAMEROWS&&NAMEROWS.length>0;
  if(rowsMode)all=fromRows(NAMEROWS);
  const rqOf=rowsMode?(e,r)=>r.rq||null:(e,r)=>{const q=RESREF[r.rid];return q&&[].concat(q.g).indexOf(e.g)>=0?q:null};
  all.forEach(e=>{e.rq=[...new Set(e.refs.map(r=>rqOf(e,r)).filter(Boolean))]});
  all.rqOf=rqOf;all.rowsMode=rowsMode;all.missing=missing;all.reg=REFREG;
  const cmp=new Intl.Collator('en',{sensitivity:'base',ignorePunctuation:true});
  /* the three views: 'k' = Kent and variants (every entry without a surname status, and a surname status of a Kent spelling), 'o' = other surnames and surnames not established */
  const KV=/^(?:Kent|Kint|Kindt|Kintt|Kenet|Kentt|Kinet)$/;all.forEach(e=>{e.vw=e.sn&&!(KV.test(e.ssn||''))?'o':'k'});
  /* Name Index order (Michelle, 17 Dec 2026): surname first, then given name. Brackets, question marks and parentheses are ignored
     when alphabetizing (Isaac [Kent?] sorts as Kent, [Fre]derick as Frederick); the names are shown exactly as before. Groups:
     0 = surname written, supplied or tentative, A-Z by its letters (Kun [?] sorts as Kun; Kent, Kindt, Kint, Kintt each by spelling); 1 = surname completely
     unknown or unreadable ([-?-]), last (Michelle, 18 Dec 2026). */
  const base=e=>e.gk||e.sk.replace(/^Kent,\s*/,'');
  const clean=t=>String(t||'').replace(/[\[\]?()]/g,'').replace(/\s+/g,' ').trim();
  all.forEach(e=>{
    if(e.unc){const i=e.label.indexOf(', ');e.sur=clean((i<0?e.label:e.label.slice(0,i)).replace(/\s*\(.*$/,''));e.giv=clean(i<0?'':e.label.slice(i+2));e.sg=e.sur&&/[A-Za-z]/.test(e.sur)?0:1}
    else if(e.sn){e.sur=clean(e.ssn);e.giv=clean(e.gk);e.sg=e.ssn==='zzzz'?1:0;if(e.sg)e.sur=''}
    else{e.sur='Kent';e.giv=clean(base(e));e.sg=0}});
  return all.sort((a,b)=>a.sg-b.sg||cmp.compare(a.sur,b.sur)||(a.giv?0:1)-(b.giv?0:1)||cmp.compare(a.giv,b.giv)||(a.wife?1:0)-(b.wife?1:0)||(a.snr||0)-(b.snr||0)||cmp.compare(a.label,b.label));
})();
const IDXTY={deeds:'Land',rat:'Tax',cen:'Census',mil:'Military',court:'Court',bmd:'B/M/D',misc:'Misc.'};
let IDXV='a',IDXX=false;/* the Kent & Variants view is the default; until a view is chosen, a search looks through All Names so no one is hidden */
function renderIdx(){const q=(document.getElementById('idxq').value||'').trim().toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  const norm=t=>t.toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ');
  const vsel=q&&!IDXX?'a':IDXV;
  document.querySelectorAll('#idxviews button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vsel?'true':'false'));
  const es=IDX.filter(e=>(vsel==='a'||e.vw===vsel)).filter(e=>!q||q.split(' ').every(w=>norm(e.label+' '+[...e.sp].join(' ')+' '+(e.rq||[]).map(x=>x.s).join(' ')+' '+e.refs.map(r=>r.fs||'').join(' ')).includes(w)));/* spellings as written (Kint, Kindt, Kintt) are searchable too */
  /* Phase 6.2: the overall counts are not shown; they stay on #idxlist (data-entries, data-references) for checking */
  const il=document.getElementById('idxlist');il.dataset.entries=IDX.length;il.dataset.references=IDX.reduce((n,e)=>n+e.refs.length,0);
  document.getElementById('idxn').textContent=q?(es.length===1?'1 name entry matches':es.length+' name entries match'):'';
  /* book-style index: entries under their given name's first letter, with an A-Z bar; "Record dates" are
     the earliest and latest dated records naming the entry (not a lifespan); the count is unique records */
  /* headings and the A-Z bar: surname initials in All Names and Other Surnames; in Kent & Variants the given name's initial within each surname (Michelle, 18 Dec 2026). Unknown surnames have their own "!" heading. */
  const letter=e=>e.sg===1?'!':(((vsel==='k'?e.giv:e.sur).match(/[A-Za-z]/)||['#'])[0]).toUpperCase();
  /* the name is shown in bold as a display rule (no asterisks are stored or shown); only the personal name is bold */
  const nm=e=>tipEsc(e.label);
  const SNW={e:'supplied editorially',q:'probable but uncertain',u:'unknown or not established'};
  /* one line per record: two records with the same wording each keep their own line (Name Index review, 13 Dec 2026) */
  const uniq=refs=>{const seen=new Set();return refs.filter(r=>{const k=r.uk||r.rid||(r.k+'|'+r.t);if(seen.has(k))return false;seen.add(k);return true})};
  const PART={neighbour:'Neighbour',former:'Former owner',witness:'Witness',named:'Named only',allottee:'Allottee',lotholder:'Former lot holder',devisee:'Devisee or legatee',heir:'Heir',executor:'Executor',administrator:'Administrator',chainbearer:'Chain bearer',remainderman:'Remainderman'};
  /* after the record's own words: the words a name row quotes, and a line that comes from another source, never shown as the record's wording */
  const exHtml=r=>(r.ss?` <span class="irq irqs"><b>Secondary source</b> (${tipEsc(r.ss.k)})${r.ss.n?': '+tipEsc(r.ss.n):''}</span>`:'')+(r.sn?` <span class="irq irqs"><b>Surname ${SNW[r.sn.st]}</b>${r.sn.k?' ('+tipEsc(r.sn.k)+')':''}${r.sn.b?': '+tipEsc(r.sn.b)+' ':''}${r.sn.u?`<a href="${tipEsc(r.sn.u)}" rel="noopener">source</a>`:''}</span>`:'')+(r.fo?` <span class="irw">From another record, not this deed: ${tipEsc(r.fo)}</span>`:'')+(r.q?` <span class="irw">Record’s words: “${tipEsc(r.q)}”</span>`:'')+(r.basis==='other'?` <span class="irq irqs"><b>Research reference</b>${r.src&&r.src.k?' ('+tipEsc(r.src.k)+')':''}: ${r.src&&r.src.c?tipEsc(r.src.c)+'. ':''}${r.src&&r.src.n?tipEsc(r.src.n)+' ':''}${r.src&&r.src.u?`<a href="${tipEsc(r.src.u)}" rel="noopener">source</a>`:''}</span>`:'')
  let cur='',kSur='';const used=new Set();
  /* Found in record text (Michelle, 15 Dec 2026, option A): when a search finds no name heading but its words are in the record
     text of index lines, those lines are listed, under their own heading; names searches are unchanged */
  const esS=new Set(es),tx=q&&!es.length?IDX.filter(e=>!esS.has(e)&&(vsel==='a'||e.vw===vsel)).map(e=>[e,uniq(e.refs).filter(r=>{const t=norm(r.x||r.t||'');return q.split(' ').every(w=>t.includes(w))})]).filter(z=>z[1].length):[];
  const li=r=>{const tc=r.tab==='deeds'?'land':r.tab==='rat'?'tax':r.tab;const pl=[r.pl?tipEsc(r.pl):'',r.so&&r.so!==r.pl?'<i>'+tipEsc(r.so)+'</i>':''].filter(Boolean);
    return `<li><b class="ird">${tipEsc(r.dt||'Undated')}</b><span class="irb"><span class="ir1"><span class="tbg irt" style="--tc:var(--c-${tc})">${IDXTY[r.tab]||'Misc'}</span> ${r.role?`<span class="irr">${PART[r.role]}:</span> `:''}${r.fs?`<span class="irw">Written: ${tipEsc(r.fs)}.</span> `:''}<span class="irx">${tipEsc(r.x||cut(r.t))}</span>${exHtml(r)}</span>${pl.length?`<span class="ir2">${pl.join(' &middot; ')}</span>`:''}</span><button type="button" class="go" data-tab="${r.tab}" data-a="${r.a||''}" data-rid="${r.rid||''}" aria-label="Open this record">Open record</button></li>`};
  /* one entry; "only" = the lines found by a record-text search (Found in record text: no letter heading, no references) */
  const ent=(e,only)=>{const ys=(only||e.refs).map(r=>r.y).filter(Boolean),vs=[...e.sp],wr=e.sn?[]:vs.filter(x=>x!=='Kent'&&x!=='surname not given'),nos=!e.unc&&!e.sn&&(vs.length===1&&vs[0]==='surname not given'||!vs.length);
    const refs=uniq(only||e.refs).sort((a,b)=>(a.y||9999)-(b.y||9999));const L=letter(e);let head='';
    const gk=vsel==='k'?e.sur+'|'+L:L;if(!only&&gk!==cur){cur=gk;const first=!used.has(L);used.add(L);if(vsel==='k'&&!kSur)kSur=e.sur;const ht=vsel==='k'&&e.sur!==kSur?tipEsc(e.sur)+': '+L:L,hid=first?` id="idx-L-${L}"`:'';head=L==='!'?`<h4 class="idxL idxU" id="idx-L-unk" tabindex="-1" aria-level="3">Surname unknown or not established</h4><p class="zhint idxUn">Names written with no surname, or whose surname could not be established. They are listed by given name.</p>`:L==='?'?`<h4 class="idxL idxU" id="idx-L-unc" tabindex="-1" aria-level="3">Uncertain readings</h4><p class="zhint idxUn">Names whose surname or given name could not be read with certainty, shown exactly as written. They may or may not be Kents.</p>`:`<h4 class="idxL"${hid} tabindex="-1" aria-level="3">${ht}</h4>`}
    const yr=ys.length?Math.min(...ys)+(Math.max(...ys)>Math.min(...ys)?'–'+Math.max(...ys):''):'';
    /* maiden-surname research references: shown once under the heading (Michelle, 13 Dec 2026); when one covers only some of
       the entry's records, it names their dates and those lines carry a short pointer */
    const rqPart=new Set(),rqHtml=(only?[]:e.rq||[]).map(q=>{const on=refs.filter(r=>IDX.rqOf(e,r)===q),all=on.length===refs.length;if(!all)rqPart.add(q);
      const n=on.length>1?q.n.replace(/this record/g,'these records'):q.n;
      return `<p class="irq irqh"><b>Research reference</b> (${q.k}): maiden surname ${tipEsc(q.s)}${all?'':', for '+(on.length===1?'the record':'the records')+' dated '+on.map(r=>tipEsc(r.dt||'n.d.')).join('; ')}. ${tipEsc(n)}</p>`}).join('');
    if(only)return `<details${tx.length<4?' open':''}><summary><span class="in">${nm(e)}</span><span class="im">search words found in ${refs.length} ${refs.length===1?'record':'records'}</span></summary><ul class="irl">${refs.map(li).join('')}</ul></details>`;
    return head+`<details${q&&es.length<4?' open':''}><summary><span class="in">${nm(e)}</span><span class="im">${e.rq&&e.rq.length?'research reference '+e.rq.map(x=>x.s).join(', ')+' &middot; ':''}${nos?'surname not written &middot; ':wr.length?'also written '+wr.join(', ')+' &middot; ':''}${refs.length} ${refs.length===1?'record':'records'}${yr?(refs.length===1?' dated ':', dated ')+yr:''}</span></summary>${rqHtml}<ul class="irl">${refs.map(r=>{const tc=r.tab==='deeds'?'land':r.tab==='rat'?'tax':r.tab;const pl=[r.pl?tipEsc(r.pl):'',r.so&&r.so!==r.pl?'<i>'+tipEsc(r.so)+'</i>':''].filter(Boolean);
      return `<li><b class="ird">${tipEsc(r.dt||'Undated')}</b><span class="irb"><span class="ir1"><span class="tbg irt" style="--tc:var(--c-${tc})">${IDXTY[r.tab]||'Misc'}</span> ${r.role?`<span class="irr">${PART[r.role]}:</span> `:''}${r.fs?`<span class="irw">Written: ${tipEsc(r.fs)}.</span> `:''}<span class="irx">${tipEsc(r.x||cut(r.t))}</span>${exHtml(r)}</span>${pl.length?`<span class="ir2">${pl.join(' &middot; ')}</span>`:''}${(q=>q&&rqPart.has(q)?`<span class="irq irqs">Research reference above: maiden surname ${tipEsc(q.s)}</span>`:'')(IDX.rqOf(e,r))}</span><button type="button" class="go" data-tab="${r.tab}" data-a="${r.a||''}" data-rid="${r.rid||''}" aria-label="Open this record">Open record</button></li>`}).join('')}</ul></details>`};
  const html=es.map(e=>ent(e)).join('');
  const txHtml=tx.length?`<h4 class="idxL idxT" id="idx-txt" tabindex="-1" aria-level="3">Found in record text</h4><p class="zhint idxUn">The search words are not in these names, but they appear in the text of these records. They are listed under the name the record is indexed by; no other connection is implied.</p>`+tx.map(([e,rs])=>ent(e,rs)).join(''):'';
  if(q&&tx.length){const nr=new Set(tx.flatMap(z=>z[1].map(r=>r.rid||r.t))).size;document.getElementById('idxn').textContent='No name entries match · found in the text of '+nr+(nr===1?' record':' records')}
  document.getElementById('idxlist').innerHTML=es.length||tx.length?html+txHtml:'<p class="zhint">No name entries match.</p>';
  const sp0=document.getElementById('idxspace');if(sp0)sp0.style.height='0px';
  const az=document.getElementById('azbar');if(az)az.setAttribute('aria-label',vsel==='k'?'Given names A to Z':'Surnames A to Z');if(az)az.innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>used.has(c)?`<a href="#idx-L-${c}">${c}</a>`:`<span aria-hidden="true">${c}</span>`).join('')+(used.has('!')?'<a href="#idx-L-unk" class="azu" aria-label="Surname unknown or not established">–</a>':'')+(used.has('?')?'<a href="#idx-L-unc" class="azu" aria-label="Uncertain readings">?</a>':'')}
document.getElementById('idxq').addEventListener('input',renderIdx);
/* three views of the same index: All Names, Kent & Variants (the default), Other Surnames */
const idxViews=document.getElementById('idxviews');
if(idxViews){const nv={a:IDX.length,k:IDX.filter(e=>e.vw==='k').length,o:IDX.filter(e=>e.vw==='o').length};
  idxViews.querySelectorAll('button').forEach(b=>{b.querySelector('.n').textContent=nv[b.dataset.v]});
  const setV=v=>{IDXV=v;IDXX=true;idxViews.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false'));renderIdx()};
  idxViews.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(b)setV(b.dataset.v)});IDXV='k';idxViews.querySelector('[data-v=k]').setAttribute('aria-pressed','true')}
document.getElementById('idxopen').onclick=()=>document.querySelectorAll('#idxlist details').forEach(d=>d.open=true);
document.getElementById('idxclose').onclick=()=>document.querySelectorAll('#idxlist details').forEach(d=>d.open=false);
document.getElementById('idxlist').addEventListener('click',e=>{const b=e.target.closest('button.go');if(!b)return;showTab(b.dataset.tab);const t=(b.dataset.a&&document.getElementById(b.dataset.a))||document.getElementById('records');t.scrollIntoView({behavior:'smooth',block:'start'})});
renderIdx();
/* Phase 6.2: a letter jumps straight to its section (no smooth scrolling through the names in between) */
/* Phase 6.3: page scrolling is no longer smooth (index.html), so these jumps are immediate in every browser */
const jumpTo=t=>{const y=Math.max(0,t.getBoundingClientRect().top+window.pageYOffset-12),de=document.documentElement;
  /* near the end of the list there is not enough page below a letter to bring it to the top: add just enough space */
  let sp=document.getElementById('idxspace');if(!sp){sp=document.createElement('div');sp.id='idxspace';sp.setAttribute('aria-hidden','true');document.getElementById('idx-all').appendChild(sp)}
  sp.style.height='0px';const short=y-(de.scrollHeight-window.innerHeight);if(short>0)sp.style.height=Math.ceil(short)+'px';window.scrollTo(0,y)};
document.getElementById('azbar').addEventListener('click',e=>{const a=e.target.closest('a[href^="#idx-L-"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;
  e.preventDefault();jumpTo(t);if(!e.detail)t.focus({preventScroll:true});try{history.replaceState(history.state,'',a.getAttribute('href'))}catch(_){}});
/* Phase 6.2: Back to Top, on every page once the reader has scrolled down. It only scrolls: searches, filters
   and open entries stay as they are. Focus goes to the page title so keyboard users start again at the top. */
/* Phase 6.5: works whichever element scrolls the page. Inside a host frame (such as the Claude preview
   viewer) the page may scroll in the window, the html or body element, or another scroll box, so the
   button watches all of them (scroll events are caught on the way down) and a 320px marker at the top of the
   page tells it, from the reader's own screen, when the top is out of view. */
(()=>{const b=document.createElement('button');b.type='button';b.className='totop';b.id='totop';b.hidden=true;b.title='Back to top';
  b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="vh">Back to top</span>';
  document.body.appendChild(b);
  const top0=document.createElement('div');top0.id='pagetop';top0.setAttribute('aria-hidden','true');document.body.insertBefore(top0,document.body.firstChild);
  const de=document.documentElement,bd=document.body,boxes=new Set();let tk=0,offTop=false;
  const pos=()=>{let y=Math.max(window.pageYOffset||0,de.scrollTop||0,bd.scrollTop||0);boxes.forEach(x=>{if(x.isConnected)y=Math.max(y,x.scrollTop)});return y};
  const upd=()=>{tk=0;b.hidden=!(offTop||pos()>=320)};
  document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.nodeType===1&&t!==de&&t!==bd&&t.scrollHeight>t.clientHeight+400&&!t.closest('#map,.fp-col,.pop,.rdlg'))boxes.add(t);if(!tk)tk=requestAnimationFrame(upd)},{passive:true,capture:true});
  window.addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(upd)},{passive:true});
  window.addEventListener('resize',()=>{if(!tk)tk=requestAnimationFrame(upd)});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{es.forEach(x=>{offTop=!x.isIntersecting&&x.boundingClientRect.bottom<=0});upd()}).observe(top0);
  upd();
  b.addEventListener('click',e=>{try{window.scrollTo(0,0)}catch(_){}de.scrollTop=0;bd.scrollTop=0;boxes.forEach(x=>{x.scrollTop=0});
    try{top0.scrollIntoView({block:'start'})}catch(_){}
    if(!e.detail){const t=document.querySelector('h1');if(t){if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}}else b.blur();
    offTop=false;upd()})})();
/* Phase 6.3: a mouse or touch click on a name (or project) heading leaves no focus outline; the keyboard keeps it */
document.getElementById('names').addEventListener('click',e=>{const s=e.target.closest('summary');if(s&&e.detail)s.blur()});
/* ---- Resolved individuals & family groups: curated from the compiler's research notes (not generated) ---- */
/* data: served by /data.js */
function renderProfiles(){const B={pv:'Proven',pb:'Probable',pp:'Proposed',hy:'Hypothesis'};
  document.getElementById('resgrp').innerHTML=PROF.map((g,i)=>`<details class="rg"${i===0?' open':''}><summary><span>${g.t}</span></summary><div class="rgb"><p>${g.intro}</p><ul>${g.m.map(x=>`<li><b>${x[0]}</b> <span class="cfb ${x[1]}">${B[x[1]]}</span> ${x[2]}</li>`).join('')}</ul><div class="rgf">${g.maps.map(p=>`<button type="button" class="chip resmap" data-tf="${p[1]}">Show on map: ${p[0]}</button>`).join('')}<button type="button" class="chip resfind" data-q="${g.q}">Find &ldquo;${g.q}&rdquo; in the index</button></div><p class="rgs">${g.src}</p></div></details>`).join('')}
renderProfiles();
document.getElementById('resgrp').addEventListener('click',e=>{const m=e.target.closest('button.resmap'),f=e.target.closest('button.resfind');
  if(m){if(typeof tfGo==='function')tfGo(m.dataset.tf);const mp=document.getElementById('map');if(mp)window.scrollTo({top:mp.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'})}
  if(f){const q=document.getElementById('idxq');q.value=f.dataset.q;renderIdx();document.getElementById('idx-all').scrollIntoView({behavior:'smooth',block:'start'})}});

/* Map Layers is one of the Map settings bars below the map: it starts closed, like the mockup */
(()=>{const q=document.getElementById('quick');let seen=false;try{seen=localStorage.getItem('kentmap-quick')==='closed'}catch(e){}
  if(seen||window.innerWidth<=760)q.open=false;
  q.addEventListener('toggle',()=>{try{localStorage.setItem('kentmap-quick',q.open?'open':'closed')}catch(e){}})})();
/* ---- Township focus: zoom to an old township (as the records name it) and list the records that name it ---- */
/* data: served by /data.js */
const TFK=Object.keys(TF);let tfCur='';
const tfLL=k=>{const t=TF[k];if(t.off)return null;if(t.ll)return t.ll;const w=t.lab&&TWPL.find(x=>x[2]===t.lab);if(w)return[w[0],w[1]];if(t.tg&&TGP[t.tg[0]])return[TGP[t.tg[0]][1],TGP[t.tg[0]][2]];const rs=R.filter(r=>(t.pl||'').includes(r.k));return rs.length?[rs.reduce((a,r)=>a+r.lat,0)/rs.length,rs.reduce((a,r)=>a+r.lon,0)/rs.length]:null};
const tfYr=y=>(showUnd&&y===0)||(y>=y0&&y<=y1);
function tfData(k,allYears){const t=TF[k],o={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]};const yr=allYears?(()=>true):tfYr;
  const ids=(t.tg||[]).flatMap(g=>TG[g].ids);
  D.forEach((d,ix)=>{if(ids.includes(d[0])&&yr(d[1]))o.deeds.push([d[1],`<b>${d[1]}</b>, ${tipEsc(d[2])}: ${endDot(tipEsc(d[3])+(d[4]?' ('+tipEsc(d[4])+' ac)':''))} <span class="im">${tipEsc(PL[d[0]][0])}</span>${yLink(d[5])}`,RID.D[ix]])});
  R.forEach(r=>{if(!(t.pl||'').includes(r.k))return;r.items.forEach((i,ii)=>{if(!allYears&&!inYr(i))return;const c=isRatItem(i)?'rat':isCourt(i)?'court':isMisc(i)?(isBMD(i)?'bmd':'misc'):'deeds';
    o[c].push([yrsOf(i)[0]||0,`<b>Place ${r.k}</b> (${r.t}): ${i}`,(RID.M[r.k]||[])[ii]])})});
  RATS.forEach((r,ix)=>{if((t.rat||[]).includes(r[5])&&(allYears||(showUnd&&r[1]===0)||(r[1]<=y1&&(r[4]||r[1])>=y0)))o.rat.push([r[1],`<b>${r[1]||'n.d.'}${r[4]?'–'+r[4]:''}</b> ${tipEsc(r[0])}: ${r[2]}${r[3]?' <span class="im">'+tipEsc(r[3])+'</span>':''}${yLink(r[7])}`,RID.A[ix]])});
  TLR.forEach((r,ix)=>{if(!((t.rat||[]).includes(r[12])||(t.tn&&!r[12]&&t.tn.test(r[4]))))return;if(!yr(r[6]))return;
    (o[r[0]]||o.misc).push([r[6],`<b>${tipEsc(r[5])}</b> ${tipEsc(r[7]+' '+r[8])}: ${endDot(tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''))} <span class="im">${tipEsc(r[11])}</span>${r[10]?' <a href="'+r[10]+'" target="_blank" rel="noopener">'+(/library\/books/.test(r[10])?'book':'image')+'</a>':''}`,RID.T[ix]])});
  Object.values(o).forEach(a=>a.sort((x,y)=>(x[0]||9999)-(y[0]||9999)));return o}
/* data: served by /data.js */
/* Phase 5: the badge shows the agreed category name (data-l, drawn by CSS); the stored short label stays
   in the text, which the record extractor reads, so no record or section name changes. */
const TYSTD={deeds:'Land',rat:'Tax ratables and lists',cen:'Census',mil:'Military',court:'Court',bmd:'Births, marriages, deaths',misc:'Miscellaneous'};
const tbg=q=>`<span class="tbg" data-l="${q==='bmd'?'B/M/D':q==='rat'?'Tax List':TYSTD[q]||'Miscellaneous'}" title="${TYSTD[q]||'Miscellaneous'}" style="--tc:var(--c-${(TFT.find(x=>x[0]===q)||TFT[6])[3]})"><span class="tbo" aria-hidden="true">${TFLAB[q]||'Misc'}</span></span>`;
function chronoRows(o){const a=[];TFT.forEach(([q,,on])=>{if(on())(o[q]||[]).forEach(x=>a.push([x[0],q,x[1],x[2],x[3]]))});a.sort((p,q)=>(p[0]||9999)-(q[0]||9999));return a}
function chronoUL(o){const a=chronoRows(o);return a.length?`<ul class="chrono">${a.map(x=>`<li><span class="cy">${x[0]||'n.d.'}</span>${tbg(x[1])}<span class="ct">${x[2]}</span></li>`).join('')}</ul>`:''}
const TFT=[['deeds','Land',()=>landOn,'land'],['rat','Tax Ratables/Lists',()=>ratOn,'tax'],['cen','Census',()=>cenOn,'cen'],['mil','Military',()=>milOn,'mil'],['court','Court',()=>courtOn,'court'],['bmd','B/M/D Records',()=>bmdOn,'bmd'],['misc','Miscellaneous',()=>miscOn,'misc']];
function tfRender(){const out=document.getElementById('tfout');const _s=document.getElementById('tfsel');_s.value=tfCur;if(tfCur&&_s.value!==tfCur&&TF[tfCur]){const og=document.getElementById('tfother');if(og){og.insertAdjacentHTML('beforeend',`<option value="${tfCur}">${TF[tfCur].n}</option>`);_s.value=tfCur}}if(window.sideSync)sideSync();
  if(!tfCur){out.innerHTML='';return}
  if(tfCur.slice(0,2)==='c:'){const c=tfCur.slice(2),ks=TFK.filter(k=>TF[k].c===c||(({Passaic:['acquackanonk','saddle']})[c]||[]).includes(k)),o={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]},seen=new Set();
    const add=d=>Object.keys(o).forEach(q=>(d[q]||[]).forEach(x=>{if(!seen.has(x[1])){seen.add(x[1]);o[q].push(x)}}));
    ks.forEach(k=>add(tfData(k)));if(window.cmData)add(window.cmData(c));Object.values(o).forEach(a=>a.sort((x,y)=>(x[0]||9999)-(y[0]||9999)));
    const tot=TFT.reduce((n,[q,,on])=>n+(on()?o[q].length:0),0);
    out.innerHTML=`<h3>${c} County</h3><p class="zhint" style="margin:0 0 6px">All records for the county's townships plus records that name only the county: <b>${tot} ${tot===1?'record':'records'}</b> in the years and record types chosen in Filters, in order of year. These are AI-assisted transcriptions; check the original.</p>`+
      (chronoUL(o)||'<p class="zhint">No record names this county in the selected years.</p>');return}
  const t=TF[tfCur],o=tfData(tfCur),tot=TFT.reduce((n,[c,,on])=>n+(on()?o[c].length:0),0);
  out.innerHTML=`<h3>${t.n}</h3>${tfHist(tfCur)}<p class="zhint" style="margin:0 0 6px">${t.c} County${t.off?'. West of the map edge, so the map is not zoomed':''}. <b>${tot} ${tot===1?'record':'records'}</b> in the years and record types chosen in Filters, in order of year. Records that name only the county, or no place, are in the Records section below and not here. These are AI-assisted transcriptions; check the original.</p>`+
    (chronoUL(o)||'<p class="zhint">No record names this township in the selected years.</p>')}
function tfMark(){htMark();document.querySelectorAll('#map text.twplabel').forEach(n=>{const lb=(n.firstChild&&n.firstChild.nodeType===3?n.firstChild.textContent:n.textContent).trim().toLowerCase();const k=n.dataset.tf||TFK.find(q=>TF[q].lab&&TF[q].lab.toLowerCase()===lb);if(!k)return;n.classList.add('tfc');n.dataset.tf=k;n.classList.toggle('tfon',k===tfCur);if(!n.querySelector('title')){const ti=document.createElementNS(NS,'title');ti.textContent='Open the records for this township';n.appendChild(ti)}})}
/* Pompton and Roxbury (Michelle, 8 Dec 2026): historical townships with records filed under them (REC_TW, Records page
   headings) but no township marker (only these two were approved). Their names already drawn on the map (township names, from 250%) open a township
   pop-up with the same filters, record-type switches and counting as the other township pop-ups. Display only: no
   record, drawing or marker is added or changed. A record whose place as written does not say "Twp." or "Township" is
   flagged in the list, because its township is read from that place name. */
const HT_LAB=()=>['pompton','roxbury'].filter(k=>HIST_TW[k]&&!TF[k]&&Object.values(REC_TW).some(v=>v[0]===k));
/* Numbered circles for Pompton and Roxbury (Michelle, 8 Dec 2026), placed as other township circles without a
   place group are: under the township's own name on the map (the circle stands 17 units below the name point).
   Roxbury: its name point on the historical map (TWPL); Pompton: its name point on the 1830 township layer (TWX.t),
   since the historical map has no Pompton township name. No new place is asserted. */
const htPos=k=>{const n=HIST_TW[k].n.replace(/ Twp\.$/,'');const w=TWPL.find(x=>x[2]===n);if(w)return[w[0],w[1],17];
  const t=typeof TWX!=='undefined'&&TWX.t.find(x=>x[2]===n&&(!x[3]||x[3]===n));return t?[t[0],t[1],17]:null};
function htData(k){const o={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]};
  TLR.forEach((r,ix)=>{const id=RID.T[ix];if(!REC_TW[id]||REC_TW[id][0]!==k||!tfYr(r[6]))return;
    const as=/\b(Twp\.?|Township)(?![a-z])/i.test(r[4]||'')?'':` <span class="twa">Township read from the place as written, &ldquo;${tipEsc(r[4]||'')}&rdquo;; the record does not say &ldquo;Twp.&rdquo;</span>`;
    (o[r[0]]||o.misc).push([r[6],`<b>${tipEsc(r[5])}</b> ${tipEsc(r[7]+' '+r[8])}: ${endDot(tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''))} <span class="im">${tipEsc(r[11])}</span>${r[10]?' <a href="'+r[10]+'" target="_blank" rel="noopener">'+(/library\/books/.test(r[10])?'book':'image')+'</a>':''}${as}`,id])});
  RATS.forEach((r,ix)=>{const id=RID.A[ix];if(!REC_TW[id]||REC_TW[id][0]!==k)return;if(!((showUnd&&r[1]===0)||(r[1]<=y1&&(r[4]||r[1])>=y0)))return;
    o.rat.push([r[1],`<b>${r[1]||'n.d.'}${r[4]?'–'+r[4]:''}</b> ${tipEsc(r[0])}: ${r[2]}${r[3]?' <span class="im">'+tipEsc(r[3])+'</span>':''}${yLink(r[7])}`,id])});
  Object.values(o).forEach(a=>a.sort((x,y)=>(x[0]||9999)-(y[0]||9999)));return o}
function htPop(k){tipHide();const t=HIST_TW[k],o=htData(k),on=TFT.filter(x=>x[2]()&&o[x[0]].length),tot=on.reduce((n,x)=>n+o[x[0]].length,0);
  popShow(t.n,`<p>${t.c} County. <b>${tot} ${tot===1?'record':'records'}</b> filed with this historical township in the years and record types chosen in Filters, in order of year. Township only: the circle is not a lot. AI-assisted transcriptions; check the original. Names are as written; one name may be several men.</p>`+
    (tot?chronoUL(o):'<p>None in the years and record types chosen in Filters.</p>'),null,null,on.flatMap(x=>o[x[0]].map(e=>e[2])).filter(Boolean));
  const go=document.getElementById('popgo'),pop=document.getElementById('pop');if(go&&pop){go.hidden=true;
    const mo=new MutationObserver(()=>{if(pop.hidden){go.hidden=false;mo.disconnect()}});mo.observe(pop,{attributes:true,attributeFilter:['hidden']})}}
function htMark(){const ks=HT_LAB();document.querySelectorAll('#map text.twplabel').forEach(n=>{if(n.dataset.tf&&!n.dataset.ht)return;
  const lb=(n.firstChild&&n.firstChild.nodeType===3?n.firstChild.textContent:n.textContent).trim().toLowerCase();
  const k=ks.find(q=>HIST_TW[q].n.replace(/ Twp\.$/,'').toLowerCase()===lb);if(!k)return;
  n.classList.add('tfc');n.dataset.ht=k;if(!n.querySelector('title')){const ti=document.createElementNS(NS,'title');ti.textContent='Open the records for this township';n.appendChild(ti)}})}
function tfGo(k,zoom){tfCur=k||'';
  if(tfCur.slice(0,2)==='c:'){{const cc=tfCur.slice(2);if(NYSET.includes(cc)&&!nyOn.has(cc)){nyOn.add(cc);buildCBtns();view='all';draw();renderList()}}if(zoom!==false&&window.CMLL&&CMLL[tfCur.slice(2)]){const c=tfCur.slice(2),ext=(({Bergen:[[40.78,-74.25],[41.13,-73.91]],Essex:[[40.70,-74.38],[40.91,-74.12]],Passaic:[[40.84,-74.50],[41.20,-74.11]],Morris:[[40.67,-74.79],[41.08,-74.27]],Union:[[40.60,-74.47],[40.77,-74.20]],Rockland:[[41.00,-74.25],[41.35,-73.88]],Orange:[[41.15,-74.76],[41.62,-73.95]],Putnam:[[41.32,-73.98],[41.53,-73.51]],Westchester:[[40.88,-73.98],[41.37,-73.48]],Bronx:[[40.79,-73.93],[40.92,-73.75]],'New York':[[40.70,-74.02],[40.88,-73.91]],Kings:[[40.57,-74.04],[40.74,-73.83]],Queens:[[40.54,-73.96],[40.80,-73.70]],Richmond:[[40.49,-74.26],[40.65,-74.05]],Nassau:[[40.54,-73.77],[40.90,-73.42]],Suffolk:[[40.60,-73.50],[41.10,-71.85]]})[c]||[]).map(p=>[Math.min(VIEWS.all.lat[1],Math.max(VIEWS.all.lat[0],p[0])),Math.min(VIEWS.all.lon[1],Math.max(VIEWS.all.lon[0],p[1]))]),pts=[CMLL[c].ll].concat(ext,TFK.filter(k=>TF[k].c===c||(({Passaic:['acquackanonk','saddle']})[c]||[]).includes(k)).map(tfLL).filter(Boolean));
      const inV=v=>{const{lat:a,lon:o}=VIEWS[v];return pts.every(p=>p[0]>=a[0]&&p[0]<=a[1]&&p[1]>=o[0]&&p[1]<=o[1])};if(view!=='all'){view='all';draw();renderList()}
      const xy=pts.map(p=>P(p[0],p[1])),xs=xy.map(q=>q[0]),ys=xy.map(q=>q[1]),{W,H}=VIEWS[view];
      const f=Math.min(.55,Math.max(.3,(ext.length?1.1:1.4)*Math.max((Math.max(...xs)-Math.min(...xs))/W,(Math.max(...ys)-Math.min(...ys))/H)));
      const bst=window.__ctyBoost||1;window.__ctyBoost=0;
      Z.zoomTo((Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2,f/bst,Z.detailPct())}
    tfMark();tfRender();return}
  {const t=TF[tfCur];if(t&&t.ny&&!nyOn.has(t.c)){nyOn.add(t.c);buildCBtns();view='all';draw();renderList()}}if(tfCur&&zoom!==false){const ll=tfLL(tfCur);if(ll){const fits=v=>{const{lat:a,lon:o}=VIEWS[v];return ll[0]>=a[0]+.02&&ll[0]<=a[1]-.02&&ll[1]>=o[0]+.02&&ll[1]<=o[1]-.02};const nv=['core','morris'].find(fits)||'all';
    if(nv!==view){view=nv;draw();renderList()}const[x,y]=P(ll[0],ll[1]);Z.zoomToPct(x,y,TWP_ZOOM)}
    /* a township or tract with no place of its own on the map (Horseneck Tract, Newtown): the county it is filed under, as a
       county click on the overview would show it; no position is implied (preview 9.65) */
    else{const t=TF[tfCur],p=t&&t.c&&typeof oftCtyPath==='function'&&oftCtyPath(t.c);let bb=null;try{bb=p&&p.getBBox()}catch(e){}
      if(bb&&bb.width>0){const b=Z.home(),f=Math.max(bb.width/b[2],bb.height/b[3])*1.15;Z.zoomToPct(bb.x+bb.width/2,bb.y+bb.height/2,Math.max(AUTOZ_MIN,Z.detailPct(),Math.min(600,100/f*OFT_CTY_ZOOM_BOOST)))}}}
  if(!tfCur&&zoom!==false){const NJX={Bergen:[[40.78,-74.25],[41.13,-73.91]],Essex:[[40.70,-74.38],[40.91,-74.12]],Passaic:[[40.84,-74.50],[41.20,-74.11]],Morris:[[40.67,-74.79],[41.08,-74.27]],Union:[[40.60,-74.47],[40.77,-74.20]],Sussex:[[41.09,-74.66],[41.14,-74.54]]},pts=MUN_ORDER.filter(c=>cActive(c)||nyOn.has(c)).flatMap(c=>NJX[c]||NYEXT[c]||[]);if(view!=='all'){view='all';draw();renderList()}/* Entire map: the whole-region overview (pts kept for reference) */void pts;Z.reset()}
  tfMark();tfRender()}
(()=>{const sel=document.getElementById('tfsel'),PSC={acquackanonk:'(then Essex Co.)',saddle:'(part; Bergen Co.)'};
  /* grouped: entire map; NJ counties; NJ townships with records, by county; NY counties (their towns have no records yet, so are left out) */
  const NJC=['Essex','Morris','Passaic','Bergen','Union','Sussex'],NYC=['Rockland','Orange','Putnam','Westchester','Bronx','New York','Kings','Queens','Richmond','Nassau','Suffolk'];
  const cnt=k=>Object.values(tfData(k,true)).reduce((a,b)=>a+b.length,0);
  let h='<optgroup label="Entire map"><option value="">Currently Entire Map</option></optgroup>';
  h+='<optgroup label="New Jersey — Counties">'+NJC.map(c=>`<option value="c:${c}">${c} County</option>`).join('')+'</optgroup>';
  NJC.forEach(c=>{const ks=TFK.filter(k=>!TF[k].ny&&(TF[k].c===c||(c==='Passaic'&&PSC[k]))).map(k=>[k,cnt(k)]).filter(x=>x[1]>0);
    if(ks.length)h+=`<optgroup label="New Jersey — ${c} County townships">`+ks.map(([k,n])=>`<option value="${k}">${TF[k].n.replace(/ Twp\.| Township/g,'')} ${c==='Passaic'?PSC[k]+' ':''}(${n})</option>`).join('')+'</optgroup>'});
  h+='<optgroup label="New York — Counties">'+NYC.map(c=>{const n=nyCount(c);return `<option value="c:${c}">${c} County, N.Y.${({Rockland:' (then Orange Co.)',Putnam:' (then Dutchess Co.)'}[c]||'')} ${n?'('+n+')':'(no records yet)'}</option>`}).join('')+'</optgroup>';
  setTimeout(()=>{try{buildCBtns()}catch(e){}},0);
  h+='<optgroup label="Other" id="tfother"></optgroup>';
  sel.innerHTML=h;document.getElementById('tfgo').onclick=()=>tfGo(sel.value);sel.onchange=()=>tfGo(sel.value);
  const step=d=>{const L=[...new Set([...sel.querySelectorAll('option')].map(o=>o.value).filter(v=>v&&v.slice(0,2)!=='c:'))],i=L.indexOf(tfCur);tfGo(L[(i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length)])};
  document.getElementById('tfclose').onclick=()=>tfGo('');document.getElementById('tfprev').onclick=()=>step(-1);document.getElementById('tfnext').onclick=()=>step(1);
  /* Phase 8 (decision A, 4 Dec): a township name opens the same records pop-up as its marker, wherever the
     name sits; the pop-up's "Zoom to this township" button still zooms and lists the records below the map */
  svg.addEventListener('click',e=>{const n=e.target.closest&&e.target.closest('text.twplabel.tfc');if(n&&TF[n.dataset.tf])tmPop(n.dataset.tf);else if(n&&n.dataset.ht&&HIST_TW[n.dataset.ht])htPop(n.dataset.ht)});
  document.getElementById('tfout').addEventListener('click',e=>{const b=e.target.closest('button.go');if(!b)return;e.preventDefault();showTab(b.dataset.tab);document.getElementById('records').scrollIntoView({behavior:'smooth',block:'start'})});

  /* one marker per township: count of records naming it, coloured dots for the kinds of record, pop-up with all of them */
  const tmPos=k=>{const t=TF[k];if(t.off)return null;if(t.tg&&TGP[t.tg[0]])return[TGP[t.tg[0]][1],TGP[t.tg[0]][2],0];if(RPOS[k])return[RPOS[k].ll[0],RPOS[k].ll[1],0];const w=t.lab&&TWPL.find(x=>x[2]===t.lab);if(w)return[w[0],w[1],17];return t.ll?[t.ll[0],t.ll[1],0]:null};
  const tmCty=k=>[TF[k].c].concat({newprov:['Union'],westfield:['Union'],springfield:['Union'],acquackanonk:['Passaic'],saddle:['Passaic']}[k]||[]).some(c=>cActive(c)||(typeof nyOn!=='undefined'&&nyOn.has(c)));
  const tmShort=k=>TF[k].n.replace(' and the Horseneck Tract','').replace(' and Morristown','').replace(' Twp.','').replace(' (Hardiston)','');
  /* preview 9.68 (Michelle, 18 Dec 2026 23:08 UTC): a township's count circle below 500% zooms in and centres on the township, as
   choosing it in Location does (records listed below the map); from 500% it opens the records window */
  function tmCirc(k){if(oftZoomPct()<CIRC_POP_PCT-.5){tipHide();const s=document.getElementById('tfsel');if(s&&[...s.options].some(o=>o.value===k)){s.value=k;s.dispatchEvent(new Event('change'))}else tfGo(k);return}tmPop(k)}
  function tmPop(k){tipHide();const t=TF[k],o=tfData(k),on=TFT.filter(x=>x[2]()&&o[x[0]].length&&!(x[0]==='rat'&&taxSq(k))),tot=on.reduce((n,x)=>n+o[x[0]].length,0);
    if(taxSq(k))o.rat=[];
    popShow(t.n,`<p>${t.c} County. <b>${tot} ${tot===1?'record':'records'}</b> name this township in the years and record types chosen in Filters, in order of year. Township only: the marker is not a lot. AI-assisted transcriptions; check the original. Names are as written; one name may be several men.</p>`+
      chronoUL(o),
      ()=>{tfGo(k);document.getElementById('tfsec').scrollIntoView({behavior:'smooth',block:'nearest'})},'Zoom to this township',on.flatMap(x=>o[x[0]].map(e=>e[2])).filter(Boolean))}
  function drawTM(){const{W,H}=VIEWS[view];
    TFK.forEach(k=>{const q=tmPos(k);if(!q||!tmCty(k))return;let[x,y]=P(q[0],q[1]);y+=q[2];if(k==='hanover'){x-=34;y-=26}if(x<14||x>W-14||y<14||y>H-14)return;
      const o=tfData(k),on=TFT.filter(z=>z[2]()&&o[z[0]].length&&!(z[0]==='rat'&&taxSq(k))),tot=on.reduce((n,z)=>n+o[z[0]].length,0);if(!tot)return;
      const early=on.reduce((n,z)=>n+o[z[0]].filter(x=>x[0]&&x[0]<=EARLY_MAX).length,0);
      const g=el('g',{class:'mk tm'+(k===tfCur?' on':''),'data-mk':'t:'+k,tabindex:0,role:'button','aria-label':`${TF[k].n}: ${tot} ${tot===1?'record':'records'}${earlyLyr&&early?`, ${early} through ${EARLY_MAX}`:''}. Open the list.`});
      if(earlyLyr&&early)el('circle',{class:'early',cx:x,cy:y,r:(tot>99?14:12)+4.5},g);
      el('circle',{class:'c',cx:x,cy:y,r:tot>99?14:12},g);const n=el('text',{class:'n',x,y:y+3.7,'text-anchor':'middle'},g);n.textContent=tot;el('circle',{class:'hit',cx:x,cy:y,r:17},g);
      
      g.addEventListener('click',()=>tmCirc(k));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tmCirc(k)}});
      tipHook(g,()=>`<div class="th"><span>${tipEsc(TF[k].n)}</span></div><div class="tb">${tot} ${tot===1?'record':'records'} · township only${earlyLyr&&early?` · ${early} through ${EARLY_MAX}`:''}</div><ul style="list-style:none;padding-left:0">${on.map(z=>`<li><i class="cdot" style="background:var(--c-${z[3]})"></i>${z[1]}: ${o[z[0]].length}</li>`).join('')}</ul><div class="tm">${oftZoomPct()<CIRC_POP_PCT-.5?'Click to zoom in to it.':'Click for a window listing them all.'}</div>`);
      if(showLbl&&!q[2]&&!TF[k].ny){const left=x>W-150;const tl=lnk(txt(x+(left?-18:18),y+4,tmShort(k),'placelabel',left?'end':'start'),()=>tmPop(k),'Open the records for this township');
        /* remember the circle this name belongs to, so the declutter pass can draw a leader
           line back to it if the name has to move to stay clear of a marker */
        tl.dataset.tx=x;tl.dataset.ty=y;tl.dataset.tf=k}});
    /* Pompton and Roxbury: the same circle, count, halo, hover box and keys, opening their township pop-up */
    HT_LAB().forEach(k=>{const q=htPos(k);if(!q||!cActive(HIST_TW[k].c))return;let[x,y]=P(q[0],q[1]);y+=q[2];if(x<14||x>W-14||y<14||y>H-14)return;
      const o=htData(k),on=TFT.filter(z=>z[2]()&&o[z[0]].length),tot=on.reduce((n,z)=>n+o[z[0]].length,0);if(!tot)return;
      const early=on.reduce((n,z)=>n+o[z[0]].filter(x=>x[0]&&x[0]<=EARLY_MAX).length,0),nm=HIST_TW[k].n;
      const g=el('g',{class:'mk tm','data-mk':'h:'+k,tabindex:0,role:'button','aria-label':`${nm}: ${tot} ${tot===1?'record':'records'}${earlyLyr&&early?`, ${early} through ${EARLY_MAX}`:''}. Open the list.`});
      if(earlyLyr&&early)el('circle',{class:'early',cx:x,cy:y,r:(tot>99?14:12)+4.5},g);
      el('circle',{class:'c',cx:x,cy:y,r:tot>99?14:12},g);const n=el('text',{class:'n',x,y:y+3.7,'text-anchor':'middle'},g);n.textContent=tot;el('circle',{class:'hit',cx:x,cy:y,r:17},g);
      g.addEventListener('click',()=>htPop(k));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();htPop(k)}});
      tipHook(g,()=>`<div class="th"><span>${tipEsc(nm)}</span></div><div class="tb">${tot} ${tot===1?'record':'records'} · township only${earlyLyr&&early?` · ${early} through ${EARLY_MAX}`:''}</div><ul style="list-style:none;padding-left:0">${on.map(z=>`<li><i class="cdot" style="background:var(--c-${z[3]})"></i>${z[1]}: ${o[z[0]].length}</li>`).join('')}</ul><div class="tm">Click for a window listing them all.</div>`)})}
  document.getElementById('popb').addEventListener('click',e=>{const b=e.target.closest('button.go');if(!b)return;e.preventDefault();popHide();showTab(b.dataset.tab==='deeds'?'deeds':b.dataset.tab);document.getElementById('records').scrollIntoView({behavior:'smooth',block:'start'})});
  /* one square marker per county for records that name only the county, or no place */
  const CM={Essex:{n:'Essex County',ll:[40.806,-74.290]},Morris:{n:'Morris County',ll:[40.930,-74.345]},Bergen:{n:'Bergen County',ll:[40.955,-74.112]},Sussex:{n:'Sussex County',ll:[41.105,-74.630]},Passaic:{n:'Passaic County',ll:[40.945,-74.215]},Union:{n:'Union County',ll:[40.672,-74.385]},Rockland:{n:'Rockland County, N.Y.',ll:[41.150,-74.020]},Orange:{n:'Orange County, N.Y.',ll:[41.400,-74.310]},Putnam:{n:'Putnam County, N.Y.',ll:[41.430,-73.750]},Westchester:{n:'Westchester County, N.Y.',ll:[41.120,-73.780]},Bronx:{n:'Bronx County, N.Y.',ll:[40.850,-73.860]},'New York':{n:'New York County, N.Y.',ll:[40.780,-73.965]},Kings:{n:'Kings County, N.Y.',ll:[40.650,-73.950]},Queens:{n:'Queens County, N.Y.',ll:[40.710,-73.820]},Richmond:{n:'Richmond County, N.Y.',ll:[40.580,-74.150]},Nassau:{n:'Nassau County, N.Y.',ll:[40.730,-73.590]},Suffolk:{n:'Suffolk County, N.Y.',ll:[40.850,-73.450]}};
  /* A township the site cannot list (switched off, New York, or no modern municipality drawn) does
     not hide a record: it is listed with its county instead, with the township as its place. */
  const tfHas=r=>TFK.some(k=>{const t=TF[k];return tfReach(k)&&((t.rat||[]).includes(r[12])||(t.tn&&!r[12]&&t.tn.test(r[4])))});
  function cmData(c){const o={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]};
    /* The 4th element carries display-only fields for the Compact/Expanded tables. The 2nd
       element stays byte-identical, because that is the text the importer stores. Where a
       source has no structured name (the unplaced prose entries), nm is left empty and the
       original entry is shown as written; no name is inferred from it. */
    TLR.forEach((r,ix)=>{if(r[13]!==c||tfHas(r)||!tfYr(r[6]))return;(o[r[0]]||o.misc).push([r[6],`<b>${tipEsc(r[5])}</b> ${tipEsc(r[7]+' '+r[8])}${r[4]?' ('+tipEsc(r[4])+')':''}: ${endDot(tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''))} <span class="im">${tipEsc(r[11])}</span>${r[10]?' <a href="'+r[10]+'" target="_blank" rel="noopener">'+(/library\/books/.test(r[10])?'book':'image')+'</a>':''}`,sids().T[ix],
      {nm:tipEsc((r[7]+' '+r[8]).trim()),ti:tipEsc(r[2]),ds:endDot(tipEsc(r[9]||r[2]||'')),dt:tipEsc(r[5]||''),ct:tipEsc(r[11]||''),ur:r[10]||'',pl:tipEsc(r[4]||'')}])});
    RATS.forEach((r,ix)=>{if(((c==='Essex'&&r[5]==='essexnos')||ratCty(r[5])===c)&&((showUnd&&r[1]===0)||(r[1]<=y1&&(r[4]||r[1])>=y0))){const tw=r[5]==='essexnos'?'':ratTwN(r[5]);o.rat.push([r[1],`<b>${r[1]||'n.d.'}</b> ${tipEsc(r[0])}${tw?' ('+tipEsc(tw)+')':''}: ${r[2]}${yLink(r[7])}`,sids().A[ix],
      {nm:tipEsc(r[0]),ti:'',ds:r[2]||'',dt:String(r[1]||'n.d.'),ct:r[6]?tipEsc(r[6]):'',ur:r[7]||'',pl:tipEsc(tw)}])}});
    D.forEach((x,ix)=>{if(D_CTY[x[0]]!==c||PMAP[x[0]]||!tfYr(x[1]))return;const p=PL[x[0]]||[];
      o.deeds.push([x[1],`<b>${x[1]}</b> ${tipEsc(p[0]||'')}: ${endDot(tipEsc(x[3])+(x[4]?' ('+tipEsc(x[4])+' ac)':''))} <span class="im">${tipEsc(x[2])}</span>${yLink(x[5])}`,sids().D[ix],
      {nm:'',ti:'',ds:tipEsc(x[3]),dt:String(x[1]),ct:tipEsc(x[2]),ur:x[5]||'',pl:tipEsc(p[0]||'')}])});
    if(c==='Morris'){UNPLACED.forEach((u,ix)=>{if(inYr(u))o.deeds.push([yrsOf(u)[0]||0,u,sids().U[ix],{nm:'',ti:'',ds:u,dt:'',ct:'',ur:'',pl:''}])});
      UNPLACED_M.forEach((u,ix)=>{if(!inYr(u))return;const k=UCAT(u);o[k==='court'?'court':k==='misc'?(isBMD(u)?'bmd':'misc'):'deeds'].push([yrsOf(u)[0]||0,u,sids().V[ix],{nm:'',ti:'',ds:u,dt:'',ct:'',ur:'',pl:''}])})}
    Object.values(o).forEach(a=>a.sort((x,y)=>(x[0]||9999)-(y[0]||9999)));return o}
  function cmPop(c){tipHide();const o=cmData(c),on=TFT.filter(x=>x[2]()&&o[x[0]].length),tot=on.reduce((n,x)=>n+o[x[0]].length,0);
    popShow(CM[c].n+': county-only records',`<p><b>${tot} ${tot===1?'record':'records'}</b> that name ${CM[c].n} but no township (or a place this map does not mark), in the years and record types chosen in Filters. They are listed in the bar below the map, not placed on it. AI-assisted transcriptions; check the original. Names are as written; one name may be several men.</p>`+
      chronoUL(o),popHide,'',on.flatMap(x=>o[x[0]].map(e=>e[2])).filter(Boolean))}
  window.cmData=cmData;window.CMLL=CM;
  /* county-only records: square badges in a bar below the map (not on the map, since they are not locations) */
  function drawCM(){const bar=document.getElementById('cmbar');if(!bar)return;
    const items=Object.keys(CM).filter(cActive).map(c=>{const o=cmData(c),on=TFT.filter(z=>z[2]()&&o[z[0]].length),tot=on.reduce((n,z)=>n+o[z[0]].length,0);return{c,o,on,tot}}).filter(x=>x.tot).sort((p,q)=>q.tot-p.tot);
    bar.innerHTML='';bar.hidden=!items.length;if(!items.length)return;
    const lab=document.createElement('span');lab.className='cmlab';lab.textContent='County-level records (no township named) — click a county to view:';bar.appendChild(lab);
    items.forEach(({c,o,on,tot})=>{const b=document.createElement('button');b.type='button';b.className='cmb';
      b.setAttribute('aria-label',`${CM[c].n}: ${tot} county-only ${tot===1?'record':'records'}. Open the list.`);
      b.innerHTML=`<i class="tmk sq" aria-hidden="true">${tot}</i><span>${CM[c].n}</span>`;
      b.addEventListener('click',()=>cmPop(c));
      tipHook(b,()=>`<div class="th"><span>${CM[c].n}</span></div><div class="tb">${tot} county-only ${tot===1?'record':'records'} · no location</div><ul style="list-style:none;padding-left:0">${on.map(z=>`<li><i class="cdot" style="background:var(--c-${z[3]})"></i>${z[1]}: ${o[z[0]].length}</li>`).join('')}</ul><div class="tm">Click for a window listing them all.</div>`);
      bar.appendChild(b)})}
  /* declutter runs last, once the township circles, county markers and research rings are
     all on the map, so the label pass sees every marker it has to keep clear of */
  const _d=draw;draw=function(){_d();drawTM();{const{W,H}=VIEWS[view];drawRat(W,H)}drawCM();tfMark();document.querySelectorAll('#map g.mk.pin').forEach(g=>g.parentNode.appendChild(g));zsSetup();declutter()};
  const _a=all;all=function(){_a();tfRender()};
  const _p=pick;pick=function(key,scroll){_p(key,scroll);if(!sel0())return;const id=key.slice(2),k=key[0]==='e'?(TF[id]?id:''):TFK.find(q=>(TF[q].pl||'').includes(id));if(k)tfGo(k,false)};
  function sel0(){return typeof sel!=='undefined'}
})();

/* pop-up window (used by the tax squares) */
let popFn=null,popBack=null;
let popRids=[];
function popShow(title,html,fn,lab,rids){const pg=document.getElementById('popgo'),pr=document.getElementById('poprec');popRids=(rids||[]).filter(Boolean);
  /* 9.2: one button that opens these records on the Records page; a second button only when it does something else (no "Done" beside "Close") */
  if(pr){pr.hidden=!popRids.length;pr.textContent='Open the full list ('+popRids.length+')'}
  pg.hidden=!fn||fn===popHide;pg.textContent=lab||'Open the full list';popFn=fn;popBack=document.activeElement;document.getElementById('poph').textContent=title;document.getElementById('popb').innerHTML=html;const p=document.getElementById('pop');p.hidden=false;document.documentElement.classList.add('pop-open');document.getElementById('popc').focus()}
function popSize(big){const w=document.querySelector('#pop .popin'),b=document.getElementById('popz');w.style.width='';w.style.height='';w.classList.remove('sized');w.classList.toggle('big',big);b.setAttribute('aria-pressed',big);b.textContent=big?'⤡ Restore':'⤢ Expand';b.setAttribute('aria-label',big?'Restore the window to its normal size':'Expand the window')}
function popHide(){const p=document.getElementById('pop');if(p.hidden)return;p.hidden=true;document.documentElement.classList.remove('pop-open');popSize(false);if(popBack&&popBack.focus)try{popBack.focus()}catch(e){}}
document.getElementById('popx').onclick=popHide;
document.getElementById('popz').onclick=()=>popSize(!document.querySelector('#pop .popin').classList.contains('big'));
try{new ResizeObserver(()=>{const w=document.querySelector('#pop .popin');w.classList.toggle('sized',!!(w.style.width||w.style.height))}).observe(document.querySelector('#pop .popin'))}catch(e){}
document.getElementById('popc').onclick=popHide;
document.getElementById('popgo').onclick=()=>{const f=popFn;popHide();f&&f()};
{const pr=document.getElementById('poprec');if(pr)pr.onclick=()=>{const ids=popRids.slice(),t=document.getElementById('poph').textContent;popHide();recFocusOpen(ids,t)}}
let popDownBg=false;document.getElementById('pop').addEventListener('pointerdown',e=>{popDownBg=e.target.id==='pop'});
document.getElementById('pop').addEventListener('click',e=>{if(e.target.id==='pop'&&popDownBg)popHide();popDownBg=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')popHide()});


/* ---- Records section, by year: every record type in one chronological table per township ---- */
function setOrd(o){ordMode=o;document.querySelectorAll('.ordseg button[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o===o));
  document.getElementById('records').classList.toggle('ord-year',o==='year');
  document.getElementById('records').classList.toggle('ord-all',o==='all');
  buildYearList();buildAllList();buildTypeList();
  const cur=document.querySelector('#records .tp:not([hidden])');if(cur&&cur.id==='p-idx')return;
  showTab(o==='year'?'year':o==='all'?'all':'deeds')}
document.addEventListener('click',e=>{const b=e.target.closest('.ordseg button');if(b&&b.dataset.o)setOrd(b.dataset.o)});
document.getElementById('idxback').onclick=()=>showTab(ordMode==='year'?'year':ordMode==='all'?'all':'deeds');
const TFKEYS_OF=m=>TFK.filter(k=>{const t=TF[k];if(t.ny||t.off)return false;
  if((t.rat||[]).some(rk=>(RTM[rk]||[]).includes(m)))return true;
  if((t.tg||[]).some(g=>TG[g]&&TG[g].ids.some(id=>(PMAP[id]||[]).slice(1).includes(m))))return true;
  if((t.pl||'').split('').some(p=>(PMAP['m:'+p]||[]).slice(1).includes(m)))return true;return false});
/* Whether the site lists a township's records under it: the same test as TFKEYS_OF, for any municipality. */
const TF_REACH={};const tfReach=k=>k in TF_REACH?TF_REACH[k]:(TF_REACH[k]=munIds().some(m=>TFKEYS_OF(m).includes(k)));
/* The county a tax-list township key belongs to when that township cannot be listed (e.g. Franklin, Bergen; Newtown, Sussex). */
const ratTwN=rk=>{const k=TFK.find(q=>(TF[q].rat||[]).includes(rk));return k?TF[k].n:''};
const ratCty=rk=>{if(!rk||rk==='essexnos')return '';const k=TFK.find(q=>(TF[q].rat||[]).includes(rk));return k&&!tfReach(k)?(TF[k].c||''):''};
/* a function declaration, so the deed tables drawn before this line runs can use it too */
/* final period of a displayed record description (display only): added once, after any acreage and before the image link; never doubled */
/* Display only. Adds the closing period of a displayed record description, after any acreage and before the image link, and only
   when that can be done with confidence. The stored text is never changed; where the end of the text is uncertain (an open or
   closing quotation, a bracketed note, an unbalanced bracket, an abbreviation or initial without its period, a lone name, a number
   or a short label) the original is kept exactly as stored. Never alters punctuation inside a quotation. */
function endDot(h){h=String(h==null?'':h);const t=h.replace(/<[^>]*>/g,'').replace(/&nbsp;|&#160;/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').trim();
  if(!t)return h;
  if(!(t.indexOf('\u2192')>=0||(t.split(/\s+/).length>=4&&/(^|\s)[a-z][a-z\u2019']+/.test(t))))return h;
  if(/[.!?\u2026:;,][\u201d"\u2019')\]]*$/.test(t))return h;
  if(/[\]\u201d"\u2019']$/.test(t))return h;
  const cnt=(re)=>(t.match(re)||[]).length;
  /* figure lists (tax, acreage and value fields) and a final amount are numerical fields: kept as stored */
  {const tk=t.split(/\s+/),dg=tk.filter(x=>/\d/.test(x)).length;if(t.indexOf(';')>=0&&dg/tk.length>=.35)return h;
   if(/(?:[\u00a3$]\s?\d[\d.,:]*|\d+[sd]|\d+\u00a2)$/.test(t.replace(/[)\]]+$/,'')))return h}
  if(cnt(/"/g)%2||cnt(/\u201c/g)!==cnt(/\u201d/g)||cnt(/\(/g)!==cnt(/\)/g)||cnt(/\[/g)!==cnt(/\]/g))return h;
  if(/[&\u2192\/\u2014\u2013-]$/.test(t.replace(/[)\]]+$/,'')))return h;
  const w=t.replace(/[)\]]+$/,'').split(/\s+/).pop().replace(/[^A-Za-z]/g,'');
  if(/^(?:jr|sr|esq|co|twp|twps|st|mr|mrs|dr|wm|thos|jno|jas|chas|geo|benj|saml|jos|hon|rev|capt|col|gen|lt|sgt|no|nos|vs|v|etc|viz|ca|inc|ltd|mt|ft|bro|bros|hr|hrs|mo|yr|yrs|jun|junr|jnr|sen|senr|snr|al|ux|vir|decd|jan|feb|mar|apr|may|jul|aug|sep|sept|oct|nov|dec)$/i.test(w)||/^[A-Z]$/.test(w))return h;
  return h.replace(/\s+$/,'')+'.'}
function yLink(u){return u?' <a href="'+u+'" target="_blank" rel="noopener">'+(/library\/books/.test(u)?'book':'image')+'</a>':''}
/* A record with no name field shows a neutral label for its kind, never an identifier.
   Deed books and FamilySearch arks stay in Citation and Details. */
const RECLAB={deeds:'Land deed',rat:'Tax entry',cen:'Census entry',mil:'Military record',court:'Court record',bmd:'B/M/D record',misc:'Record'};
/* The Name / Record column. A name as recorded where the source gives one; otherwise the
   record's own title, and otherwise the opening of the entry itself. Nothing is inferred:
   a preview is the source's own words, cut at a word break. The full text always remains
   in the expanded row, so the preview never stands in for the record. The type label is a
   last resort, for an entry that has no name, no title and no text to preview. */
/* Phase 5.2: escaped characters are decoded, not dropped (an "&" in a deed's parties was lost:
   "William S. & Lydia Ellis" showed as "William S. Lydia Ellis"); the shortened text is escaped again */
const stripTags=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/&(amp|lt|gt|quot);/g,(_,e)=>({amp:'&',lt:'<',gt:'>',quot:'"'}[e])).replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
const preview=(h,n)=>{const t=stripTags(h);if(!t)return '';if(t.length<=n)return tipEsc(t);
  const cut=t.slice(0,n),sp=cut.lastIndexOf(' ');
  return tipEsc((sp>n*0.55?cut.slice(0,sp):cut).replace(/[,;:.\-\s]+$/,''))+'…'};
const nameCell=r=>r.nm||r.ti||preview(r.ds||r.d,64)||r.en||'—';
/* Record ids. Each record keeps the id it was given, stored with it on the server and sent in
   RID (same shape: D, A, T, U, V lists and M by place, in list order), so editing a record never
   changes its id. Ids of the original records were made from the source entry; new ones are UUIDs. */
let SIDS=null;
/* Wills and probate estates: court records whose category is "Wills and probate estates" (sub-category
   "Wills and estates"). They stay Court records for the map and filters; the Records page lists them
   under their own category. */
const WILLS=new Set(TLR.map((r,i)=>r[1]==='Wills and estates'?RID.T[i]:null).filter(Boolean));
function sids(){return SIDS||(SIDS=RID)}
/* The county-only notice. Both counts are always stated: nc records name the county but no
   township, nn name no place at all. Neither can be placed in a township, so both keep their
   geographic uncertainty — nc "may be relevant to this location", nn cannot be located at all. */
const coNote=(cc,cn)=>{
  const cty=MUN_CTY[cc],bits=[];
  if(cn.nc)bits.push(`${cn.nc} ${cn.nc===1?'record identifies':'records identify'} ${cty} only and may be relevant to this location`);
  if(cn.nn)bits.push(cn.nc
    ? `a further ${cn.nn} ${cn.nn===1?'gives':'give'} no township at all, so a specific township cannot be assigned from that information alone`
    : `${cn.nn} ${cn.nn===1?'record':'records'} for ${cty} ${cn.nn===1?'gives':'give'} no township at all, so a specific township cannot be assigned from that information alone`);
  return bits.join('; ')+'.'};
const on=q=>TFT.find(x=>x[0]===q)[2]();
const th='<table class="twt rec5"><thead><tr><th>Date</th><th>Name / Record</th><th>Type</th><th>Brief description</th><th class="vdh">View</th></tr></thead><tbody>';
const mkOf=(r,raw)=>{if(r.mk!=null)return r.mk;const o=[];linksOf({k:''});const mg=k=>{if(raw)return k;const z=R.find(q=>q.k===k);return z&&z.mrg||k};if(LKL.has(r.id))o.push('m:'+mg(LKL.get(r.id)));if(r.pk)o.push('m:'+mg(r.pk));if(r.k&&r.k[0]==='D'&&D[+r.k.slice(1)]){const pid=D[+r.k.slice(1)][0];Object.keys(TF).forEach(k=>{if((TF[k].tg||[]).some(g=>TG[g].ids.includes(pid)))o.push('t:'+k)})}if(r.tf)o.push('t:'+r.tf);return o.join(',')};
/* Expanded detail row. It carries the canonical citation, details and place in canon-* spans,
   which is where the record extractor reads them from, so the compact row above can be reworded. */
/* 5.4: the expanded record shows each fact once. dl.dsrc keeps the source fields exactly as before
   (canon-c, canon-d, canon-p: what the record extractor and search read) but is not shown; dl.dview is
   what the reader sees: a generic source (e.g. Church Record) labelled Source, a real citation labelled
   Citation, and the details, place or entry only where the row above does not already show them. */
const p5n=h=>stripTags(String(h||'').replace(/<a\b[^>]*>[\s\S]*?<\/a>/g,' ').replace(/<span class="im">[\s\S]*?<\/span>/g,' ')).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const p5lead=h=>{const m=/^\s*<b>([^<]+)<\/b>\s*[:,]?\s*/.exec(h||'');return m?{dt:m[1].trim(),rest:h.slice(m[0].length)}:null};
/* the row as shown: the date in full when a prose entry opens with it in bold (the year cell keeps its
   text for the extractor; the full date is drawn from data-l), and that date not repeated in the name
   and description; a record with no details of its own shows its source title as the description */
function p5row(r){const yv=String(r.dt||r.y);let ds=r.ds||'',dl='';
  const L=p5lead(ds||r.d),yr=String(r.n||'');
  if(L&&yr&&/\d{4}/.test(L.dt)&&L.dt.includes(yr)){ds=L.rest;if(L.dt!==yv)dl=L.dt}
  else if(r.co&&!r.nm){const m=/^\s*(\d{4})\s*:\s+/.exec(ds);if(m&&m[1]===String(r.y))ds=ds.slice(m[0].length)}
  if(r.dtl&&!dl)dl=r.dtl;
  let bd=ds||r.ti||r.d||'\u2014';const name=nameCell(Object.assign({},r,{ds,d:ds||r.d}));
  /* a prose entry short enough to show whole as its name is not repeated as its description */
  if(!r.nm&&!r.ti&&name===preview(bd,1e6))bd='';
  return {yv,dl:dl.replace(/"/g,'&quot;'),name,bd}}
const p5ycell=v=>v.dl?`<td class="y" data-l="${v.dl}"><span class="yo">${v.yv}</span></td>`:`<td class="y">${v.yv}</td>`;
const NONE_YET='<span class="none">None recorded yet</span>';
/* a secondary source (Find a Grave, a county history) is marked as such */
const p5sec=t=>/find\s*a\s*grave/i.test(stripTags(t))&&!/secondary/i.test(stripTags(t))?t+' <span class="sec">secondary source</span>':t;
function dView(r,v){const f=[],shown=p5n(v.name+' '+v.bd),bdn=p5n(v.bd),W=new Set(p5n(v.yv+' '+v.dl+' '+v.name+' '+v.bd).split(' ')),
  has=t=>{const n=p5n(t);return !n||shown.includes(n)||n.split(' ').every(w=>W.has(w))};
  const add=(lab,html,cls)=>f.push(`<div class="df${cls?' '+cls:''}"><dt>${lab}</dt><dd>${html}</dd></div>`);
  const rk=String(r.k||'');
  if(r.co){
    if(r.ti&&!has(r.ti))add('Source',p5sec(r.ti),'src');
    add('Citation',r.ct||NONE_YET,'cite');
    let pw=r.pl||'';
    if(!r.ti&&!r.ct&&!has(r.c)){const t=stripTags(r.c),m=/\(([^()]*\bTwp\.?[^()]*)\)/.exec(t);if(m&&has(t.replace(m[0],' '))){if(!pw)pw=m[1]}else add('Record entry',r.c)}
    add('Geography',r.co==='np'?'The record states no place. No location has been assigned to it.':r.co==='op'?'Recorded outside the counties listed on this page. No map location has been assigned to it.':r.co==='nn'?'No township given. A specific township cannot be assigned from this record alone.':'Names '+r.cty+' only, with no township. It may relate to any location within the county.'+(pw?' Place as written: '+pw+(/\.$/.test(pw)?'':'.'):''))}
  else{
    if(/^M/.test(rk)){const ks=String(r.c||'').replace(/Place /g,'');add('Map marker',ks,'mk')}
    if(r.ti&&!has(r.ti))add('Source',p5sec(r.ti),'src');
    if(/^A/.test(rk)&&!(r.ti&&!has(r.ti)))add('Source','Tax list','src');
    const cit=/^T/.test(rk)?r.ct:/^A/.test(rk)?r.ct:/^D/.test(rk)?r.c:'';
    add('Citation',cit||NONE_YET,'cite');
    if(r.nt)add('Note',r.nt);
    if(/^A/.test(rk)){const a=String(r.c||'').replace(/\s*<span class="im">[\s\S]*<\/span>\s*$/,'');if(!has(a))add('Assessment',a)}
    {let d=String(r.d||'');const L=p5lead(d);if(L)d=L.rest;let dn=p5n(d);const nn=p5n(v.name.replace(/…$/,''));
      if(nn&&dn.startsWith(nn))dn=dn.slice(nn.length).trim();
      if(dn&&dn!==bdn&&!bdn.includes(dn))add('Details',d)}
    add('Place',r.p||'\u2014','pl')}
  {linksOf({k:''});const L=LKL.get(r.id),z=L&&R.find(q=>q.k===L);if(z&&z.mrg==='E')add('Map marker','Place E ('+ISAAC_E_LABEL+'), lot 2 (the former Place F). Shown at that lot and at its township; it is one record.','mk');else if(z)add('Map marker','Place '+L+', '+tipEsc(z.t)+'. Shown at this lettered place and at its township; it is one record.','mk')}
  if(r.ur)f.push(`<div class="df"><dt>Document</dt><dd><a href="${r.ur}" target="_blank" rel="noopener">${/library\/books/.test(r.ur)?'View the book':'View the image'}</a></dd></div>`);
  return `<dl class="dets dview">${f.join('')}</dl>`}
const dRow=(r,v)=>{const bits=[];
  if(r.ti&&r.ti!==r.nm)bits.push(`<div class="df"><dt>Record</dt><dd>${r.ti}</dd></div>`);
  bits.push(`<div class="df cite"><dt>Citation</dt><dd class="canon-c">${r.c||'\u2014'}</dd></div>`);
  bits.push(`<div class="df"><dt>Details</dt><dd class="canon-d">${r.d||'\u2014'}</dd></div>`);
  bits.push(`<div class="df"><dt>Place</dt><dd class="canon-p">${r.p||'\u2014'}</dd></div>`);
  if(r.ur)bits.push(`<div class="df"><dt>Document</dt><dd><a href="${r.ur}" target="_blank" rel="noopener">${/library\/books/.test(r.ur)?'View the book':'View the image'}</a></dd></div>`);
  return `<tr class="det" hidden><td colspan="5"><dl class="dets dsrc" aria-hidden="true">${bits.join('')}</dl>${dView(r,v)}</td></tr>`};
const tr=r=>{const v=p5row(r);return `<tr class="rec${WILLS.has(r.id)?' will':''}" data-rid="${r.id}" data-mk="${mkOf(r,1)}" data-mkd="${mkOf(r)}">${p5ycell(v)}<td class="nm">${v.name}</td><td class="t">${tbg(r.q)}</td><td class="bd">${v.bd}</td><td class="vd"><button type="button" class="vdb" aria-expanded="false">Details</button></td></tr>`+dRow(r,v)};
/* County-only and no-township records. Same controls and expansion as every other row.
   canon-c holds the record exactly as the importer has always stored it, and canon-d and
   canon-p are present but empty, because these records carry no separate details or place
   field \u2014 nothing is invented to fill them. The geographic classification is shown, and any
   place the source itself supplies is repeated under it. */
const dRowCo=(r,v)=>{const bits=[];
  bits.push(`<div class="df"><dt>Record entry</dt><dd class="canon-c">${r.c||'\u2014'}</dd></div>`);
  bits.push(`<div class="df"><dt>Geography</dt><dd>${r.co==='np'?'The record states no place. No location has been assigned to it.':r.co==='op'?'Recorded outside the counties listed on this page. No map location has been assigned to it.':r.co==='nn'?'No township given. A specific township cannot be assigned from this record alone.':'Names '+r.cty+' only, with no township. It may relate to any location within the county.'}${r.pl?' Place as written: '+r.pl+'.':''}</dd></div>`);
  if(r.ur)bits.push(`<div class="df"><dt>Document</dt><dd><a href="${r.ur}" target="_blank" rel="noopener">${/library\/books/.test(r.ur)?'View the book':'View the image'}</a></dd></div>`);
  bits.push(`<dd class="canon-d" hidden></dd><dd class="canon-p" hidden></dd>`);
  return `<tr class="det" hidden><td colspan="5"><dl class="dets dsrc" aria-hidden="true">${bits.join('')}</dl>${dView(r,v)}</td></tr>`};
const trCo=r=>{const v=p5row(Object.assign({},r,{dt:''}));v.yv=String(r.y);if(r.dt&&/^\d{4}$/.test(String(r.y))&&r.dt!==String(r.y)&&String(r.dt).includes(String(r.y)))v.dl=String(r.dt).replace(/"/g,'&quot;');return `<tr class="rec co${WILLS.has(r.id)?' will':''}" data-rid="${r.id}">${p5ycell(v)}<td class="nm">${v.name}</td><td class="t">${tbg(r.q)}</td><td class="bd">${v.bd}</td><td class="vd"><button type="button" class="vdb" aria-expanded="false">Details</button></td></tr>`+dRowCo(r,v)};
let recSort='date',recRev=false;
const rsTxt=h=>String(h||'').replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,' ').trim().toLowerCase();
const sortRows=a=>a.sort((p,q)=>{
  /* Sort on the text the Name / Record column actually shows, so ordering matches the page. */
  if(recSort==='name'){const x=rsTxt(nameCell(p)),y=rsTxt(nameCell(q));
    if(!x!==!y)return x?-1:1; if(x!==y)return (x<y?-1:1)*(recRev?-1:1)}
  else if(recSort==='type'){const x=TFLAB[p.q]||'',y=TFLAB[q.q]||'';if(x!==y)return x<y?-1:1}
  const a1=p.n||0,b1=q.n||0;
  if(!a1!==!b1)return a1?-1:1;            /* undated last, whatever the sort */
  return recRev&&recSort==='date'?b1-a1:a1-b1});
const coll=m=>{
  const alsoIn=k=>{const o=munsOf(k).filter(z=>z!==m).map(shortN);return o.length?'<span class="also">also '+o.join(', ')+'</span>':''};
  const rows=[];
  /* land deeds */
  if(on('deeds'))D.forEach((x,ix)=>{const pm=PMAP[x[0]];if(!(pm&&pm.slice(1).includes(m))||!tfYr(x[1]))return;const named=pm[0]==='n';
    rows.push({k:'D'+ix,id:sids().D[ix],sh:!named,tw:PL[x[0]][0],n:x[1],y:x[1],q:'deeds',c:tipEsc(x[2]),d:endDot(tipEsc(x[3])+(x[4]?' ('+tipEsc(x[4])+' ac)':''))+yLink(x[5]),nm:'',en:RECLAB.deeds,ti:'',ds:endDot(tipEsc(x[3])+(x[4]?' ('+tipEsc(x[4])+' ac)':'')),ct:tipEsc(x[2]),ur:x[5]||'',dt:String(x[1]),p:tipEsc(PL[x[0]][0])+`<span class="bs">${named?'named place':'township only'}</span>`+(named?'':' <span class="also">could lie in: '+munsOf(x[0]).map(shortN).join(', ')+'</span>')+(named?alsoIn(x[0]):'')})});
  /* Morris places: items of every kind. Indexed over r.items so the id lines up with the source. */
  R.filter(r=>(PMAP['m:'+r.k]||[]).slice(1).includes(m)).forEach(r=>{const keep=new Set(itemsOf(r));r.items.forEach((i,ii)=>{if(!keep.has(i)||!inYr(i)||REC_HOLD.has(RID.M[r.k][ii])||REC_AT[RID.M[r.k][ii]])return;
    const q=isRatItem(i)?'rat':isCourt(i)?'court':isMisc(i)?(isBMD(i)?'bmd':'misc'):'deeds',yy=yrsOf(i)[0]||0,named=PMAP['m:'+r.k][0]==='n';
    rows.push({k:'M'+r.k+':'+ii,id:sids().M[r.k][ii],sh:!named,tw:'',pk:r.k,n:yy,y:yy||'n.d.',q,c:'Place '+r.k,d:i,nm:'',en:RECLAB[q]||RECLAB.misc,ti:'',ds:i,ct:'',ur:'',dt:String(yy||'n.d.'),p:tipEsc(r.t)+`<span class="bs">${named?'named place':'township only'}</span>`+alsoIn('m:'+r.k)})})});
  /* church records moved to the church (REC_AT); every listing carries the same map markers (the
     churches that are on the map), so the record has one marker set wherever it is listed */
  Object.entries(REC_AT).forEach(([id,a])=>{const r=R.find(z=>z.k===a.from);if(!r)return;const ii=RID.M[a.from].indexOf(id),i=r.items[ii];if(i==null||!inYr(i))return;
    /* the same citation and place text in every listing: the record has one of each */
    const pks=a.at.map(z=>z[1]).filter(Boolean),pl=a.at.map(([,k,t])=>{const z=k&&R.find(q=>q.k===k);return z?tipEsc(z.t):tipEsc(t)}).join('; ')+'<span class="bs">named place</span>';
    a.at.forEach(([mu,pk,txt])=>{if(mu!==m)return;const q=isRatItem(i)?'rat':isCourt(i)?'court':isMisc(i)?(isBMD(i)?'bmd':'misc'):'deeds',yy=yrsOf(i)[0]||0;
      if(!on(q))return; /* 5.4: church records filed at the church follow the record-type boxes too */
      rows.push({k:'M'+a.from+':'+ii+'@'+m,id,mk:a.at.filter(z=>z[1]).map(z=>'m:'+z[1]).join(','),sh:!pk,tw:'',pk:pk||undefined,n:yy,y:yy||'n.d.',q,c:pks.map(z=>'Place '+z).join(', '),d:i,nm:'',en:RECLAB[q]||RECLAB.misc,ti:'',ds:i,ct:'',ur:'',dt:String(yy||'n.d.'),p:pl})})});
  /* tax lists, census, military, court, B/M/D and miscellaneous rows for the old townships that lie in this one */
  const ks=TFKEYS_OF(m),seenT=new Set(),seenR=new Set();
  ks.forEach(k=>{const t=TF[k];
    RATS.forEach((r,ix)=>{if(!(t.rat||[]).includes(r[5])||seenR.has(ix)||!on('rat'))return;if(!((showUnd&&r[1]===0)||(r[1]<=y1&&(r[4]||r[1])>=y0)))return;seenR.add(ix);
      rows.push({k:'A'+ix,id:sids().A[ix],sh:true,tf:k,tw:t.n,n:r[1],y:(r[1]||'n.d.')+(r[4]?'\u2013'+r[4]:''),q:'rat',c:r[2],d:tipEsc(r[0])+(r[3]?' <span class="im">'+tipEsc(r[3])+'</span>':'')+yLink(r[7]),nm:tipEsc(r[0]),en:'',ti:'',ds:r[2],ct:r[6]?tipEsc(p6cred(r[6])):(r[3]&&p6isref(r[3])?tipEsc(r[3]):''),nt:r[6]&&r[3]?tipEsc(r[3]):(r[3]&&!p6isref(r[3])?tipEsc(r[3]):''),ur:r[7]||'',dt:(r[1]||'n.d.')+(r[4]?'\u2013'+r[4]:''),dtl:p6mon(r),p:tipEsc(t.n)+'<span class="bs">township only</span>'})});
    TLR.forEach((r,ix)=>{if(seenT.has(ix))return;if(!((t.rat||[]).includes(r[12])||(t.tn&&!r[12]&&t.tn.test(r[4]))))return;
      const q=TFLAB[r[0]]?r[0]:'misc';if(!on(q)||!tfYr(r[6]))return;seenT.add(ix);
      rows.push({k:'T'+ix,id:sids().T[ix],sh:true,tf:k,tw:t.n,n:r[6],y:tipEsc(r[5]||r[6]||'n.d.'),q,c:tipEsc(r[2])+(r[11]?' <span class="im">'+tipEsc(r[11])+'</span>':''),d:endDot(tipEsc((r[7]+' '+r[8]).trim())+(r[9]?'. '+tipEsc(r[9]):''))+yLink(r[10]),nm:tipEsc((r[7]+' '+r[8]).trim()),en:'',ti:tipEsc(r[2]),ds:endDot(tipEsc(r[9]||'')),ct:tipEsc(r[11]||''),ur:r[10]||'',dt:tipEsc(r[5]||r[6]||'n.d.'),p:tipEsc(t.n)+'<span class="bs">township only</span>'})})});
  return rows};
/* County-only and no-township records as structured row objects, split into the two groups:
   nc names the county but no township, nn names no place at all. Built once here and used by
   every browsing mode, so Browse by Location, All Records and By record type all list the
   same records from the same source. x[2] — the record as the importer stores it — is carried
   through untouched; x[4] holds display-only fields and is absent for the prose entries. */
function ctyOnlyRows(c){
  if(!window.cmData)return{nc:[],nn:[]};
  const o=window.cmData(c),UA=new Set(UNPLACED),UB=new Set(UNPLACED_M);
  const split={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]},none={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]};
  Object.keys(o).forEach(q=>o[q].forEach(x=>((UA.has(x[1])||UB.has(x[1]))?none:split)[q].push(x)));
  const mk=(oo,kind)=>chronoRows(oo).map(x=>{const m=x[4]||{};
    return{id:x[3],n:x[0]||0,y:x[0]||'n.d.',q:x[1],c:x[2],d:'',p:'',co:kind,cty:MUN_CTY[c],
           nm:m.nm||'',ti:m.ti||'',en:RECLAB[x[1]]||RECLAB.misc,ds:m.ds||'',ur:m.ur||'',pl:m.pl||'',ct:m.ct||'',dt:m.dt||''}});
  const nc=mk(split,'nc').filter(r=>!(REC_TW[r.id]&&HIST_TW[REC_TW[r.id][0]].c===c));
  Object.entries(REC_ALSO).forEach(([id,a])=>{if(a.to!==c||!cActive(a.from))return;mkFrom(a.from).filter(r=>r.id===id).forEach(r=>nc.push(Object.assign({},r,{cty:MUN_CTY[c],note:a.note})))});
  return{nc,nn:mk(none,'nn'),ht:histTwRows(c)};
}
/* rows of another county's county-level list, built the same way (used for REC_TW and REC_ALSO) */
function mkFrom(c){const o=window.cmData(c);
  return chronoRows(o).map(x=>{const m=x[4]||{};
    return{id:x[3],n:x[0]||0,y:x[0]||'n.d.',q:x[1],c:x[2],d:'',p:'',co:'nc',cty:MUN_CTY[c],nm:m.nm||'',ti:m.ti||'',en:RECLAB[x[1]]||RECLAB.misc,ds:m.ds||'',ur:m.ur||'',pl:m.pl||'',ct:m.ct||'',dt:m.dt||''}})}
/* Old townships of county c with no present-day municipality drawn (HIST_TW): their rows, by township */
function histTwRows(c){const out={};
  Object.entries(HIST_TW).filter(([,h])=>h.c===c).forEach(([k])=>{
    const from=[...new Set(Object.values(REC_TW).filter(v=>v[0]===k).map(v=>v[1]))].filter(f=>cActive(f)||f===c);
    const rows=[];from.forEach(f=>mkFrom(f).forEach(r=>{if(REC_TW[r.id]&&REC_TW[r.id][0]===k&&!rows.some(z=>z.id===r.id))rows.push(Object.assign({},r,{cty:MUN_CTY[c]}))}));
    if(rows.length)out[k]=rows});
  return out}
/* Every record once, keyed by record id: the located records of the chosen townships plus the
   county-only records of the chosen counties. This is the single set the record-listing modes
   share. Nothing is reclassified here — each record keeps the type its own source gives it. */
/* Place not stated (Michelle, 13 Dec 2026; preview): structured records that name no county, township, place or lettered
   place. They are listed in one group so they can be seen; no location is assigned to them and they have no map marker.
   Records held out of the Records list (REC_HOLD) stay out. */
/* T 512-514: Simeon/Simon sorting notes kept as research notes (Michelle, 30 Nov and 13 Dec 2026), labelled as such */
const RNOTE=new Set(['s025731b4d229c0f6','saced5af8c748d16a','sc2925e9aca2a9710']);
function noPlaceRows(){const out=[];
  TLR.forEach((r,ix)=>{if(r[12]||r[13]||r[4]||r[14])return;const id=sids().T[ix];if(!id||REC_HOLD.has(id))return;
    const q=TFLAB[r[0]]?r[0]:'misc';if(!on(q)||!tfYr(r[6]))return;
    out.push({id,n:r[6]||0,y:r[6]||'n.d.',q,c:`<b>${tipEsc(r[5])}</b> ${tipEsc(r[7]+' '+r[8])}: ${endDot(tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''))} <span class="im">${tipEsc(r[11])}</span>${yLink(r[10])}`,
      d:'',p:'',co:'np',cty:'',nm:tipEsc((r[7]+' '+r[8]).trim()),ti:tipEsc(r[2]),en:RECLAB[q]||RECLAB.misc,ds:(RNOTE.has(id)?'<span class="rnote">Research note, not a historical source record.</span> ':'')+endDot(tipEsc(r[9]||r[2]||'')),ur:r[10]||'',pl:'',ct:tipEsc(r[11]||''),dt:tipEsc(r[5]||'')})});
  return out}
/* Other places (Michelle, 16 Dec 2026; preview): records whose recorded place lies outside the counties this page lists
   (another state or country), or that name a place but no county the page knows. They are grouped by the place as written,
   have no map marker, and nothing is reassigned. Records held out of the list (REC_HOLD) stay out. */
function opKey(r){const p=String(r[4]||r[12]||r[14]||'').trim();if(!p)return'';const parts=p.split(',');return parts[parts.length-1].trim()||p}
function otherRows(){const out=[];
  TLR.forEach((r,ix)=>{if(r[13]&&MUN_ORDER.indexOf(r[13])>=0)return;if(!r[13]&&!(r[12]||r[4]||r[14]))return;
    const id=sids().T[ix];if(!id||REC_HOLD.has(id))return;
    const q=TFLAB[r[0]]?r[0]:'misc';if(!on(q)||!tfYr(r[6]))return;
    const pl=String(r[4]||'').trim();
    out.push({id,n:r[6]||0,y:r[6]||'n.d.',q,c:`<b>${tipEsc(r[5])}</b> ${tipEsc(r[7]+' '+r[8])}: ${endDot(tipEsc(r[2])+(r[9]?'. '+tipEsc(r[9]):''))} <span class="im">${tipEsc(r[11])}</span>${yLink(r[10])}`,
      d:'',p:'',co:'op',cty:'',opk:opKey(r)||'Place as written',nm:tipEsc((r[7]+' '+r[8]).trim()),ti:tipEsc(r[2]),en:RECLAB[q]||RECLAB.misc,ds:endDot(tipEsc(r[9]||r[2]||'')),ur:r[10]||'',pl:tipEsc(pl),ct:tipEsc(r[11]||''),dt:tipEsc(r[5]||'')})});
  return out}
function allRecordRows(){
  const seen=new Set(),out=[];
  munIds().forEach(m=>{if(!munOn.has(m))return;
    coll(m).forEach(r=>{if(!r.id||seen.has(r.id))return;seen.add(r.id);out.push(r)})});
  MUN_ORDER.forEach(c=>{if(!cActive(c))return;const g=ctyOnlyRows(c);
    g.nc.concat(g.nn,...Object.values(g.ht||{})).forEach(r=>{if(!r.id||seen.has(r.id))return;seen.add(r.id);out.push(r)})});
  otherRows().forEach(r=>{if(seen.has(r.id))return;seen.add(r.id);out.push(r)});
  noPlaceRows().forEach(r=>{if(seen.has(r.id))return;seen.add(r.id);out.push(r)});
  return out;
}
const rowHtml=r=>r.co?trCo(r):tr(r);
function buildYearList(){
  const box=document.getElementById('yrlist'),cbox=document.getElementById('yrcty');if(!box||!cbox)return;
  if(ordMode!=='year'){box.innerHTML='';cbox.innerHTML='';return}
  const frag=document.createDocumentFragment();
  const groups=lbMode==='county'?MUN_ORDER.map(cty=>[cty,munIds(cty)]):[[null,munIds()]];
  window.__shN=0;
  /* Which state a county sits in, taken from its own label rather than a second list. */
  const stOf=c=>({NJ:'New Jersey',NY:'New York',PA:'Pennsylvania',CT:'Connecticut'})[stateOf(c)];
  /* County-only records, built per county so they can sit inside that county's section
     (PRD: display only; no record, citation or geographic classification is changed). */
  const ctyOnly=c=>{
    if(!window.cmData)return{html:'',nc:0,nn:0};
    const g=ctyOnlyRows(c);
    const a=sortRows(g.nc).map(trCo),b=sortRows(g.nn).map(trCo);
    /* data-sec carries the section name the record extractor stores. It is made from the data,
       not from the heading above it, so the headings here can be reworded without moving records. */
    const tbl=(r,sec)=>`<table class="twt rec5" data-sec="${tipEsc(sec)}">${th.slice(th.indexOf('<thead>'))}${r.join('')}</tbody></table>`;
    const SEC_CO=MUN_CTY[c]+': records that name only the county, or no township',SEC_NP='Land and other records with no township given';
    let html='';
    const notes=g.nc.filter(r=>r.note).map(r=>`<p class="why2">${r.note}</p>`).join('');
    if(a.length)html+=`<details class="ctyblk" id="co-${c}"><summary><span>${MUN_CTY[c]}: records that name only the county, or no township</span><span class="tc">${a.length} ${a.length===1?'record':'records'}</span></summary>`
      +`<div class="twb"><p class="why2">These give only the county, so they are listed here rather than under a township. Any of them may relate to a location within ${MUN_CTY[c]}; none is counted in a township's own total.</p>${notes}${tbl(a,SEC_CO)}</div></details>`;
    if(b.length)html+=`<details class="ctyblk" id="co-np-${c}"><summary><span>Land and other records with no township given</span><span class="tc">${b.length} ${b.length===1?'record':'records'}</span></summary>`
      +`<div class="twb"><p class="why2">The deed index gives no township for these, or they name no place; they are not all on the map.</p>${tbl(b,SEC_NP)}</div></details>`;
    /* old townships with no present-day municipality drawn (HIST_TW), each under its own heading */
    let hhtml='',hn=0;Object.entries(g.ht||{}).forEach(([k,rows])=>{const h=HIST_TW[k],sec=`${h.n} (historical township, ${MUN_CTY[c]})`;hn+=rows.length;
      hhtml+=`<details class="shblk" id="ht-${k}" data-sec="${tipEsc(sec)}"><summary><span>${h.n} <span class="shap">(historical township; no present-day municipality drawn)</span></span><span class="tc">${rows.length} ${rows.length===1?'record':'records'}</span></summary>`
        +`<div class="twb">${h.h?tfHist(h.h):h.ht?`<p class="twh"><b>History.</b> ${h.ht}</p><p class="twsrc">Sources: ${histSrc(h.hs)}</p>`:''}${h.note?`<p class="why2">${h.note}</p>`:''}${tbl(sortRows(rows).map(trCo),sec)}</div></details>`});
    return{html,nc:a.length,nn:b.length,hhtml,hn}};
  const sect=(t,n)=>{const h=document.createElement('h4');h.className='gsec';
    h.innerHTML=t+(n?`<span class="tc">${n}</span>`:'');return h};
  const coN={};MUN_ORDER.forEach(c=>{if(cActive(c)){const o=ctyOnly(c);coN[c]={nc:o.nc,nn:o.nn}}});
  let curState='';
  groups.forEach(([cty,all])=>{
    const ids=all.filter(m=>munOn.has(m));
    /* a county with no townships drawn (NY, PA, CT and the newer NJ counties) has only county-level records: shown when ticked */
    const bare=!!cty&&!all.length&&cActive(cty);if(!ids.length&&!bare)return;
    const cfrag=document.createDocumentFragment();
    const co=cty?ctyOnly(cty):{html:'',nc:0,nn:0};
    /* coll is now defined once, above, so All Records can use the same rows. */
    const plan=shPlan(all,coll);
    /* Section A: records that name only the county. Placed first and open by default so a
       visitor looking at a location sees them, per Michelle's Batch 1 Prompt 1 Step 2. */
    if(co.html){const h=sect('Records naming only the county',co.nc+co.nn?String(co.nc+co.nn):'');
      if(cty)h.id='cosec-'+cty;cfrag.appendChild(h);
      const w=document.createElement('div');w.className='gwrap';w.innerHTML=co.html;cfrag.appendChild(w)}
    /* Section C is assembled here but appended after Section B. */
    const cBlocks=[];
    if(co.hhtml){const t=document.createElement('div');t.innerHTML=co.hhtml;[...t.children].forEach(d=>cBlocks.push(d))}
    plan.blocks.forEach(bk=>{if(!bk.ms.some(m=>munOn.has(m)))return;
      const rows=sortRows(bk.rows.slice()),det=document.createElement('details');det.id=bk.id;det.className='shblk';
      /* data-sec: the section name the record extractor stores (tools/extract/records.mjs); made from the data, not the heading */
      det.dataset.sec=shTitle(bk)+' ('+shApplies(bk)+')';
      det.innerHTML=`<summary><span>${shTitle(bk)} <span class="shap">(${shApplies(bk)})</span></span><span class="tc">${rows.length} ${rows.length===1?'record':'records'}</span></summary>
        <div class="twb">${shHist(bk)}<p class="twh"><b>Could lie in:</b> ${bk.ms.slice().sort((p,q)=>MUN[p].n.localeCompare(MUN[q].n)).map(m=>MUN[m].n+(munOn.has(m)?'':' <i>(not ticked)</i>')).join(', ')}. These records give only the old township, so each is listed here once rather than under every modern municipality.</p>
        ${th+rows.map(tr).join('')+'</tbody></table>'}</div>`;
      cBlocks.push(det)});
    /* Section B: records tied to a specific location. */
    if(bare){const nt=nyCount(cty);if(nt||!co.html){const p=document.createElement('p');p.className='why2';if(!co.html)p.id='cosec-'+cty;
      p.textContent=nt?`${nt} ${nt===1?'record names a place':'records name places'} in this county and ${nt===1?'is':'are'} listed under ${nt===1?'its':'their'} New Jersey location. Choose ${cty} in Go to Location on the Map page to see ${nt===1?'it':'them'}.`+(co.html?'':' No records are filed under this county itself yet.'):'No records for this county yet.';cfrag.appendChild(p)}}
    if(ids.length)cfrag.appendChild(sect('Records associated with specific locations',String(ids.length)+(ids.length===1?' location':' locations')));
    ids.forEach(m=>{
      const mu=MUN[m],det=document.createElement('details');det.id='tw-'+m;det.dataset.sec=mu.n+(cty?'':' · '+MUN_CTY[mu.c]);
      const rows=sortRows(plan.own.get(m)||[]),bs=plan.of.get(m)||[],nsh=bs.reduce((n,b)=>n+b.rows.length,0);
      const src=mu.s.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('; ');
      const cc=cty||mu.c,cn=coN[cc]||{nc:0,nn:0},con=cn.nc+cn.nn;
      det.innerHTML=`<summary><span>${mu.n}${cty?'':'<span class="cty"> · '+MUN_CTY[mu.c]+'</span>'}</span><span class="tc">${rows.length} located here${nsh?' · '+nsh+' shared':''}</span></summary>
        <div class="twb"><p class="twh"><b>History.</b> ${mu.h}</p><p class="twsrc">Sources: ${src}</p>
        ${rows.length?th+rows.map(tr).join('')+'</tbody></table>':(nsh?'':'<p class="why2">No record in the years and record types chosen in Filters.</p>')}${shRef(bs)}
        ${con?`<p class="conote">${coNote(cc,cn)} <a href="#cosec-${cc}" data-co="${cc}">${con===1?'See the 1 record':'See all '+con+' records'}</a> &mdash; none is included in the count above.</p>`:''}</div>`;
      cfrag.appendChild(det)});
    /* Section C: records that name a historical jurisdiction only. */
    if(cBlocks.length){cfrag.appendChild(sect('Records naming historical jurisdictions only',String(cBlocks.length)+(cBlocks.length===1?' block':' blocks')));
      cBlocks.forEach(d=>cfrag.appendChild(d))}
    /* State heading above the first county of each state. */
    if(cty){const st=stOf(cty);
      if(st!==curState){curState=st;const h2=document.createElement('h3');h2.className='stsec';h2.textContent=st;frag.appendChild(h2)}
      const h=document.createElement('h3');h.className='sub';
      const loc=ids.reduce((n,m)=>n+(plan.own.get(m)||[]).length,0);
      h.innerHTML=bare?`${MUN_CTY[cty]} <span class="im">${co.nc+co.nn} county-level ${co.nc+co.nn===1?'record':'records'} &middot; no townships mapped yet</span>`:`${MUN_CTY[cty]} <span class="im">${ids.length} ${ids.length>1?'townships and boroughs':'township'} &middot; ${loc} located &middot; ${co.nc} county-only${co.nn?' &middot; '+co.nn+' no township given':''}</span>`;
      frag.appendChild(h)}
    frag.appendChild(cfrag)});
  box.innerHTML='';box.appendChild(frag);
  /* County-only records now sit inside their own county above, so this box stays empty in
     county view. In A-Z view there are no county sections, so they are listed here. */
  let h='';
  if(lbMode!=='county')MUN_ORDER.forEach(c=>{if(!cActive(c))return;const o=ctyOnly(c);if(o.html)h+=o.html;if(o.hhtml)h+=o.hhtml});
  /* Other places: records recorded outside the listed counties, grouped by the place as written */
  const op=otherRows();
  if(op.length){const gk={};op.forEach(r=>{(gk[r.opk]=gk[r.opk]||[]).push(r)});
    h+=`<h4 class="gsec" id="opsec">Other places<span class="tc">${op.length}</span></h4><div class="gwrap">`
      +Object.keys(gk).sort((x,y)=>x.localeCompare(y)).map(k=>{const rs=sortRows(gk[k]);
        return `<details class="ctyblk" id="co-op-${k.replace(/[^A-Za-z0-9]+/g,'-')}"><summary><span>${tipEsc(k)}</span><span class="tc">${rs.length} ${rs.length===1?'record':'records'}</span></summary>`
        +`<div class="twb"><p class="why2">Listed by the place as recorded. These records are not assigned to a mapped township and have no map marker.</p><table class="twt rec5" data-sec="Other places &middot; ${tipEsc(k)}">${th.slice(th.indexOf('<thead>'))}${rs.map(trCo).join('')}</tbody></table></div></details>`}).join('')+'</div>'}
  /* Place not stated: after every county, in both views */
  const np=sortRows(noPlaceRows());
  if(np.length)h+=`<h4 class="gsec" id="npsec">Place not stated<span class="tc">${np.length}</span></h4><div class="gwrap"><details class="ctyblk" id="co-np-none"><summary><span>Records that state no place</span><span class="tc">${np.length} ${np.length===1?'record':'records'}</span></summary>`
    +`<div class="twb"><p class="why2">These records have not been assigned a geographic location and do not appear on the map.</p><table class="twt rec5" data-sec="Place not stated">${th.slice(th.indexOf('<thead>'))}${np.map(trCo).join('')}</tbody></table></div></details></div>`;
  cbox.innerHTML=h;
}

/* ---- All Records: every record once, in one chronological list, whatever its kind and
   wherever it is placed. Built from the same rows as the geographic view (coll) plus the
   county-only rows, deduplicated by each record's own source key, so the two views cannot
   drift apart. Columns are unchanged: record identity still comes from them. ---- */
let allSort='old';
/* By record type. The same records as All Records, grouped by the type each record already
   carries; a record is listed once, under its own type. The legacy per-type listings are
   hidden while this mode is on and restored when it is left — they are not deleted. */
const TYLEG={deeds:['twpsec'],rat:['ratjump','ratdet'],cen:['cenlist'],mil:['millist','milextra'],court:['courtlist','courttl'],bmd:['bmdlist'],misc:['misclist']};
function buildTypeList(){
  const on=ordMode==='type',rows=on?allRecordRows():[];
  TFT.forEach(([q])=>{
    const pane=document.getElementById('p-'+q);if(!pane)return;
    (TYLEG[q]||[]).forEach(id=>{const e=document.getElementById(id);if(e)e.hidden=on});
    let box=pane.querySelector('.tylist');
    if(!on){if(box)box.remove();return}
    if(!box){box=document.createElement('div');box.className='tylist';pane.appendChild(box)}
    const mine=sortRows(rows.filter(r=>r.q===q&&!WILLS.has(r.id)));
    box.innerHTML=mine.length
      ? `<p class="zhint" style="margin:6px 0"><b>${mine.length} ${mine.length===1?'record':'records'}</b> of this type in the years and record types chosen in Filters, each listed once.</p>`
        +th+mine.map(rowHtml).join('')+'</tbody></table>'
      : '<p class="why2">No record of this type in the years and record types chosen in Filters.</p>';
  });
  /* Wills and probate estates: their own list, taken out of Court */
  const wp=document.getElementById('p-wills');
  if(wp){if(!on)wp.innerHTML='';else{const w=sortRows(rows.filter(r=>WILLS.has(r.id)));
    wp.innerHTML='<p class="zhint" style="margin:0 0 6px"><b>Wills and probate estates</b>: wills, inventories, administrations, guardianships and other probate and estate entries. They are court records, so on the map and in Filters they are counted with Court.</p><div class="tylist">'+(w.length
      ? `<p class="zhint" style="margin:6px 0"><b>${w.length} ${w.length===1?'record':'records'}</b> of this type in the years and record types chosen in Filters, each listed once.</p>`+th+w.map(rowHtml).join('')+'</tbody></table>'
      : '<p class="why2">No record of this type in the years and record types chosen in Filters.</p>')+'</div>'}}
  applyView(document.getElementById('records'));
}
function buildAllList(){
  const box=document.getElementById('alllist'),cnt=document.getElementById('allcount');
  if(!box)return;
  if(ordMode!=='all'){box.innerHTML='';if(cnt)cnt.textContent='';return}
  /* allRecordRows already holds the county-only records: they are deduplicated by record id,
     never by their text, since two separate records can read identically and collapsing them
     would repeat the record-id fault rather than count what is there. */
  const all=allRecordRows().map(r=>({n:r.n,q:r.q,row:rowHtml(r)}));
  all.sort((p,q)=>{const a=p.n||0,b=q.n||0;
    if(!a!==!b)return a?-1:1;              /* undated always last, both directions */
    return allSort==='new'?b-a:a-b});
  box.innerHTML=all.length
    ? th+all.map(x=>x.row).join('')+'</tbody></table>'
    : '<p class="why2">No record in the years and record types chosen in Filters.</p>';
  if(cnt)cnt.textContent=all.length+' '+(all.length===1?'record':'records');
}
document.addEventListener('click',e=>{const b=e.target.closest('.sortseg button[data-s]');if(!b)return;
  allSort=b.dataset.s;document.querySelectorAll('.sortseg button[data-s]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===allSort));
  buildAllList()});

/* ---- Screenshot: a PNG of the map exactly as it is on screen ----------------------- */
/* The map is an inline SVG that takes its colours and sizes from the page's stylesheet, so a
   serialized copy on its own would come out unstyled. The clone is walked alongside the
   original and the computed value of the properties the map actually uses is written onto
   each node, which also preserves what is hidden at the current zoom. The viewBox, the
   coordinates and the data are untouched: this only photographs what is already drawn. */
const SHOT_PROPS=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','display','visibility','font-family','font-size','font-weight','font-style','text-anchor','dominant-baseline','letter-spacing','paint-order','transform','transform-origin','transform-box'];
/* the distance scale, drawn onto the saved picture where it sits on screen (same length, label and colours) */
function shotScale(cx,r){const m=document.getElementById('mscale');if(!m||m.hidden)return;
  const q=m.getBoundingClientRect(),bar=m.querySelector('.msb').getBoundingClientRect(),lab=m.querySelector('.msl'),cs=getComputedStyle(m),
    x=q.left-r.left,y=q.top-r.top,ink=getComputedStyle(lab).color;
  cx.save();cx.fillStyle=cs.backgroundColor;cx.fillRect(x,y,q.width,q.height);
  cx.fillStyle=ink;cx.strokeStyle=ink;cx.font='600 '+cs.fontSize+' '+cs.fontFamily;cx.textBaseline='top';
  cx.fillText(lab.textContent,x+6,y+3);
  const bx=bar.left-r.left,by=bar.top-r.top;cx.lineWidth=2;cx.beginPath();cx.moveTo(bx+1,by);cx.lineTo(bx+1,by+bar.height-1);cx.lineTo(bx+bar.width-1,by+bar.height-1);cx.lineTo(bx+bar.width-1,by);cx.stroke();cx.restore()}
function mapShot(){
  const svg=document.getElementById('map');if(!svg)return;
  const btn=document.getElementById('zshot'),was=btn?btn.querySelector('span').textContent:'';
  const say=t=>{if(btn&&btn.querySelector('span'))btn.querySelector('span').textContent=t};
  try{
    const clone=svg.cloneNode(true);
    const src=[svg,...svg.querySelectorAll('*')],dst=[clone,...clone.querySelectorAll('*')];
    for(let i=0;i<src.length;i++){
      const cs=getComputedStyle(src[i]);let out='';
      SHOT_PROPS.forEach(k=>{const v=cs.getPropertyValue(k);if(v&&v!=='none'||(k==='display'||k==='fill')&&v==='none')out+=k+':'+v+';'});
      dst[i].setAttribute('style',out);
    }
    const r=svg.getBoundingClientRect(),w=Math.max(1,Math.round(r.width)),h=Math.max(1,Math.round(r.height));
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    clone.setAttribute('width',w);clone.setAttribute('height',h);
    /* a solid backdrop, so the picture is not transparent where the paper shows through */
    const bg=document.createElementNS('http://www.w3.org/2000/svg','rect');
    const vb=(svg.getAttribute('viewBox')||'0 0 1000 773').split(/[\s,]+/).map(Number);
    bg.setAttribute('x',vb[0]);bg.setAttribute('y',vb[1]);bg.setAttribute('width',vb[2]);bg.setAttribute('height',vb[3]);
    bg.setAttribute('fill',getComputedStyle(document.body).getPropertyValue('--paper').trim()||'#fff');
    /* with the base map, its picture goes under the SVG's instead of the plain backdrop */
    const baseCv=window.BASEMAP&&BASEMAP.canvas&&BASEMAP.canvas();
    /* copied now, while the engine's last frame is on its canvas */
    let baseCopy=null;if(baseCv){try{baseCopy=document.createElement('canvas');baseCopy.width=baseCv.width;baseCopy.height=baseCv.height;baseCopy.getContext('2d').drawImage(baseCv,0,0)}catch(e){baseCopy=null}}
    if(!baseCopy)clone.insertBefore(bg,clone.firstChild);
    const xml=new XMLSerializer().serializeToString(clone);
    const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
    const img=new Image();
    img.onload=()=>{
      const sc=Math.min(2,window.devicePixelRatio||1);
      const cv=document.createElement('canvas');cv.width=w*sc;cv.height=h*sc;
      const cx=cv.getContext('2d');cx.scale(sc,sc);if(baseCopy){try{cx.drawImage(baseCopy,0,0,w,h)}catch(e){}}const un=baseCopy&&document.getElementById('mscale')&&document.getElementById('mscale').classList.contains('under');if(un){try{shotScale(cx,r)}catch(e){}}cx.drawImage(img,0,0,w,h);
      if(!un){try{shotScale(cx,r)}catch(e){}}
      URL.revokeObjectURL(url);
      cv.toBlob(b=>{
        if(!b){say('Could not save');setTimeout(()=>say(was),2500);return}
        const a=document.createElement('a');
        a.href=URL.createObjectURL(b);
        a.download='kent-records-map-'+new Date().toISOString().slice(0,10)+'.png';
        document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),4000);
        say('Saved');setTimeout(()=>say(was),2000);
      },'image/png');
    };
    img.onerror=()=>{URL.revokeObjectURL(url);say('Could not save');setTimeout(()=>say(was),2500)};
    img.src=url;
  }catch(e){say('Could not save');setTimeout(()=>say(was),2500)}
}
document.addEventListener('click',e=>{if(e.target.closest('#zshot')){e.preventDefault();mapShot()}});

/* ---- Compact / Expanded, and per-record expansion ---------------------------------- */
let viewMode='compact';
function applyView(root){(root||document).querySelectorAll('tr.rec').forEach(r=>{
  const d=r.nextElementSibling,b=r.querySelector('button.vdb');
  if(!d||!d.classList.contains('det'))return;
  const open=viewMode==='expanded';
  d.hidden=!open;r.classList.toggle('open',open);
  if(b){b.setAttribute('aria-expanded',String(open));b.textContent=open?'Hide':'Details'}})}
function setView(v){viewMode=v;
  document.querySelectorAll('.viewseg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
  applyView()}
function setRecSort(v){recSort=v;
  document.querySelectorAll('.recsort button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rs===v)));
  buildYearList();buildAllList();buildTypeList();applyView();if(typeof rsRun==='function')rsRun()}
document.addEventListener('click',e=>{
  const v=e.target.closest('.viewseg button');if(v&&v.dataset.v){setView(v.dataset.v);return}
  const s2=e.target.closest('.recsort button');if(s2&&s2.dataset.rs){setRecSort(s2.dataset.rs);return}
  const b=e.target.closest('button.vdb');if(!b)return;
  const row=b.closest('tr.rec'),d=row&&row.nextElementSibling;
  if(!d||!d.classList.contains('det'))return;
  const open=d.hidden;d.hidden=!open;row.classList.toggle('open',open);
  b.setAttribute('aria-expanded',String(open));b.textContent=open?'Hide':'Details';if(e.detail)b.blur()});

const _allY=all;all=function(){_allY();buildYearList();buildAllList();buildTypeList();applyView()};
setOrd('year');
all();

/* ---- Records keyword search: hides rows that do not contain the words typed (display only) ---- */
(function(){const q=document.getElementById('rsq'),x=document.getElementById('rsx'),n=document.getElementById('rsn'),box=document.getElementById('rsrch');if(!q)return;
  const panels=()=>[...document.querySelectorAll('#records .tp')].filter(p=>p.id!=='p-idx');
  function place(){/* keep the box in the bar that is showing: beside "Browse records" in either mode */
    const yr=document.querySelector('#p-year .yrbar'),top=document.getElementById('ordtop');const tgt=document.getElementById('recsearch')||(ordMode==='year'?yr:top);if(tgt&&box.parentNode!==tgt)tgt.insertBefore(box,tgt.firstChild)}
  let busy=false;
  function run(){if(busy)return;busy=true;try{place();
    box.hidden=false;/* the Name Index is its own page now, with its own Find a name box */
    const words=q.value.toLowerCase().split(/[\s,;:()"“”]+/).map(w=>w.replace(/^[.'’]+|[.'’]+$/g,'')).filter(Boolean);x.hidden=!words.length;
    const hit=t=>{t=t.toLowerCase();return words.every(w=>t.includes(w))};const af=window.__asFilter?window.__asFilter():null,act=words.length||af;
    const shown=new Set(),total=new Set();
    panels().forEach(p=>{
      /* a record row and its Details row are searched together, so a citation, place or detail
         that is only in Details finds the record (Phase 5 fix); counts are of records, not rows */
      p.querySelectorAll('tbody tr, ul.notes > li, ul.chrono > li, .twr').forEach(r=>{if(r.classList.contains('det'))return;
        const d=r.classList.contains('rec')?r.nextElementSibling:null,hd=!!(d&&d.classList.contains('det'));
        const ok=(!words.length||hit(r.textContent+' '+(hd?d.textContent:'')))&&(!af||af(r));r.classList.toggle('rs-off',!ok);if(hd)d.classList.toggle('rs-off',!ok);
        if(ordMode==='type'?(/^p-(deeds|rat|cen|mil|court|wills|bmd|misc)$/.test(p.id)&&!!r.closest('.tylist')):!p.hidden){const k=r.dataset.rid||r;total.add(k);if(ok)shown.add(k)}});
      p.querySelectorAll('details').forEach(d=>{if(!act){d.classList.remove('rs-off');if(d.dataset.rsOpen){d.open=false;delete d.dataset.rsOpen}return}
        const rows=d.querySelectorAll('tbody tr, ul.notes > li, ul.chrono > li, .twr');if(!rows.length){d.classList.toggle('rs-off',!hit(d.querySelector('summary')?d.querySelector('summary').textContent:''));return}
        const any=[...rows].some(r=>!r.classList.contains('rs-off'));d.classList.toggle('rs-off',!any);if(any&&!d.open){d.open=true;d.dataset.rsOpen='1'}});
      p.querySelectorAll('table.twt').forEach(t=>{const rs=t.querySelectorAll('tbody tr');if(rs.length)t.classList.toggle('rs-off',act&&![...rs].some(r=>!r.classList.contains('rs-off')))})});
    /* Hide a heading when nothing beneath it matches. Walks every level of the Records tab's
       hierarchy - state (h3.stsec), county (h3.sub) and section (h4.gsec) - and looks at the
       rows inside the whole run beneath each heading, wrappers included, rather than only at
       its immediate siblings. */
    const ROWSEL='tbody tr, ul.notes > li, ul.chrono > li, .twr';
    const LV={'H3:stsec':1,'H3:sub':2,'H4:gsec':3};
    const lvlOf=e=>{if(e.tagName==='H3'&&e.classList.contains('stsec'))return 1;
      if(e.tagName==='H3'&&e.classList.contains('sub'))return 2;
      if(e.tagName==='H4'&&e.classList.contains('gsec'))return 3;return 0};
    panels().forEach(p=>{
      const heads=[...p.querySelectorAll('h3.stsec, h3.sub, h4.gsec')];
      if(!act){heads.forEach(h=>h.classList.remove('rs-off'));return}
      heads.forEach(h=>{const lv=lvlOf(h);let e=h.nextElementSibling,has=false,any=false;
        while(e){const el=lvlOf(e);if(el&&el<=lv)break;
          const rows=e.matches(ROWSEL)?[e]:[...e.querySelectorAll(ROWSEL)];
          if(rows.length){has=true;if(rows.some(r=>!r.classList.contains('rs-off')))any=true}
          e=e.nextElementSibling}
        h.classList.toggle('rs-off',has&&!any)})});
    /* A plain message when a search matches nothing at all, so the tab is never just headings. */
    panels().forEach(p=>{if(p.hidden)return;
      let m=p.querySelector('p.rsnone');
      if(!m){m=document.createElement('p');m.className='rsnone';m.textContent='No matching records found.';p.appendChild(m)}
      const none=act&&![...p.querySelectorAll(ROWSEL)].some(r=>!r.classList.contains('rs-off'));
      m.hidden=!none});
    n.textContent=!act||box.hidden?'':total.size?shown.size+' of '+total.size+(total.size===1?' record matches':' records match'):'no records to search here'}finally{busy=false}}
  window.rsRun=run;
  let tm=0;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(run,150)});
  q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){e.stopPropagation();q.value='';run()}});
  x.onclick=()=>{q.value='';run();q.focus()};
  /* re-apply after the lists are rebuilt (filters, year slider, ordering) */
  let mt=0;new MutationObserver(()=>{if(busy)return;clearTimeout(mt);mt=setTimeout(run,60)}).observe(document.getElementById('records'),{childList:true,subtree:true});
  document.addEventListener('click',e=>{if(e.target.closest('.ordseg button, #records .tabs button, a[data-tab], #idxback'))setTimeout(run,0)});
  run()})();

/* ---- Research management, Phase 1: Admin / Research Mode, record assignment, profiles, family groups, saving ---- */
const RESEARCH_SEED=null; /* paste the "JS Data Snippet" here to ship saved research with the page */
const RS=(()=>{
  const KEY='kentmap-research-v1';
  let curSet=null,selKey='',hiMap=null,hiFound=0,lastG=null,bypass=false,db={version:1,profiles:[],familyGroups:[]},storeOK=true,adm=false,filt='all',sel=new Map(),mg={tab:'profiles',edit:null,draft:null};
  const $=id=>document.getElementById(id);
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const S=(v,n)=>String(v==null?'':v).slice(0,n||2000);
  const CF=v=>v==='Proven'?'Proven':'Probable';
  const list=v=>Array.isArray(v)?v.map(x=>S(x,200)).filter(Boolean):String(v||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);
  function clean(d){if(!d||typeof d!=='object'||(!Array.isArray(d.profiles)&&!Array.isArray(d.familyGroups)))throw new Error('This is not a Research JSON file (no profiles or familyGroups).');
    const seen=new Set();
    const profiles=(d.profiles||[]).filter(p=>p&&typeof p==='object').map(p=>{let id=S(p.id,60)||uid('p_');while(seen.has(id))id=uid('p_');seen.add(id);
      return {id,fullName:S(p.fullName,200),spellingVariants:list(p.spellingVariants),birthDeathDates:S(p.birthDeathDates,200),locations:list(p.locations),bioSummary:S(p.bioSummary,4000),
        assignedRecords:(Array.isArray(p.assignedRecords)?p.assignedRecords:[]).filter(a=>a&&a.recordId).map(a=>({recordId:S(a.recordId,60),confidence:CF(a.confidence),explanation:S(a.explanation,600),ref:{y:S(a.ref&&a.ref.y,60),t:S(a.ref&&a.ref.t,60),c:S(a.ref&&a.ref.c,300),d:S(a.ref&&a.ref.d,400),p:S(a.ref&&a.ref.p,200),mk:list(a.ref&&a.ref.mk).slice(0,12)}}))}});
    const gs=new Set();
    const familyGroups=(d.familyGroups||[]).filter(g=>g&&typeof g==='object').map(g=>{let id=S(g.id,60)||uid('fg_');while(gs.has(id))id=uid('fg_');gs.add(id);
      return {id,title:S(g.title,200),dates:S(g.dates,200),locations:list(g.locations),summary:S(g.summary,4000),
        members:(Array.isArray(g.members)?g.members:[]).filter(m=>m&&typeof m==='object').map(m=>({profileId:S(m.profileId,60),name:S(m.name,200),relationship:S(m.relationship,300),confidence:CF(m.confidence),citation:S(m.citation,600)}))}});
    return {version:1,profiles,familyGroups}}
  /* ourfamilytree.net: research comes from the server (RESEARCH in data.js); the site has no editing */
  function load(){try{db=clean(RESEARCH)}catch(e){}}
  function save(){db.savedAt=new Date().toISOString();try{localStorage.setItem(KEY,JSON.stringify(db));storeOK=true}catch(e){storeOK=false}status();refresh()}
  const nAssign=()=>{const s=new Set();db.profiles.forEach(p=>p.assignedRecords.forEach(a=>s.add(a.recordId)));return s.size};
  function status(msg){const el=$('rsstat');if(!el)return;el.textContent=(msg?msg+' · ':'')+db.profiles.length+' profile'+(db.profiles.length===1?'':'s')+' · '+db.familyGroups.length+' family group'+(db.familyGroups.length===1?'':'s')+' · '+nAssign()+' assigned record'+(nAssign()===1?'':'s');
    const w=$('rswarn');if(w)w.hidden=storeOK}
  const assignedOf=rid=>{const o=[];db.profiles.forEach(p=>p.assignedRecords.forEach(a=>{if(a.recordId===rid)o.push({p,a})}));return o};
  /* ----- record rows ----- */
  /* each row carries its record id (data-rid, from sids()) */
  const rowInfo=tr=>tr.dataset.rid?{id:tr.dataset.rid}:null;
  function decorate(){document.querySelectorAll('#p-year tbody tr').forEach(tr=>{tr.querySelectorAll('.rsw,.asl').forEach(n=>n.remove());tr.classList.remove('rs-sel');
    const info=rowInfo(tr);if(!info)return;if(!adm)return;
    const w=document.createElement('label');w.className='rsw';w.innerHTML='<input type="checkbox" class="rsel" aria-label="Select this record for assignment">';w.firstChild.checked=sel.has(info.id);tr.children[0].insertBefore(w,tr.children[0].firstChild);
    tr.classList.toggle('rs-sel',sel.has(info.id));
    const as=assignedOf(info.id);if(as.length){const d=document.createElement('div');d.className='asl';d.textContent='Assigned: '+as.map(x=>(x.p.fullName||'(unnamed)')+' ('+x.a.confidence+')').join('; ');tr.children[Math.min(3,tr.children.length-1)].appendChild(d)}})}
  window.__asFilter=()=>{const a=adm&&filt!=='all'?(r=>{const id=r.dataset&&r.dataset.rid;if(!id)return true;const x=assignedOf(id).length>0;return filt==='assigned'?x:!x}):null,q=curSet?(r=>{const id=r.dataset&&r.dataset.rid;return !id||curSet.has(id)}):null;return a||q?(r=>(!a||a(r))&&(!q||q(r))):null};
  const rerun=()=>{if(window.rsRun)window.rsRun()};
  /* ----- admin mode ----- */
  function setAdm(on){adm=on;$('rsadm').setAttribute('aria-pressed',on);$('rsadm').textContent=on?'Admin / Research Mode: On':'Admin / Research Mode';$('rstools').hidden=!on;
    if(!on){sel.clear();filt='all';document.querySelectorAll('#rspills button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f==='all'))}
    if(on&&typeof ordMode!=='undefined'&&ordMode!=='year')setOrd('year');else buildYearList();
    updBar();rerun()}
  /* ----- assignment bar ----- */
  function proSel(){const cur=$('aspro').value;$('aspro').innerHTML='<option value="">Choose a profile…</option>'+db.profiles.map(p=>`<option value="${esc(p.id)}">${esc(p.fullName||'(unnamed)')}</option>`).join('')+'<option value="__new">＋ Create a new profile…</option>';if([...$('aspro').options].some(o=>o.value===cur))$('aspro').value=cur;$('asnew').hidden=$('aspro').value!=='__new'}
  function updBar(){const bar=$('asbar');const n=sel.size;bar.hidden=!(adm&&n);if(!adm||!n){document.body.classList.remove('hasbar');return}
    document.body.classList.add('hasbar');setTimeout(fitBar,0);$('asn').textContent=n+' record'+(n===1?'':'s')+' selected';proSel();
    $('aspanel').innerHTML=[...sel.entries()].map(([id,s])=>`<div class="asrow" data-rid="${id}"><div class="asm"><b>${esc(s.y)}</b> ${esc(s.t)} &middot; ${esc((s.c+' '+s.d).slice(0,170))}${(s.c+s.d).length>170?'…':''}</div><select class="ascf" aria-label="Confidence for this record"><option${s.cf==='Probable'?' selected':''}>Probable</option><option${s.cf==='Proven'?' selected':''}>Proven</option></select><input class="asex" maxlength="300" placeholder="One-sentence explanation (required)" value="${esc(s.ex||'')}"></div>`).join('')}
  const fitBar=()=>{const b=$('asbar');if(b&&!b.hidden)document.body.style.setProperty('--asbh',(b.offsetHeight+16)+'px')};
  function assignGo(){const err=$('aserr');err.textContent='';let pid=$('aspro').value,p=null;
    if(!pid){err.textContent='Choose a profile, or choose “Create a new profile…”.';return}
    if(pid==='__new'){const nm=$('asnew').value.trim();if(!nm){err.textContent='Type the new profile’s full name.';$('asnew').focus();return}}
    const miss=[...sel.entries()].find(([id,s])=>!(s.ex||'').trim());if(miss){err.textContent='Each record needs a one-sentence explanation.';const r=document.querySelector(`#aspanel .asrow[data-rid="${miss[0]}"] .asex`);if(r)r.focus();return}
    if(pid==='__new'){p={id:uid('p_'),fullName:$('asnew').value.trim(),spellingVariants:[],birthDeathDates:'',locations:[],bioSummary:'',assignedRecords:[]};db.profiles.push(p);$('asnew').value=''}
    else p=db.profiles.find(x=>x.id===pid);if(!p){err.textContent='That profile no longer exists.';return}
    sel.forEach((s,id)=>{const rec={recordId:id,confidence:CF(s.cf),explanation:S(s.ex.trim(),600),ref:{y:S(s.y,60),t:S(s.t,60),c:S(s.c,300),d:S(s.d,400),p:S(s.p,200),mk:(s.mk||[]).slice(0,12).map(x=>S(x,40))}};const i=p.assignedRecords.findIndex(a=>a.recordId===id);if(i>=0)p.assignedRecords[i]=rec;else p.assignedRecords.push(rec)});
    const n=sel.size;sel.clear();save();status('Assigned '+n+' to '+(p.fullName||'profile'));decorate();updBar();rerun()}
  /* ----- dialogs ----- */
  const M=()=>$('rsm');
  function dlg(html,wide){const m=M();m.querySelector('.rsmin').classList.toggle('wide',!!wide);m.querySelector('.rsmc').innerHTML=html;m.hidden=false}
  function closeDlg(){M().hidden=true;M().querySelector('.rsmc').innerHTML=''}
  function confirmBox(msg,ok){return new Promise(res=>{const c=$('rsc');c.querySelector('.rscm').textContent=msg;c.querySelector('.rsok').textContent=ok||'Delete';c.hidden=false;const done=v=>{c.hidden=true;c.querySelector('.rsok').onclick=c.querySelector('.rsno').onclick=null;res(v)};c.querySelector('.rsok').onclick=()=>done(true);c.querySelector('.rsno').onclick=()=>done(false)})}
  const prn=p=>esc(p.fullName||'(unnamed)');
  /* manager */
  function mgTabs(){return `<div class="rstabs" role="tablist"><button type="button" class="chip" data-mg="tab:profiles" aria-pressed="${mg.tab==='profiles'}">Individual Profiles (${db.profiles.length})</button><button type="button" class="chip" data-mg="tab:groups" aria-pressed="${mg.tab==='groups'}">Family Groups (${db.familyGroups.length})</button></div>`}
  function mgRender(){let h='<div class="rsmh"><h3>Profiles &amp; Family Groups</h3><button type="button" class="chip" data-mg="close">Close</button></div>'+mgTabs();
    if(mg.edit)h+=mg.tab==='profiles'?profForm():grpForm();else h+=mg.tab==='profiles'?profList():grpList();dlg(h,true)}
  function profList(){return `<p class="zhint">Profiles are research conclusions you create. Assigning a record never changes the record itself.</p><p><button type="button" class="chip prim" data-mg="newp">＋ New profile</button></p>`+(db.profiles.length?`<ul class="rslist">${db.profiles.map(p=>`<li><b>${prn(p)}</b> <span class="im">${esc(p.birthDeathDates)}${p.birthDeathDates&&p.locations.length?' · ':''}${esc(p.locations.join(', '))} · ${p.assignedRecords.length} record${p.assignedRecords.length===1?'':'s'}</span> <button type="button" class="chip" data-mg="editp:${esc(p.id)}">Edit</button></li>`).join('')}</ul>`:'<p class="zhint">No profiles yet. Create one here, or from the “Assign Selected Records” bar in Admin mode.</p>')}
  function profForm(){const d=mg.draft,p=d;const grp=db.familyGroups.filter(g=>g.members.some(m=>m.profileId===p.id));
    const recs=p.assignedRecords.map((a,i)=>`<div class="asrow mgrec" data-i="${i}"><div class="asm"><b>${esc(a.ref.y)}</b> ${esc(a.ref.t)} &middot; ${esc((a.ref.c+' '+a.ref.d).slice(0,200))}</div><select class="ascf"><option${a.confidence==='Probable'?' selected':''}>Probable</option><option${a.confidence==='Proven'?' selected':''}>Proven</option></select><input class="asex" maxlength="300" value="${esc(a.explanation)}" placeholder="Explanation"><div class="rsrr"><select class="rsre" aria-label="Reassign this record to another profile"><option value="">Reassign to…</option>${db.profiles.filter(x=>x.id!==p.id).map(x=>`<option value="${esc(x.id)}">${prn(x)}</option>`).join('')}</select><button type="button" class="chip" data-mg="reas:${i}">Reassign</button><button type="button" class="chip" data-mg="unas:${i}">Unassign</button></div></div>`).join('');
    return `<h4>${mg.edit==='new'?'New profile':'Edit profile'}</h4><div class="rsform"><label>Full name<input id="pf-name" value="${esc(p.fullName)}"></label><label>Spelling variants (comma-separated)<input id="pf-var" value="${esc(p.spellingVariants.join(', '))}"></label><label>Birth / death dates<input id="pf-dates" value="${esc(p.birthDeathDates)}" placeholder="e.g. b. c1757; d. c1833"></label><label>Locations (comma-separated)<input id="pf-loc" value="${esc(p.locations.join(', '))}"></label><label>Biographical summary<textarea id="pf-bio" rows="4">${esc(p.bioSummary)}</textarea></label></div>
    <h4>Assigned records (${p.assignedRecords.length})</h4>${recs||'<p class="zhint">No records assigned. Use Admin mode on the Records tab to assign some.</p>'}
    ${grp.length?`<p class="zhint">In family groups: ${grp.map(g=>esc(g.title||'(untitled)')).join('; ')}</p>`:''}<p id="rserr" class="aserr"></p><p class="rsact"><button type="button" class="chip prim" data-mg="savep">Save profile</button><button type="button" class="chip" data-mg="cancel">Cancel</button>${mg.edit!=='new'?'<button type="button" class="chip dng" data-mg="delp">Delete profile…</button>':''}</p>`}
  function readProf(){const d=mg.draft;if(!$('pf-name'))return;d.fullName=$('pf-name').value.trim();d.spellingVariants=list($('pf-var').value);d.birthDeathDates=$('pf-dates').value.trim();d.locations=list($('pf-loc').value);d.bioSummary=$('pf-bio').value.trim();
    document.querySelectorAll('.mgrec').forEach(r=>{const a=d.assignedRecords[+r.dataset.i];if(a){a.confidence=CF(r.querySelector('.ascf').value);a.explanation=r.querySelector('.asex').value.trim()}})}
  function grpList(){return `<p class="zhint">Family groups hold the relationships you document. Nothing is inferred from names or dates, and one person may be in several groups (for example family of origin and marital family).</p><p><button type="button" class="chip prim" data-mg="newg">＋ New family group</button></p>`+(db.familyGroups.length?`<ul class="rslist">${db.familyGroups.map(g=>`<li><b>${esc(g.title||'(untitled)')}</b> <span class="im">${esc(g.dates)}${g.dates&&g.locations.length?' · ':''}${esc(g.locations.join(', '))} · ${g.members.length} member${g.members.length===1?'':'s'}</span> <button type="button" class="chip" data-mg="editg:${esc(g.id)}">Edit</button></li>`).join('')}</ul>`:'<p class="zhint">No family groups yet.</p>')}
  function memRow(m,i){return `<div class="asrow mgmem" data-i="${i}"><div class="rsrr"><select class="mpro" aria-label="Person"><option value="">Not a profile (type a name)</option>${db.profiles.map(p=>`<option value="${esc(p.id)}"${p.id===m.profileId?' selected':''}>${prn(p)}</option>`).join('')}</select><input class="mnm" placeholder="Name (if not a profile)" value="${esc(m.name)}"></div><div class="rsrr"><input class="mrel" placeholder="Documented relationship (e.g. husband of, son of)" value="${esc(m.relationship)}"><select class="ascf mcf"><option${m.confidence==='Probable'?' selected':''}>Probable</option><option${m.confidence==='Proven'?' selected':''}>Proven</option></select></div><input class="mcit asex" placeholder="Supporting citation (required)" value="${esc(m.citation)}"><div class="rsrr"><button type="button" class="chip" data-mg="delm:${i}">Remove member</button></div></div>`}
  function grpForm(){const g=mg.draft;return `<h4>${mg.edit==='new'?'New family group':'Edit family group'}</h4><div class="rsform"><label>Title<input id="gf-title" value="${esc(g.title)}" placeholder="e.g. Family of origin of …"></label><label>Dates<input id="gf-dates" value="${esc(g.dates)}"></label><label>Locations (comma-separated)<input id="gf-loc" value="${esc(g.locations.join(', '))}"></label><label>Summary<textarea id="gf-sum" rows="3">${esc(g.summary)}</textarea></label></div><h4>Members (${g.members.length})</h4><p class="zhint">Enter only relationships a record documents. Confidence applies to the relationship.</p>${g.members.map(memRow).join('')}<p><button type="button" class="chip" data-mg="addm">＋ Add member</button></p><p id="rserr" class="aserr"></p><p class="rsact"><button type="button" class="chip prim" data-mg="saveg">Save family group</button><button type="button" class="chip" data-mg="cancel">Cancel</button>${mg.edit!=='new'?'<button type="button" class="chip dng" data-mg="delg">Delete family group…</button>':''}</p>`}
  function readGrp(){const g=mg.draft;if(!$('gf-title'))return;g.title=$('gf-title').value.trim();g.dates=$('gf-dates').value.trim();g.locations=list($('gf-loc').value);g.summary=$('gf-sum').value.trim();
    document.querySelectorAll('.mgmem').forEach(r=>{const m=g.members[+r.dataset.i];if(!m)return;m.profileId=r.querySelector('.mpro').value;m.name=r.querySelector('.mnm').value.trim();m.relationship=r.querySelector('.mrel').value.trim();m.confidence=CF(r.querySelector('.mcf').value);m.citation=r.querySelector('.mcit').value.trim()})}
  const clone=o=>JSON.parse(JSON.stringify(o));
  async function mgAct(a){const t=mg.tab;
    if(a==='close'){closeDlg();decorate();return}
    if(a.startsWith('tab:')){mg.tab=a.slice(4);mg.edit=null;mgRender();return}
    if(a==='cancel'){mg.edit=null;mg.draft=null;mgRender();return}
    if(a==='newp'){mg.edit='new';mg.draft={id:uid('p_'),fullName:'',spellingVariants:[],birthDeathDates:'',locations:[],bioSummary:'',assignedRecords:[]};mgRender();return}
    if(a.startsWith('editp:')){const p=db.profiles.find(x=>x.id===a.slice(6));if(p){mg.edit=p.id;mg.draft=clone(p);mgRender()}return}
    if(a==='savep'){readProf();const d=mg.draft;if(!d.fullName){$('rserr').textContent='A profile needs a full name.';return}
      if(d.assignedRecords.some(r=>!r.explanation)){$('rserr').textContent='Every assigned record needs an explanation.';return}
      const i=db.profiles.findIndex(x=>x.id===d.id);if(i>=0)db.profiles[i]=d;else db.profiles.push(d);save();mg.edit=null;mg.draft=null;mgRender();return}
    if(a==='delp'){readProf();const d=mg.draft,n=db.familyGroups.filter(g=>g.members.some(m=>m.profileId===d.id)).length;
      if(await confirmBox('Delete the profile “'+(d.fullName||'unnamed')+'”? Its '+d.assignedRecords.length+' record assignment(s) will be removed'+(n?' and it will be unlinked from '+n+' family group(s) (names kept)':'')+'. The original records are not changed.','Delete profile')){
        db.familyGroups.forEach(g=>g.members.forEach(m=>{if(m.profileId===d.id){m.profileId='';if(!m.name)m.name=d.fullName}}));db.profiles=db.profiles.filter(x=>x.id!==d.id);save();mg.edit=null;mg.draft=null;mgRender()}return}
    if(a.startsWith('unas:')){readProf();mg.draft.assignedRecords.splice(+a.slice(5),1);mgRender();return}
    if(a.startsWith('reas:')){readProf();const i=+a.slice(5),row=document.querySelector(`.mgrec[data-i="${i}"] .rsre`),to=row&&row.value;if(!to){$('rserr').textContent='Choose the profile to reassign to.';return}
      const q=db.profiles.find(x=>x.id===to),rec=mg.draft.assignedRecords[i];if(!q||!rec)return;
      const j=q.assignedRecords.findIndex(x=>x.recordId===rec.recordId);if(j>=0)q.assignedRecords[j]=rec;else q.assignedRecords.push(rec);
      mg.draft.assignedRecords.splice(i,1);const k=db.profiles.findIndex(x=>x.id===mg.draft.id);if(k>=0)db.profiles[k]=mg.draft;save();status('Reassigned to '+(q.fullName||'profile'));mgRender();return}
    if(a==='newg'){mg.edit='new';mg.draft={id:uid('fg_'),title:'',dates:'',locations:[],summary:'',members:[]};mgRender();return}
    if(a.startsWith('editg:')){const g=db.familyGroups.find(x=>x.id===a.slice(6));if(g){mg.edit=g.id;mg.draft=clone(g);mgRender()}return}
    if(a==='addm'){readGrp();mg.draft.members.push({profileId:'',name:'',relationship:'',confidence:'Probable',citation:''});mgRender();return}
    if(a.startsWith('delm:')){readGrp();mg.draft.members.splice(+a.slice(5),1);mgRender();return}
    if(a==='saveg'){readGrp();const g=mg.draft;if(!g.title){$('rserr').textContent='A family group needs a title.';return}
      const bad=g.members.findIndex(m=>!(m.profileId||m.name)||!m.relationship||!m.citation);if(bad>=0){$('rserr').textContent='Member '+(bad+1)+': give a person, the documented relationship, and a supporting citation.';return}
      g.members.forEach(m=>{if(m.profileId&&!m.name){const p=db.profiles.find(x=>x.id===m.profileId);if(p)m.name=p.fullName}});
      const i=db.familyGroups.findIndex(x=>x.id===g.id);if(i>=0)db.familyGroups[i]=g;else db.familyGroups.push(g);save();mg.edit=null;mg.draft=null;mgRender();return}
    if(a==='delg'){readGrp();const g=mg.draft;if(await confirmBox('Delete the family group “'+(g.title||'untitled')+'”? Profiles and records are not changed.','Delete family group')){db.familyGroups=db.familyGroups.filter(x=>x.id!==g.id);save();mg.edit=null;mg.draft=null;mgRender()}return}}
  /* ----- export / import / snippet ----- */
  const exportObj=()=>({version:1,exportedAt:new Date().toISOString(),profiles:db.profiles,familyGroups:db.familyGroups});
  function dataDlg(title,note,text,fname,mime){dlg(`<div class="rsmh"><h3>${esc(title)}</h3><button type="button" class="chip" data-mg="close">Close</button></div><p class="zhint">${note}</p><textarea id="rsdata" class="rsdata" rows="12" readonly>${esc(text)}</textarea><p class="rsact"><button type="button" class="chip prim" id="rscopy">Copy to clipboard</button><span id="rscs" class="im"></span></p>`);
    $('rscopy').onclick=async()=>{const ta=$('rsdata');ta.select();let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(e2){}}$('rscs').textContent=ok?'Copied.':'Copy was blocked here: the text is selected, press Ctrl/Cmd+C.'};}
  const stamp=()=>new Date().toISOString().slice(0,10);
  function doExport(){dataDlg('Export Research JSON','Saves every profile, family group and record assignment. Copy this text into a .json file (Notepad, TextEdit) as your backup: browser storage can be lost when the page is republished.',JSON.stringify(exportObj(),null,2),'kent-research-'+stamp()+'.json','application/json')}
  function doSnippet(){const js='/* Paste this over the line  const RESEARCH_SEED=null;  in the artifact source (or ask Claude to). It loads only when this browser has no saved research. */\nconst RESEARCH_SEED = '+JSON.stringify(exportObj(),null,2)+';\n';dataDlg('Copy JS Data Snippet','Pasting this into the page source makes the research ship with the page, so it survives republishing. A browser that already has saved research keeps its own copy.',js,'research-seed-'+stamp()+'.js','text/javascript')}
  function doImport(){dlg(`<div class="rsmh"><h3>Import Research JSON</h3><button type="button" class="chip" data-mg="close">Close</button></div><p class="zhint">Choose a file exported earlier, or paste its text. Records are never changed; only profiles, family groups and assignments are read.</p><p><input type="file" id="rsfile" accept=".json,application/json"></p><textarea id="rsin" class="rsdata" rows="9" placeholder="…or paste the JSON here"></textarea><p class="rsact"><label><input type="radio" name="rsmode" value="merge" checked> Merge (add new items, keep mine when an id matches)</label> <label><input type="radio" name="rsmode" value="replace"> Replace everything</label></p><p id="rserr" class="aserr"></p><p class="rsact"><button type="button" class="chip prim" id="rsgo">Import</button></p>`);
    $('rsfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('rsin').value=String(r.result||'')};r.readAsText(f)};
    $('rsgo').onclick=async()=>{let inc;try{inc=clean(JSON.parse($('rsin').value))}catch(e){$('rserr').textContent='Could not import: '+(e.message||'invalid JSON')+'.';return}
      const mode=document.querySelector('input[name=rsmode]:checked').value;
      if(mode==='replace'){if(!await confirmBox('Replace all current research ('+db.profiles.length+' profiles, '+db.familyGroups.length+' family groups) with '+inc.profiles.length+' profiles and '+inc.familyGroups.length+' family groups from the file?','Replace')) return;db={version:1,profiles:inc.profiles,familyGroups:inc.familyGroups}}
      else{const pi=new Set(db.profiles.map(p=>p.id)),gi=new Set(db.familyGroups.map(g=>g.id));inc.profiles.forEach(p=>{if(!pi.has(p.id))db.profiles.push(p)});inc.familyGroups.forEach(g=>{if(!gi.has(g.id))db.familyGroups.push(g)})}
      save();closeDlg();decorate();updBar();rerun();status('Imported')}}
  /* ----- Phase 2: selector, summary card, index sections ----- */
  const normP=t=>String(t||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[.,]/g,'').replace(/\s*(twp|township|tract)\s*$/,'').trim();
  function keysFor(profs){const idx=new Map(),m=new Map();Object.keys(TF).forEach(k=>{const n=normP(TF[k].n);if(n&&!idx.has(n))idx.set(n,k)});
    const add=t=>{const k=idx.get(normP(t));if(k&&!m.has(k))m.set(k,TF[k].n)};
    profs.forEach(p=>{p.assignedRecords.forEach(a=>add(a.ref&&a.ref.p));p.locations.forEach(add)});return [...m]}
  const profOf=key=>{if(!key)return[];if(key.startsWith('p:')){const p=db.profiles.find(x=>x.id===key.slice(2));return p?[p]:[]}
    const g=db.familyGroups.find(x=>x.id===key.slice(2));return g?g.members.map(m=>db.profiles.find(p=>p.id===m.profileId)).filter(Boolean):[]};
  /* Family groups are withdrawn from the public site for now (Step 9). The data, the admin tools and
     this code stay; set SHOW_FG to true to bring them back. */
  const SHOW_FG=false;
  const exists=key=>key.startsWith('p:')?db.profiles.some(x=>x.id===key.slice(2)):SHOW_FG&&db.familyGroups.some(x=>x.id===key.slice(2));
  const recSet=key=>{const s=new Set();profOf(key).forEach(p=>p.assignedRecords.forEach(a=>s.add(a.recordId)));return s};
  const bdg=c=>`<span class="cfb ${c==='Proven'?'pv':'pb'}">${esc(c)}</span>`;
  const mapBtns=(keys,sk)=>`<button type="button" class="chip rsmap" data-sm="${esc(sk)}">Show on Map</button>`;
  const recLi=a=>`<li class="rsli"><b>${esc(a.ref.y)}</b> ${esc(a.ref.t)} &middot; ${esc((a.ref.c||'').slice(0,120))} ${bdg(a.confidence)} <span class="ex">${esc(a.explanation)}</span></li>`;
  const groupsOf=p=>db.familyGroups.filter(g=>g.members.some(m=>m.profileId===p.id));
  const uniqRecs=profs=>{const m=new Map();profs.forEach(p=>p.assignedRecords.forEach(a=>{const o=m.get(a.recordId);if(!o||(a.confidence==='Proven'&&o.confidence!=='Proven'))m.set(a.recordId,a)}));return [...m.values()]};
  function buildSel(){const q=$('rsselq').value.trim().toLowerCase();
    const gs=(SHOW_FG?db.familyGroups:[]).filter(g=>!q||('g:'+g.id)===selKey||(g.title+' '+g.members.map(m=>m.name).join(' ')).toLowerCase().includes(q));
    const ps=db.profiles.filter(p=>!q||('p:'+p.id)===selKey||(p.fullName+' '+p.spellingVariants.join(' ')).toLowerCase().includes(q));
    let h='<option value="">All Records</option>';
    if(gs.length)h+='<optgroup label="Family Groups">'+gs.map(g=>`<option value="g:${esc(g.id)}">${esc(g.title||'(untitled)')}</option>`).join('')+'</optgroup>';
    if(ps.length)h+='<optgroup label="Identified Individuals">'+ps.map(p=>`<option value="p:${esc(p.id)}">${esc(p.fullName||'(unnamed)')}</option>`).join('')+'</optgroup>';
    if(!db.profiles.length&&!gs.length&&!q)h+='<option value="" disabled>(none published yet)</option>';
    else if(q&&!gs.length&&!ps.length)h+='<option value="" disabled>(no match)</option>';
    $('rssel').innerHTML=h;$('rssel').value=selKey&&[...$('rssel').options].some(o=>o.value===selKey)?selKey:''}
  function card(){const el=$('rscard');if(!selKey||!exists(selKey)){el.hidden=true;el.innerHTML='';return}
    const isG=selKey[0]==='g',profs=profOf(selKey);let title,kind,dates,locs,sum,mem='';
    if(isG){const g=db.familyGroups.find(x=>x.id===selKey.slice(2));title=g.title;kind='Family group';dates=g.dates;locs=g.locations;sum=g.summary;
      mem=`<p><b>Members:</b> ${g.members.map(m=>esc(m.name||'?')+(m.relationship?' ('+esc(m.relationship)+')':'')).join('; ')||'none yet'}</p>`}
    else{const p=profs[0];title=p.fullName;kind='Individual';dates=p.birthDeathDates;locs=p.locations;sum=p.bioSummary}
    const recs=uniqRecs(profs),pv=recs.filter(a=>a.confidence==='Proven').length,here=new Set();
    document.querySelectorAll('#p-year tr[data-rid]').forEach(r=>{if(curSet&&curSet.has(r.dataset.rid))here.add(r.dataset.rid)});
    el.hidden=false;el.innerHTML=`<h4>${esc(title||'(unnamed)')} <span class="im">${kind}</span></h4><p><b>Dates:</b> ${esc(dates)||'—'} &middot; <b>Locations:</b> ${esc(locs.join(', '))||'—'}</p>${sum?`<p>${esc(sum)}</p>`:''}${mem}
      <p><b>Linked records:</b> ${recs.length} (${pv} Proven, ${recs.length-pv} Probable). The records list below shows only these${recs.length?'; '+here.size+' of them fall inside the current Years, Counties and Record-types filters':''}.</p>
      ${recs.length?`<details><summary>List the linked records</summary><ul>${recs.map(recLi).join('')}</ul></details>`:''}
      <div class="rgf"><button type="button" class="chip prim" id="rsclr">Clear Selection</button><button type="button" class="chip" id="rsview">View Records</button><button type="button" class="chip rsmap" data-sm="${esc(selKey)}">Zoom to these locations</button></div>${mapNote()}`}
  function setSel(key,go,fit){selKey=key&&exists(key)?key:'';curSet=selKey?recSet(selKey):null;hiMap=selKey?locsFor(selKey):null;
    if(selKey&&typeof ordMode!=='undefined'&&ordMode!=='year')setOrd('year');
    buildSel();applyHi();card();rerun();
    setTimeout(()=>{if(!selKey)return;hiMap=locsFor(selKey);applyHi();card();if(fit!==false)fitHi()},350);
    if(go){showTab('year');const r=$('records');if(r)window.scrollTo({top:r.getBoundingClientRect().top+window.scrollY-70,behavior:'smooth'})}}
  function refresh(){if(selKey&&!exists(selKey)){selKey='';curSet=null;hiMap=null}else if(selKey){curSet=recSet(selKey);hiMap=locsFor(selKey)}buildSel();applyHi();card();renderIdxRes();if(curSet||selKey)rerun()}
  function renderIdxRes(){const fg=$('famgrp'),ig=$('indgrp');if(!fg||!ig)return;
    const open=new Set([...document.querySelectorAll('#famgrp details[open],#indgrp details[open]')].map(d=>d.dataset.k));
    fg.innerHTML=!SHOW_FG?'':db.familyGroups.length?db.familyGroups.map(g=>{const profs=g.members.map(m=>db.profiles.find(p=>p.id===m.profileId)).filter(Boolean),n=uniqRecs(profs).length;
      return `<details class="rg" data-k="g:${esc(g.id)}"${open.has('g:'+g.id)?' open':''}><summary><span>${esc(g.title||'(untitled)')}</span> <span class="im">${esc(g.dates)}${g.dates?' &middot; ':''}${g.members.length} member${g.members.length===1?'':'s'} &middot; ${n} linked record${n===1?'':'s'}</span></summary><div class="rgb">${g.summary?`<p>${esc(g.summary)}</p>`:''}${g.locations.length?`<p class="zhint">Locations: ${esc(g.locations.join(', '))}</p>`:''}
        <ul>${g.members.map(m=>`<li><b>${esc(m.name||'?')}</b> ${m.relationship?'&mdash; '+esc(m.relationship):''} ${bdg(m.confidence)} <span class="ex">Citation: ${esc(m.citation)}</span></li>`).join('')}</ul>
        <div class="rgf"><button type="button" class="chip prim" data-ra="g:${esc(g.id)}">View Family Group</button>${mapBtns(0,'g:'+g.id)}</div></div></details>`}).join(''):'<p class="zhint">No published family groups yet.</p>';
    const q=($('indq').value||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim(),words=q?q.split(' '):[];
    const hay=p=>(p.fullName+' '+p.spellingVariants.join(' ')+' '+p.birthDeathDates+' '+p.locations.join(' ')+' '+p.bioSummary+' '+p.assignedRecords.map(a=>a.explanation+' '+a.ref.c).join(' ')).toLowerCase().replace(/[^a-z0-9\s]/g,' ');
    const shown=db.profiles.filter(p=>words.every(w=>hay(p).includes(w)));
    ig.innerHTML=shown.length?shown.map(p=>{const n=p.assignedRecords.length,pv=p.assignedRecords.filter(a=>a.confidence==='Proven').length,gs=groupsOf(p);
      return `<details class="rg" data-k="p:${esc(p.id)}"${open.has('p:'+p.id)?' open':''}><summary><span>${esc(p.fullName||'(unnamed)')}</span> <span class="im">${esc(p.birthDeathDates)}${p.birthDeathDates?' &middot; ':''}${n} linked record${n===1?'':'s'} (${pv} Proven, ${n-pv} Probable)</span></summary><div class="rgb">
        ${p.spellingVariants.length?`<p class="zhint">Also written: ${esc(p.spellingVariants.join(', '))}</p>`:''}${p.locations.length?`<p class="zhint">Locations: ${esc(p.locations.join(', '))}</p>`:''}${p.bioSummary?`<p>${esc(p.bioSummary)}</p>`:''}
        ${n?`<ul>${p.assignedRecords.map(recLi).join('')}</ul>`:'<p class="zhint">No records assigned yet.</p>'}
        ${SHOW_FG?`<p class="zhint">Family groups: ${gs.length?gs.map(g=>esc(g.title||'(untitled)')).join('; '):'none'}</p>`:''}
        <div class="rgf"><button type="button" class="chip prim" data-ra="p:${esc(p.id)}">View Records</button>${mapBtns(0,'p:'+p.id)}</div></div></details>`}).join(''):(db.profiles.length?'<p class="zhint">No profile matches that search.</p>':'<p class="zhint">No published individual profiles yet.</p>');
    $('indn').textContent=words.length?shown.length+' of '+db.profiles.length:''}
  function wireP2(){
    $('rssel').onchange=()=>setSel($('rssel').value,false,true);
    wireMap();
    $('rsselq').oninput=buildSel;
    $('rscard').addEventListener('click',e=>{if(e.target.closest('#rsclr')){setSel('',false);return}if(e.target.closest('#rsview')){const r=$('records');if(r)window.scrollTo({top:r.getBoundingClientRect().top+window.scrollY-70,behavior:'smooth'});showTab('year');return}
      const m=e.target.closest('.rsmap');if(m)showOnMap(m.dataset.sm)});
    $('p-idx').addEventListener('click',e=>{const v=e.target.closest('[data-ra]');if(v){setSel(v.dataset.ra,true);return}const m=e.target.closest('.rsmap');if(m)showOnMap(m.dataset.sm)});
    $('indq').oninput=renderIdxRes}
  function goMap(k){if(typeof tfGo==='function')tfGo(k);const mp=$('map');if(mp)window.scrollTo({top:mp.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'})}
  /* ----- Phase 3: map highlighting, proof rings, filtered pop-up ----- */
  const NS='http://www.w3.org/2000/svg',mel=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
  function mkKeys(a){if(a.ref.mk&&a.ref.mk.length)return a.ref.mk;
    const row=document.querySelector('#p-year tr[data-rid="'+a.recordId+'"]');if(row&&(row.dataset.mkd||row.dataset.mk))return (row.dataset.mkd||row.dataset.mk).split(',').filter(Boolean);
    const o=[],pm=/^Place ([A-Z])$/.exec(a.ref.c||'');if(pm)o.push('m:'+pm[1]);
    const n=normP(a.ref.p);if(n)Object.keys(TF).forEach(k=>{if(normP(TF[k].n)===n&&!o.includes('t:'+k))o.push('t:'+k)});return o}
  function locsFor(key){const m=new Map();uniqRecs(profOf(key)).forEach(a=>{mkKeys(a).forEach(k=>{if(k.startsWith('e:'))return;let o=m.get(k);if(!o){o={pv:0,pb:0,recs:[]};m.set(k,o)}if(a.confidence==='Proven')o.pv++;else o.pb++;o.recs.push(a)})});return m}
  function applyHi(){const svg=$('map');if(!svg)return;
    svg.querySelectorAll('.rsring,.rsbadge').forEach(n=>n.remove());svg.querySelectorAll('g.mk').forEach(g=>g.classList.remove('rslo','rson'));hiFound=0;
    if(!hiMap||!hiMap.size)return;
    svg.querySelectorAll('g.mk').forEach(g=>{const k=g.dataset.mk,o=k&&hiMap.get(k),c=g.querySelector('circle');
      if(!o||!c){g.classList.add('rslo');return}
      hiFound++;g.classList.add('rson');
      const cx=+c.getAttribute('cx'),cy=+c.getAttribute('cy'),r=+c.getAttribute('r')||10,rr=r+5;
      const ring=mel('circle',{cx,cy,r:rr,fill:'none',stroke:'var(--accent)','stroke-width':2.5,class:'rsring '+(o.pv?'pv':'pb')});if(!o.pv)ring.setAttribute('stroke-dasharray','4 3');g.appendChild(ring);
      const n=o.pv+o.pb,bg=mel('g',{class:'rsbadge'},g),bx=cx+rr*.72,by=cy-rr*.72;
      mel('circle',{cx:bx,cy:by,r:n>9?9:7.5,fill:'var(--accent)',stroke:'var(--paper)','stroke-width':1.5},bg);const t=mel('text',{x:bx,y:by+3.2,'text-anchor':'middle',class:'rsbn'},bg);t.textContent=n;
      g.setAttribute('aria-label',(g.getAttribute('aria-label')||'').replace(/ · \d+ linked.*$/,'')+' · '+n+' linked record'+(n===1?'':'s')+' ('+(o.pv?'Proven':'Probable only')+')')});
    svg.querySelectorAll('g.mk').forEach(g=>{if(!g.classList.contains('rson'))g.classList.add('rslo')})}
  function fitHi(){const xs=[],ys=[];document.querySelectorAll('#map g.mk.rson').forEach(g=>{const c=g.querySelector('circle');if(c){xs.push(+c.getAttribute('cx'));ys.push(+c.getAttribute('cy'))}});
    if(!xs.length||typeof Z==='undefined')return;const{W,H}=VIEWS[view],sx=Math.max(...xs)-Math.min(...xs),sy=Math.max(...ys)-Math.min(...ys);
    Z.zoomTo((Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2,Math.min(1,Math.max(.3,1.2*Math.max(sx/W,sy/H))))}
  function mapNote(){if(!selKey)return'';if(!hiMap||!hiMap.size)return'<p class="zhint">None of these records has a marker on the map (they may name only a county, or no place).</p>';
    let pv=0,pb=0;hiMap.forEach(o=>{if(o.pv)pv++;else pb++});
    return `<p class="zhint">On the map: ${hiFound} marker${hiFound===1?'':'s'} ringed at the current filters (${pv} solid for Proven, ${pb} dashed for Probable only)${hiFound<hiMap.size?'; '+(hiMap.size-hiFound)+' more are hidden by the Years, Counties or Record-types filters':''}. Click a ringed marker for just these records.</p>`}
  function showOnMap(key){setSel(key,false,true);const mp=$('map');if(mp)window.scrollTo({top:mp.getBoundingClientRect().top+window.scrollY-90,behavior:'smooth'})}
  const yOf=a=>{const m=/(1[6-9]\d\d)/.exec(a.ref.y||'');return m?+m[1]:9999};
  function selName(){const p=selKey[0]==='g'?db.familyGroups.find(x=>x.id===selKey.slice(2)):db.profiles.find(x=>x.id===selKey.slice(2));return p?(p.title||p.fullName||'selection'):'selection'}
  function openSelPop(g,o){lastG=g;const lab=g.getAttribute('aria-label')||'',isT=g.classList.contains('tm'),ttl=(isT?lab.split(':')[0]:lab.replace(/ · \d+ linked.*$/,'')),nm=selName();
    const recs=o.recs.slice().sort((a,b)=>yOf(a)-yOf(b));
    const tk=(g.dataset.mk||'').startsWith('t:')?g.dataset.mk.slice(2):'';
    popShow(ttl,`<p><b>${recs.length} linked record${recs.length===1?'':'s'}</b> for <b>${esc(nm)}</b> at this location, oldest first. Ring: ${o.pv?'solid (at least one Proven record)':'dashed (Probable records only)'}. Names are as written; one name may be several men.</p><ul class="rspoplist">${recs.map(a=>`<li><b>${esc(a.ref.y)}</b> ${esc(a.ref.t)} &middot; ${esc(a.ref.c)} ${esc(a.ref.d)} ${bdg(a.confidence)}<br><span class="ex">${esc(a.explanation)}</span></li>`).join('')}</ul><p><button type="button" class="chip prim rspopall">Show all records at this location</button></p>`,()=>{if(tk&&typeof tfGo==='function')tfGo(tk)},tk?'Zoom to this township':'Done')}
  function wireMap(){const svg=$('map');if(!svg)return;
    const pick=e=>{if(!hiMap||bypass||e.defaultPrevented)return null;const g=e.target.closest&&e.target.closest('g.mk[data-mk]');if(!g)return null;const o=hiMap.get(g.dataset.mk);return o?{g,o}:null};
    svg.addEventListener('click',e=>{const h=pick(e);if(!h)return;e.stopPropagation();e.preventDefault();openSelPop(h.g,h.o)},true);
    svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const h=pick(e);if(!h)return;e.stopPropagation();e.preventDefault();openSelPop(h.g,h.o)},true);
    $('popb').addEventListener('click',e=>{const b=e.target.closest('.rspopall'),f=e.target.closest('.rspopsel');
      if(b&&lastG){const g=lastG;bypass=true;try{g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}finally{bypass=false}
        const o=hiMap&&hiMap.get(g.dataset.mk);if(o){const d=document.createElement('p');d.innerHTML='<button type="button" class="chip prim rspopsel">Show only '+esc(selName())+'&rsquo;s records here</button>';$('popb').appendChild(d)}}
      if(f&&lastG&&hiMap){const o=hiMap.get(lastG.dataset.mk);if(o)openSelPop(lastG,o)}});
    const _dr=draw;draw=function(){_dr();applyHi()}}
  /* ----- wire up ----- */
  function init(){load();
    wireP2();refresh();status();decorate();
    /* MCP App preview: the host delivers research (drafts included) and the selection after load */
    window.__oftResearch=(d,key)=>{try{db=clean(d)}catch(e){return}refresh();decorate();if(key)setSel(key,false,true)};
    if(typeof PREVIEW_SELECT==='string'&&PREVIEW_SELECT)setSel(PREVIEW_SELECT,false,true)}
  const _by=buildYearList;buildYearList=function(){_by();decorate()};
  return {init,get db(){return db}};
})();
(document.readyState==='loading'?document.addEventListener('DOMContentLoaded',RS.init):RS.init());

/* open at the top of the page (unless the link names a section), whatever scroll position the browser remembers */
/* ---- Where the page starts -------------------------------------------------------------
   The page must open at the heading, not part-way down at the map or the records. Content is
   built by script after the HTML parses, so the document grows for a second or so after load;
   without this the browser can restore an old scroll position or settle at the wrong place.
   Two rules only, and both stop the moment the reader does anything:
     - no hash in the address: hold the top until the page has finished growing, on a first
       visit and on a refresh alike;
     - a hash naming a real section (a shared link, or one of the nav links): go there, and
       put it right again once the late content has changed the offsets. This holds on a
       refresh too, so a link sent to someone still lands where it says it will.
   Nothing here touches scrolling inside the map, the dropdowns or the record tables, all of
   which scroll in their own containers. ------------------------------------------------- */
(function(){
  try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}
  /* The address decides, not how the visitor arrived: a plain address opens at the top and
     stays there on refresh; an address naming a section goes to that section, and keeps
     going there when the page is refreshed or the link is shared. */
  let target=null;
  try{if(location.hash.length>1)target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(e){}
  /* the reader is in charge from their first gesture or keypress */
  let free=false;const release=()=>{free=true};
  ['wheel','touchstart','pointerdown','keydown'].forEach(t=>addEventListener(t,release,{once:true,passive:true}));
  const settle=()=>{
    if(free)return;
    if(target){const t=document.getElementById(target.id);if(t)t.scrollIntoView({block:'start'})}
    else window.scrollTo(0,0)};
  settle();
  /* re-apply only while the page is still being built, then stop */
  requestAnimationFrame(settle);
  addEventListener('load',()=>{settle();setTimeout(settle,250);setTimeout(()=>{settle();free=true},900)});
  /* coming back via the back button restores a built page: honour the same rule once */
  addEventListener('pageshow',e=>{if(e.persisted){free=false;settle();setTimeout(()=>{settle();free=true},200)}})})();

/* ourfamilytree.net (site mockup): the View buttons set the map view by hand (choosing counties still
   picks one automatically), and on phones the Filters button shows or hides the filter panel. */
(function(){const box=document.getElementById('vbtns');
  const sync=()=>box&&box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===view));
  if(box)box.addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b||b.dataset.v===view)return;view=b.dataset.v;draw()});
  const _d=draw;draw=function(){_d();sync()};sync();
  /* desktop: hide the filter sidebar so the map takes the full width (remembered on this browser only) */
  const fh=document.getElementById('fhide');
  const fhSet=on=>{document.body.classList.toggle('fhide',on);if(fh){fh.setAttribute('aria-expanded',String(!on));fh.textContent=on?'Show filters':'Hide filters'}};
  try{if(localStorage.getItem('oft-fhide')==='1')fhSet(true)}catch(e){}
  if(fh)fh.onclick=()=>{const on=!document.body.classList.contains('fhide');fhSet(on);try{localStorage.setItem('oft-fhide',on?'1':'0')}catch(e){}};
  const fb=document.getElementById('fbtn');
  if(fb)fb.onclick=()=>{const on=document.body.classList.toggle('fopen');fb.setAttribute('aria-expanded',on);fb.textContent=on?'Hide filters':'Filters'}})();

/* ourfamilytree.net: colour theme switch. Light is the default for every new visitor; Dark and
   System are remembered in this browser when chosen (System then follows the device). Map colours
   are CSS variables, so nothing is redrawn. The <head> script applies the choice before first paint. */
(function(){const box=document.getElementById('thm');if(!box)return;const root=document.documentElement;
  const cur=()=>root.dataset.theme||'system';
  const sync=()=>box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',cur()===b.dataset.t));
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(!b)return;const t=b.dataset.t;
    if(t==='system')delete root.dataset.theme;else root.dataset.theme=t;
    try{if(t==='light')localStorage.removeItem('oft-theme');else localStorage.setItem('oft-theme',t)}catch(e){}
    sync()});sync()})();

/* Year range: the From/To sliders span every dated record in the data (the first build above ran with
   an open range), so no dated record is ever out of reach. */
(function(){const ys=allRecordRows().map(r=>+r.n).filter(n=>n>1000&&n<2100);if(!ys.length)return;
  const a=Math.min(...ys),b=Math.max(...ys);[r0,r1].forEach(r=>{r.min=a;r.max=b});r0.value=a;r1.value=b;y0=a;y1=b;
  document.getElementById('o0').textContent=a;document.getElementById('o1').textContent=b})();
/* Step 2, Record years: From and To boxes kept in step with the two handles of one slider */
(function(){const f0=document.getElementById('yf0'),f1=document.getElementById('yf1'),tr=document.querySelector('.yr2');if(!f0||!f1)return;
  const lo=+r0.min,hi=+r0.max;[f0,f1].forEach(f=>{f.min=lo;f.max=hi});
  window.yrSync=()=>{const a=Math.min(+r0.value,+r1.value),b=Math.max(+r0.value,+r1.value);
    if(document.activeElement!==f0)f0.value=a;if(document.activeElement!==f1)f1.value=b;
    if(tr){tr.style.setProperty('--a',((a-lo)/(hi-lo)*100).toFixed(2)+'%');tr.style.setProperty('--b',((b-lo)/(hi-lo)*100).toFixed(2)+'%')}};
  const put=(f,r)=>{let v=Math.round(+f.value);if(!f.value||isNaN(v))v=+r.value;v=Math.max(lo,Math.min(hi,v));
    if(f===f0)v=Math.min(v,Math.max(+r0.value,+r1.value));else v=Math.max(v,Math.min(+r0.value,+r1.value));
    if(f===f0){if(+r0.value<=+r1.value)r0.value=v;else r1.value=v}else{if(+r1.value>=+r0.value)r1.value=v;else r0.value=v}
    f.value=v;r0.dispatchEvent(new Event('input'))};
  f0.addEventListener('change',()=>put(f0,r0));f1.addEventListener('change',()=>put(f1,r1));
  [f0,f1].forEach(f=>f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();f.blur();f.dispatchEvent(new Event('change'))}}));
  yrSync()})();

/* ---- Overview map (Step 5): what the map shows at 100% -------------------------------------
   A simplified regional map drawn in the SAME projection (P) as the detailed historical map, so
   nothing moves when the level of detail changes: present-day county outlines (U.S. Census Bureau,
   OVG in overview.js), state lines, the Hudson, Passaic and Delaware (Natural Earth 1:10m),
   county and state names, and one record-count marker per county. Below 125% only this layer is
   shown; from 125% the detailed map fades in and the overview fades out (CSS on #map.zlo). The
   detailed map is drawn exactly as before underneath it: no geometry, marker or popup changes.
   Clicking a county (or its count) goes there as Go to Location does, which zooms in to the detail. */
/* ---- County names and the Records page (county-click repair B, 8 Dec 2026) ----------------------------
   A county name opens the county it names: on the overview (below 125%) as its count and its shape do, and on the
   detailed map as that county's records on the Records page (By Area). The click no longer falls through to
   whatever county lies under the letters, so a name moved off its own county to avoid crowding still opens the
   right one. Only counties this collection covers are clickable; an 1830 county with no present-day county of the
   same name at that place (Union, Pa.; Monroe, N.Y.; ...) stays plain text. */
function oftCtyName(c){const st=stateOf(c);return c.replace(/ \((NY|PA)\)$/,'')+' County'+({NY:', N.Y.',PA:', Pa.',CT:', Conn.'}[st]||'')}
/* County pop-up (Michelle, 8 Dec 2026): clicking a county (its name, its count or its shape, at any zoom) opens a pop-up
   on the map with the county's name and its county-only records: records filed under the county with no affiliated
   township. A record the data gives a township (a township key, a township it is listed with, a tax list's township,
   or an old township of REC_TW) stays with that township, even where no present-day municipality is drawn for it,
   and is not shown here. Records follow the years and record types chosen in Filters. Nothing is reclassified:
   this is display only, and the records come from the same lists as the Records page. */
function oftTwAssigned(id){if(typeof REC_TW!=='undefined'&&REC_TW[id])return true;
  const S=sids();let ix=S.T.indexOf(id);
  if(ix>=0){const r=TLR[ix];return !!r[12]||TFK.some(k=>{const t=TF[k];return (t.rat||[]).includes(r[12])||(t.tn&&!r[12]&&t.tn.test(r[4]))})}
  ix=S.A.indexOf(id);if(ix>=0){const k=RATS[ix][5];return !!k&&k!=='essexnos'}
  return false}
function oftCountyRecs(c){const o={deeds:[],rat:[],cen:[],mil:[],court:[],bmd:[],misc:[]};if(!window.cmData)return o;
  const g=ctyOnlyRows(c),want=new Set(g.nc.concat(g.nn).map(r=>r.id).filter(id=>id&&!oftTwAssigned(id))),seen=new Set();
  const take=d=>Object.keys(o).forEach(q=>(d[q]||[]).forEach(x=>{if(want.has(x[2])&&!seen.has(x[2])){seen.add(x[2]);o[q].push(x)}}));
  take(window.cmData(c));
  /* a record also listed at a stated residence in this county (REC_ALSO) comes from its own county's list */
  Object.keys(REC_ALSO).forEach(id=>{const a=REC_ALSO[id];if(a.to===c&&want.has(id)&&!seen.has(id))take(window.cmData(a.from))});
  Object.keys(o).forEach(q=>o[q].sort((x,y)=>(x[0]||9999)-(y[0]||9999)));return o}
function oftCountyPop(c){if(typeof tipHide==='function')tipHide();const o=oftCountyRecs(c),n=chronoRows(o).length;
  const body=n?`<p><b>${n} county-only ${n===1?'record':'records'}</b>: ${n===1?'it names':'they name'} this county but no township, in the years and record types chosen in Filters. AI-assisted transcriptions; check the original. Names are as written; one name may be several men.</p>`+chronoUL(o)
    :'<p>No county-only records are listed.</p>';
  popShow(oftCtyName(c),body,null);
  /* nothing further to open: only the window's own Close button is shown, and the other comes back once it closes */
  const go=document.getElementById('popgo'),pop=document.getElementById('pop');go.hidden=true;
  const mo=new MutationObserver(()=>{if(pop.hidden){go.hidden=false;mo.disconnect()}});mo.observe(pop,{attributes:true,attributeFilter:['hidden']})}
/* Autozoom restored (Michelle, 17 Dec 2026; reference: the November page and d6ee173, where clicking a county zoomed
   the map to it). Selecting a county on the map zooms in step by step:
   1. on the whole-area map (the overview), a county's name or shape zooms to that county, exactly as choosing the
      county under Location does (tfGo): the detailed map, the 1830 township lines and the record markers appear;
   2. on the detailed map, a click on the map inside a county (not on a marker, a name or a button), or on a county's
      name, zooms in again, centred there, so crowded markers separate and their names and dates show;
   3. once the map is at AUTOZ_MAX it zooms no further by clicking (the + button still does).
   The round county-only count beside a county's name still opens the county-only pop-up (8 Dec 2026). */
const AUTOZ_MAX=1000,AUTOZ_MIN=250;
/* First county click zooms this much closer than the plain fit (preview 9.53, Michelle 18 Dec 2026: about 15-20%; 1.18 = 18%). 1 = the old fit. Only the county click uses it, not the Location list. */
const OFT_CTY_ZOOM_BOOST=1.18;
function oftZoomPct(){const v=Z.view(),b=Z.home();return b[2]/v[2]*100}
/* a client (screen) point in map units */
function oftMapPt(x,y){const m=svg.getScreenCTM();if(!m)return null;const q=svg.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(m.inverse());return[r.x,r.y]}
/* the county outline (overview or second region) */
function oftCtyPath(c){const q=CSS&&CSS.escape?CSS.escape(c):c.replace(/"/g,'\\"');
  return svg.querySelector(':scope > g.ovw path.ov-c[data-c="'+q+'"]')||svg.querySelector(':scope > g.r2 path.r2-c[data-k="'+q+'"]')}
/* which county holds a map point (by its outline), or null (water, or outside the counties drawn) */
function oftCtyHolding(m){if(!m||typeof SVGGeometryElement==='undefined'||!SVGGeometryElement.prototype.isPointInFill)return null;
  const p=svg.createSVGPoint();p.x=m[0];p.y=m[1];
  const paths=[...svg.querySelectorAll(':scope > g.r2 path.r2-c[data-k]'),...svg.querySelectorAll(':scope > g.ovw path.ov-c[data-c]')];
  for(const q of paths){let hit=false;try{hit=q.isPointInFill(p)}catch(e){}if(hit)return q.dataset.c||q.dataset.k}return null}
/* 17 Dec 2026 (Michelle): a county click also opens that county's records panel (oftCountyPop) after the zoom, with no
   second click. The zoom, boundaries, layers, markers and filters are unchanged; the panel reads the same filtered lists. */
/* 18 Dec 2026 (Michelle, option A): the panel opens only after the automatic zoom has finished. A new click cancels a panel
   still waiting. The zoom itself (steps, thresholds, 280 ms animation) is unchanged. */
function oftCountySelect(c,cx,cy){oftCountyZoom(c,cx,cy)}
/* preview 9.66 (Michelle, 18 Dec 2026 21:43 UTC): on the county overview (to 200%) a click on a county's record-count circle zooms
   in to that county, as a click on its name or shape does, and then opens its records pop-up in the same action. On the
   detailed map the circle opens the pop-up only, as before. A new click cancels a pop-up still waiting. */
/* 9.68 (Michelle, 18 Dec 2026 23:08 UTC; replaces 9.66-9.67): a record-count circle (county or township) never opens a window
   below 500%: it zooms in and centres on its area. From 500% a click opens the records window. On the county overview the
   circle zooms exactly as a click on the county does; on the detailed map below 500% it zooms to 500% centred on the county. */
var CIRC_POP_PCT=500;
function oftCountMk(c){const pct=oftZoomPct();if(pct>=CIRC_POP_PCT-.5){oftCountyPop(c);return}if(typeof tipHide==='function')tipHide();
  if(svg.classList.contains('zov')){oftCountyZoom(c);return}
  const p=oftCtyPath(c);let bb=null;try{bb=p&&p.getBBox()}catch(e){}if(!bb||!(bb.width>0))return;
  Z.zoomToPct(bb.x+bb.width/2,bb.y+bb.height/2,CIRC_POP_PCT)}
function oftCountyZoom(c,cx,cy){if(typeof tipHide==='function')tipHide();
  const zv=svg.classList.contains('zov'),pct=oftZoomPct();
  if(zv){
    /* step 1: the whole county. The counties the Location list zooms to go exactly that way */
    const s=document.getElementById('tfsel');
    if(window.CMLL&&CMLL[c]&&s&&[...s.options].some(o=>o.value==='c:'+c)){s.value='c:'+c;window.__ctyBoost=OFT_CTY_ZOOM_BOOST;s.dispatchEvent(new Event('change'));window.__ctyBoost=0;return}
    /* any other county (Hunterdon, Connecticut, Pennsylvania, the second region): its outline, fitted to the map */
    const p=oftCtyPath(c);let bb=null;try{bb=p&&p.getBBox()}catch(e){}
    if(bb&&bb.width>0){const b=Z.home(),f=Math.max(bb.width/b[2],bb.height/b[3])*1.15;
      const want=Math.max(AUTOZ_MIN,Z.detailPct(),Math.min(600,100/f*OFT_CTY_ZOOM_BOOST));Z.zoomToPct(bb.x+bb.width/2,bb.y+bb.height/2,want);return}
    if(cx!=null){const m=oftMapPt(cx,cy);if(m)Z.zoomToPct(m[0],m[1],Math.max(AUTOZ_MIN,Z.detailPct()))}return}
  /* step 2 and on: closer, centred where the county was clicked */
  if(pct>=AUTOZ_MAX-1||cx==null)return;
  const m=oftMapPt(cx,cy);if(!m)return;
  Z.zoomToPct(m[0],m[1],Math.min(AUTOZ_MAX,Math.max(pct*2,AUTOZ_MIN)))}
/* County-only record counts (Michelle, 8 Dec 2026): a round marker, styled like the township count markers, beside
   each county's name on the map. The number is the county-only pop-up's own count (oftCountyRecs: records that name
   the county but no township, with the years and record types chosen in Filters); records filed with a historical
   township are counted with that township, not here. A county with none shows no marker (as a township with none).
   Placed after the county names, beside the name that names this county (a present-day name, else the 1830 name,
   else the historical map's label): right, left, below or above, wherever it covers no name, marker or map control.
   Drawn like the names (one size on screen) and clicked through the county-click resolver below. */
function oftCountyCount(c){return chronoRows(oftCountyRecs(c)).length}
/* 9.20 (Michelle, 9 Dec 2026): count markers no longer jump after a zoom. Each marker keeps its place beside its county's name while the map
   moves (oftCcmFollow, run with every redraw of the view), and the later re-placement keeps the same side unless that side is now taken. */
var CCM_SIDE={};
function oftCcmOwner(key,pr){const q=CSS&&CSS.escape?CSS.escape(key):key.replace(/"/g,'\\"');let t=null;
  if(pr===0)t=svg.querySelector(':scope > g.ovw g.ov-cty[data-c="'+q+'"] rect.ov-pill')||svg.querySelector(':scope > g.ovw g.ov-cty[data-c="'+q+'"] text.ov-cn')||svg.querySelector(':scope > g.r2 g.r2-cty[data-k="'+q+'"] text.r2-cn');
  else if(pr===1){const g=svg.querySelector('g.c30lab[data-cgo="'+q+'"]');t=g&&g.querySelector('text')}
  else if(pr===2)t=svg.querySelector('text.cntylabel[data-cgo="'+q+'"]');return t}
function oftCcmFollow(){const g=svg.querySelector(':scope > g.ccm');if(!g)return;const ctm=svg.getScreenCTM();if(!ctm)return;const inv=ctm.inverse();
  g.querySelectorAll('g.ccmk').forEach(k=>{const o=k._ccm;if(!o)return;let t=o.t&&o.t.isConnected?o.t:(o.t=oftCcmOwner(o.key,o.pr));if(!t)return;
    /* its name is no longer on the map (the overview's names when zooming in): the marker waits, unseen, for the new layout */
    const r=t.getBoundingClientRect(),gone=!r.width||(!!t.closest('g.ovw')&&!svg.classList.contains('zov'));k.style.visibility=gone?'hidden':'';if(gone)return;
    const q=svg.createSVGPoint();q.x=r.left+o.x[0]*r.width+o.x[1];q.y=r.top+o.y[0]*r.height+o.y[1];const m=q.matrixTransform(inv);
    k.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) scale(var(--ok,1))`})}
function oftCountyMarks(occ,sr,zv){const old=svg.querySelector(':scope > g.ccm');if(old)old.remove();
  /* only the part of the map that is on show (the map's box can clip it, as in the expanded view on a phone) */
  {const pb=svg.parentNode&&svg.parentNode.getBoundingClientRect?svg.parentNode.getBoundingClientRect():null;
    if(pb&&pb.width){const l=Math.max(sr.left,pb.left),t=Math.max(sr.top,pb.top),r=Math.min(sr.right,pb.right),b=Math.min(sr.bottom,pb.bottom);sr={left:l,top:t,right:r,bottom:b,width:r-l,height:b-t}}}
  const ctm=svg.getScreenCTM();if(!ctm||!sr.width)return;const inv=ctm.inverse();
  const vis=t=>{for(let n=t;n&&n!==svg;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false}return true};
  const inV=r=>r.right>sr.left&&r.left<sr.right&&r.bottom>sr.top&&r.top<sr.bottom;
  const best={};
  const add=(t,key,pr)=>{if(!t||!key||(best[key]&&best[key].pr<=pr)||!vis(t)||!cActive(key))return;let r=t.getBoundingClientRect();
    /* far out the overview's names are blank and only the counts were shown: the marker stands at the name's own point */
    if(!r.width&&t.tagName==='text'&&!t.textContent){const m=t.getScreenCTM();if(!m)return;const q=svg.createSVGPoint();q.x=+t.getAttribute('x');q.y=+t.getAttribute('y')-5;const s=q.matrixTransform(m);r={left:s.x,right:s.x,top:s.y,bottom:s.y,width:0,height:0,pt:1};pr=3}
    else if(!r.width)return;if(!inV(r))return;best[key]={r,pr,t}};
  if(zv)svg.querySelectorAll(':scope > g.ovw g.ov-cty[data-c]').forEach(g=>add(g.querySelector('rect.ov-pill')||g.querySelector('text.ov-cn'),g.dataset.c,0));
  svg.querySelectorAll(':scope > g.r2 g.r2-cty[data-k]').forEach(g=>add(g.querySelector('text.r2-cn'),g.dataset.k,0));
  svg.querySelectorAll('g.c30lab[data-cgo]').forEach(g=>add(g.querySelector('text'),g.dataset.cgo,1));
  if(!zv)svg.querySelectorAll('text.cntylabel[data-cgo]').forEach(t=>add(t,t.dataset.cgo,2));
  /* the map's own controls (zoom buttons, messages) are kept clear too */
  const box=svg.parentNode,ctl=box?[...box.children].filter(e=>e!==svg&&!e.classList.contains('basemap')&&getComputedStyle(e).position==='absolute').map(e=>e.getBoundingClientRect()).filter(r=>r.width&&inV(r)):[];
  /* in the expanded view the control panel and its buttons float over the map */
  if(document.documentElement.classList.contains('mapx'))document.querySelectorAll('#mxbar,.fp-col').forEach(e=>{if(getComputedStyle(e).display==='none')return;const r=e.getBoundingClientRect();if(r.width&&inV(r))ctl.push(r)});
  /* what is drawn and visible now (the label pass also counts names faded out at this zoom, which would leave no room) */
  const vc=new Map(),seen=n=>{if(!n||n===svg)return true;if(vc.has(n))return vc.get(n);const cs=getComputedStyle(n);
    const v=cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>=.05&&seen(n.parentNode);vc.set(n,v);return v};
  const busy=[];svg.querySelectorAll('text,circle,rect.ov-pill,g.taxsq rect,[data-rid]').forEach(t=>{if(t.closest('g.ccm'))return;
    if(t.tagName==='text'&&!t.textContent.trim())return;const r=t.getBoundingClientRect();if(!r.width||!inV(r)||!seen(t))return;busy.push({r,t})});
  /* the marker's own name may touch its box, never be covered (the circle sits clear of it) */
  const clash=(b,own)=>busy.some(x=>{const o=x.r;if(x.t===own)return b.left+4<o.right&&b.right-4>o.left&&b.top+4<o.bottom&&b.bottom-4>o.top;
    return b.left<o.right+2&&b.right>o.left-2&&b.top<o.bottom+2&&b.bottom>o.top-2})||ctl.some(o=>b.left<o.right+2&&b.right>o.left-2&&b.top<o.bottom+2&&b.bottom>o.top-2);
  const g=el('g',{class:'ccm'});
  Object.keys(best).forEach(key=>{const n=oftCountyCount(key);if(!n)return;const{r,t:own}=best[key];
    const R=n>99?14:12,H=R+4,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2,sp=4+R;
    const C=r.pt?[[cx,cy]]:[];
    /* on the name's own line first (right, then left, a little further out each time), then under or over it */
    if(!r.pt){[0,8,16].forEach(d=>C.push([r.right+sp+d,cy],[r.left-sp-d,cy]));
      [[cx,r.bottom+sp-2],[cx,r.top-sp+2],[r.right+sp-6,r.bottom+R-2],[r.left-sp+6,r.bottom+R-2],[r.right+sp-6,r.top-R+2],[r.left-sp+6,r.top-R+2],[cx,r.bottom+sp+8],[cx,r.top-sp-8]].forEach(q=>C.push(q))}
    /* 9.20 (Michelle, 9 Dec 2026): the place chosen last time is tried first, so a marker stays beside its name after a zoom instead of hopping to another side */
    const ord=C.map((q,i)=>i),ls=CCM_SIDE[key];if(ls!=null&&ls<C.length){ord.splice(ls,1);ord.unshift(ls)}
    let at=null;for(const i of ord){const[x,y]=C[i];const b={left:x-H,right:x+H,top:y-H,bottom:y+H};
      if(b.left<sr.left+2||b.right>sr.right-2||b.top<sr.top+2||b.bottom>sr.bottom-2)continue;if(!clash(b,own)){at=[x,y,b,i];break}}
    /* preview 9.58 (county overview only): on a phone Essex (the largest count) found no spot clear of every town and river name and was left off the map.
       A second try keeps clear only of county names, other counts and the map's controls, so every county with records shows its count. */
    if(!at&&zv){const key2=x=>!x.t||(x.t.closest&&(x.t.closest('g.ov-cty,g.c30lab,g.r2-cty')||(x.t.classList&&x.t.classList.contains('cntylabel'))));
      const clash2=b=>busy.some(x=>{if(!key2(x))return false;const o=x.r;return b.left<o.right+2&&b.right>o.left-2&&b.top<o.bottom+2&&b.bottom>o.top-2})||ctl.some(o=>b.left<o.right+2&&b.right>o.left-2&&b.top<o.bottom+2&&b.bottom>o.top-2);
      for(const i of ord){const[x,y]=C[i];const b={left:x-H,right:x+H,top:y-H,bottom:y+H};
        if(b.left<sr.left+2||b.right>sr.right-2||b.top<sr.top+2||b.bottom>sr.bottom-2)continue;if(!clash2(b)){at=[x,y,b,i];break}}
      /* still nowhere: the spot beside its name that covers the least (county names count three times as much as other names),
         never another count or a control */
      if(!at){let bestA=1/0;const ov=(b,o)=>Math.max(0,Math.min(b.right,o.right)-Math.max(b.left,o.left))*Math.max(0,Math.min(b.bottom,o.bottom)-Math.max(b.top,o.top));
        for(const i of ord){const[x,y]=C[i];const b={left:x-H,right:x+H,top:y-H,bottom:y+H};
        if(b.left<sr.left+2||b.right>sr.right-2||b.top<sr.top+2||b.bottom>sr.bottom-2)continue;
        if(busy.some(q=>(!q.t||(q.t.closest&&q.t.closest('g.mk')))&&ov(b,q.r)>0)||ctl.some(o=>ov(b,o)>0))continue;
        const a=busy.reduce((n,q)=>n+(q.t===own?0:ov(b,q.r)*(key2(q)?3:1)),0);if(a<bestA){bestA=a;at=[x,y,b,i]}}}}
    if(!at)return;occ.push(at[2]);busy.push({r:at[2]});
    const q=svg.createSVGPoint();q.x=at[0];q.y=at[1];const m=q.matrixTransform(inv),nm=oftCtyName(key);
    const k=el('g',{class:'ccmk',tabindex:0,role:'button','data-cgo':key,'aria-label':`${nm}: ${n} county-only ${n===1?'record':'records'}. Below 500% zooms in; from 500% opens the list.`},g);
    k.style.transform=`translate(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px) scale(var(--ok,1))`;CCM_SIDE[key]=at[3];
    /* 9.20: where it stands relative to its name (a side of the name plus a gap in screen pixels), so it can follow the name while the map zooms */
    if(!r.pt){const rel=(a,lo,hi)=>a>hi?[1,a-hi]:(a<lo?[0,a-lo]:[.5,a-(lo+hi)/2]);k._ccm={key,t:own,pr:best[key].pr,x:rel(at[0],r.left,r.right),y:rel(at[1],r.top,r.bottom)}}
    el('circle',{class:'hit',cx:0,cy:0,r:17},k);el('circle',{class:'c',cx:0,cy:0,r:R},k);
    const t=el('text',{class:'n',x:0,y:3.7,'text-anchor':'middle'},k);t.textContent=n;
    const ti=el('title',{},k);ti.textContent=`County-only records: ${n} in ${nm} (no township named). Click to zoom in; from 500% a click opens the list.`;
    k.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();oftCountMk(key)}})});
  if(g.childNodes.length)svg.appendChild(g);else g.remove()}
/* which covered county a name stands for: a present-day county of that name near the name's place (lat, lon). An 1830
   county was often larger than the present-day one (1830 Essex held Union; 1830 Queens held Nassau), so "near" is the
   present-day outline widened by three quarters of its size; a same-named county far away (Union, Pa., 1830; Monroe,
   N.Y.; Wayne, N.Y.) is not taken for the covered one. Without a place (the historical map's labels), the name alone. */
function oftCtyAt(name,a,b){const N=String(name).trim().toLowerCase();if(!N)return null;
  const keys=MUN_ORDER.filter(c=>c.replace(/ \((NY|PA)\)$/,'').toLowerCase()===N);if(!keys.length)return null;
  if(a==null)return keys.length===1?keys[0]:null;
  const[x,y]=P(a,b);let best=null;
  keys.forEach(k=>{const p=svg.querySelector('g.ovw path.ov-c[data-c="'+k+'"]')||svg.querySelector('g.r2 path.r2-c[data-k="'+k+'"]');if(!p)return;
    let bb;try{bb=p.getBBox()}catch(e){return}const m=Math.max(bb.width,bb.height)*.75;
    if(x<bb.x-m||x>bb.x+bb.width+m||y<bb.y-m||y>bb.y+bb.height+m)return;
    const d=Math.hypot(x-(bb.x+bb.width/2),y-(bb.y+bb.height/2));if(!best||d<best.d)best={d,k}});
  return best?best.k:null}
(function(){svg.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cgo]');if(!t)return;e.stopPropagation();
  /* the second click of a double-click lands while the first is still being acted on: ignore it */
  if(e.detail>1)return;if(t.classList.contains('ccmk')){oftCountMk(t.dataset.cgo)}else oftCountySelect(t.dataset.cgo,e.clientX,e.clientY)});
  /* Every county click is resolved here from the map's own geometry, at every zoom (Michelle, 8 Dec 2026: below 200% the
     clicks did not behave as above it on her device). The overview (to 200%) and the second region draw names and counts
     with CSS transforms, and some browsers (Safari) do not hit-test those reliably, so the click is not left to the
     browser's choice of element: a county name or count under the pointer (by its drawn box) wins; on the overview, the
     county outline holding the point comes next. Markers, buttons, links and township names keep their own clicks;
     a drag, or a click another handler has already taken (research selection), is left alone. */
  const NOCTY='g.mk,g.tm,g.xpl,g.respt,text.lk,text.tfc,a,button,.pin,[data-mk]';
  /* drawn and visible: not display:none, hidden, or inside a layer faded out at this zoom */
  const shown=t=>{for(let n=t;n&&n!==svg;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return false}return true};
  function ctyAtPoint(x,y,zv){let best=null;
    const pad=1,inR=r=>r.width>0&&r.height>0&&x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad;
    const lab=(g,key,r2)=>{if(!key)return;g.querySelectorAll('text,rect').forEach(t=>{if(t.classList.contains('ov-water')||t.classList.contains('r2-water'))return;
      if(!shown(t))return;const r=t.getBoundingClientRect();if(!inR(r))return;
      /* 9.19 (Michelle, 9 Dec 2026): a round count marker answers inside its circle only, not in the corners of its square box (a tap in Monmouth beside the Middlesex count opened Middlesex) */
      if(t.tagName==='circle'&&Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2)>r.width/2+pad)return;const a=r.width*r.height;
      /* 9.19: where two names or counts overlap, the one whose middle is nearest the pointer wins (was: the smallest box), so a tap on the middle of a name always opens that name */
      const d=Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2);if(!best||d<best.d-.5||(Math.abs(d-best.d)<=.5&&a<best.a))best={a,d,c:key,r2,mk:!!(t.closest&&t.closest('g.ccmk'))}})};
    svg.querySelectorAll(':scope > g.ccm g.ccmk[data-cgo]').forEach(g=>lab({querySelectorAll:()=>g.querySelectorAll('circle.hit')},g.dataset.cgo));
    svg.querySelectorAll('g.c30lab[data-cgo]').forEach(g=>lab(g,g.dataset.cgo,!!g.dataset.r2));
    if(!zv)svg.querySelectorAll('text.cntylabel[data-cgo]').forEach(t=>lab({querySelectorAll:()=>[t]},t.dataset.cgo));
    if(zv){svg.querySelectorAll(':scope > g.ovw g.ov-cty[data-c]').forEach(g=>lab(g,g.dataset.c));
      svg.querySelectorAll(':scope > g.r2 g.r2-cty[data-k]').forEach(g=>lab(g,g.dataset.k,true))}
    if(best)return best;if(!zv)return null;
    /* the county outline under the point: the second region's own counties, then the overview's */
    const ctm=svg.getScreenCTM();if(!ctm)return null;const q=svg.createSVGPoint();q.x=x;q.y=y;const m=q.matrixTransform(ctm.inverse());
    const paths=[...svg.querySelectorAll(':scope > g.r2 path.r2-c[data-k]'),...svg.querySelectorAll(':scope > g.ovw path.ov-c[data-c]')];
    if(typeof SVGGeometryElement==='undefined'||!SVGGeometryElement.prototype.isPointInFill){
      const el0=document.elementFromPoint(x,y),h=el0&&el0.closest&&el0.closest('path.ov-c[data-c],path.r2-c[data-k]');return h?{c:h.dataset.c||h.dataset.k}:null}
    for(const p of paths){let hit=false;try{hit=p.isPointInFill(m)}catch(e){}if(hit)return{c:p.dataset.c||p.dataset.k}}
    return null}
  svg.addEventListener('click',e=>{if(e.defaultPrevented)return;const top=e.target;
    if(top&&top.closest&&top.closest(NOCTY))return;
    const zv=svg.classList.contains('zov');let h=ctyAtPoint(e.clientX,e.clientY,zv);
    /* the detailed map: a click on the map itself, inside a county, zooms in further (autozoom, 17 Dec 2026) */
    if(!h&&!zv){const c=oftCtyHolding(oftMapPt(e.clientX,e.clientY));if(c)h={c}}
    if(!h)return;
    e.stopPropagation();e.preventDefault();if(e.detail>1)return;if(h.mk)oftCountMk(h.c);else oftCountySelect(h.c,e.clientX,e.clientY)},true)})();
/* the historical map's county names (MORRIS, ESSEX (now Union), ORANGE, N.Y. ...): each opens the county it names */
function oftTagCountyLabels(){svg.querySelectorAll('text.cntylabel').forEach(t=>{if(t.dataset.cgo!==undefined||t.dataset.cgo0)return;
  const k=oftCtyAt(t.dataset.nm||t.textContent);if(!k){t.dataset.cgo0='1';return}t.dataset.cgo=k;
  const ti=document.createElementNS('http://www.w3.org/2000/svg','title');ti.textContent=oftCtyName(k)+': click to zoom in to it';t.appendChild(ti)})}
const OVW=(function(){
  const NJC=new Set(['Essex','Morris','Passaic','Bergen','Union','Sussex']);
  const NYC=new Set(typeof NYSET!=='undefined'?NYSET:[]);
  /* New York City boroughs are too small for a name inside: a pill in open water, joined by a leader line */
  const PILL={Bronx:[40.985,-73.705,'Bronx'],'New York':[40.905,-73.545,'New York','(Manhattan)'],Queens:[40.545,-73.60,'Queens'],
    Kings:[40.50,-73.80,'Kings','(Brooklyn)'],Richmond:[40.485,-74.035,'Richmond','(Staten Island)']};
  const STL=[[41.56,-74.70,'NEW YORK'],[40.405,-74.67,'NEW JERSEY']];
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rng=r=>'M'+r.map(p=>P(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join('L')+'Z';
  const line=pts=>'M'+pts.map(p=>P(p[0],p[1]).map(n=>n.toFixed(1)).join(',')).join('L');
  /* a county the historical map covers zooms there; any other county opens its records (Records, By Area) */
  /* a county (its name, count or shape): its county-only records in a pop-up on the map (Michelle, 8 Dec 2026) */
  function goCounty(c,e){oftCountySelect(c,e&&e.clientX,e&&e.clientY)}
  const isOurs=c=>MUN_ORDER.includes(c.n)&&stateOf(c.n)===c.s;
  const isOn=c=>c.s==='NY'?nyOn.has(c.n):(typeof cActive!=='function'||cActive(c.n));
  function render(){if(typeof OVG==='undefined'||!P)return;
    const old=svg.querySelector(':scope > g.ovw');if(old)old.remove();
    let[bx,by,bw,bh]=ovBox();const sm=ovSmall(),g=el('g',{class:'ovw'+(sm?' ov-sm':'')});
    /* zoomed out past the opening view (the whole map): names keep their size on screen and are placed for that view */
    const bw0=bw;{const v=typeof Z!=='undefined'&&Z&&Z.view?Z.view():null;if(v&&v[2]>bw*1.02)[bx,by,bw,bh]=v}
    /* far out, only the counties with records are named, and further out only their counts are shown */
    const far=bw>bw0*1.3,vfar=bw>bw0*2.2;
    /* k = viewBox units per screen pixel at 100%, so text and lines keep one on-screen size on every screen */
    const k=bw/(svg.clientWidth||1000);g.style.setProperty('--ok',k.toFixed(3));
    el('rect',{x:bx-bw,y:by-bh,width:3*bw,height:3*bh,class:'ov-water'},g);
    const lands=el('g',{class:'ov-land'},g);
    OVG.c.forEach(c=>{const ours=isOurs(c),on=ours&&isOn(c);
      const e=el('path',{d:c.r.map(rng).join(''),class:'ov-c ov-'+c.s.toLowerCase()+(ours?' ov-ours':'')+(ours&&!on?' ov-off':'')},lands);
      if(ours){e.dataset.c=c.n;const t=el('title',{},e);t.textContent=c.n+' County'+(c.s==='NY'?', N.Y.':'')+' (present-day outline): show on the map'}});
    /* state lines; the New Jersey–New York line south of Yonkers runs down the Hudson and the bays, and the lines
       with Pennsylvania follow the Delaware, so those parts are drawn as water */
    const seg=(pts,wet)=>{if(pts.length>1)el('path',{d:line(pts),class:wet?'ov-riv':'ov-state','stroke-width':wet?3*k:null},g)};
    OVG.sl.forEach(l=>{if(l.w){seg(l.p,true);return}let run=[],wet=null;l.p.forEach(p=>{const w=p[0]<40.99&&p[1]>-74.27;if(wet!==null&&w!==wet){run.push(p);seg(run,wet);run=[]}wet=w;run.push(p)});seg(run,wet)});
    (OVG.rv||[]).forEach(r=>el('path',{d:line(r.p),class:'ov-riv','stroke-width':(r.n==='Hudson'?4:2.6)*k},g));
    const rl=(la,lo,t,rot)=>{const[x,y]=P(la,lo);const e=el('text',{x,y,class:'ov-rivl','text-anchor':'middle',transform:rot?`rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})`:null},g);e.textContent=t};
    rl(41.36,-73.965,'Hudson R.',-80);rl(40.905,-74.175,'Passaic R.',0);rl(40.80,-75.155,'Delaware R.',-80);
    /* the upper Delaware, its branches and the reservoirs over them (TERG, USGS), named along their own lines */
    if(typeof TERG!=='undefined'&&TERG.rv&&!vfar){
      const along=(la,lo,t,dy)=>{let best=null;const[tx,ty]=P(la,lo);
        TERG.rv.forEach(r=>{if(r.n!==t||r.r)return;const q=r.p.map(p=>P(p[0],p[1]));q.forEach((p,i)=>{const d=Math.hypot(p[0]-tx,p[1]-ty);if(!best||d<best.d)best={d,q,i}})});
        if(!best)return;const{q,i}=best,A=q[Math.max(0,i-4)],B=q[Math.min(q.length-1,i+4)];
        let a=Math.atan2(B[1]-A[1],B[0]-A[0])*180/Math.PI;if(a>90)a-=180;if(a<=-90)a+=180;const[x,y]=q[i];
        const e=el('text',{x,y:y-5*k,class:'ov-rivl ov-rivl-land','text-anchor':'middle',transform:`rotate(${a.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`},g);e.textContent=t};
      along(41.82,-75.11,'Delaware R.');along(42.12,-75.02,'E. Br. Delaware R.');along(42.15,-75.12,'W. Br. Delaware R.');
      if(!far)(TERG.res||[]).forEach(r=>{const o=r.p.reduce((a,b)=>b[0].length>a[0].length?b:a)[0];
        const[x,y]=P(o.reduce((s,p)=>s+p[0],0)/o.length,o.reduce((s,p)=>s+p[1],0)/o.length);
        const e=el('text',{x,y:y+16*k,class:'ov-rivl ov-rivl-land','text-anchor':'middle'},g);e.textContent=r.n;
        const f=el('text',{x,y:y+28*k,class:'ov-rivl ov-rivl-land ov-rivl-sub','text-anchor':'middle'},g);f.textContent='(in service '+r.y+')'})}
    if(!far)STL.forEach(([la,lo,t])=>{const[x,y]=P(la,lo);const e=el('text',{x,y,class:'ov-st','text-anchor':'middle'},g);e.textContent=t});
    /* county names (present-day), with the number of records for the counties this collection covers */
    let cnt={};try{cnt=SHELL.counts||{}}catch(e){}
    OVG.c.forEach(c=>{if(!c.l)return;const ours=isOurs(c),on=ours&&isOn(c),n=ours?cnt['c:'+c.n]:null;if(far&&!n)return;
      const[x,y]=P(c.l[0],c.l[1]),hw=(c.n.length*4+4)*k;if(x-hw<bx||x+hw>bx+bw||y<by+14*k||y>by+bh-(n?10:26)*k)return;
      /* the zoom box covers the top-left corner on wider screens: no county name under it */
      if(svg.clientWidth>720&&x-hw<bx+150*k&&y<by+240*k)return;
      let pill=sm||far?null:PILL[c.n];if(sm&&!ours)return;if(sm&&PILL[c.n]&&!n)return;
      const b=ours?el('g',{class:'ov-cty'+(on?'':' ov-off'),tabindex:0,role:'button','data-c':c.n,'aria-label':`${c.n} County${c.s==='NY'?', New York':''}: zoom in to this county`},g):g;
      if(pill){const[px,py]=P(pill[0],pill[1]),lines=pill.slice(3),hh=(lines.length?26:17)*k,ww=Math.max(pill[2].length,...lines.map(t=>t.length))*6*k+12*k;
        /* a callout box that would be cut by the edge of the map is not drawn; the county keeps its plain name (Phase 3) */
        if(px-ww/2<bx+4*k||px+ww/2>bx+bw-4*k||py-hh/2<by+4*k||py+hh/2>by+bh-4*k)pill=null}
      if(pill){const[px,py]=P(pill[0],pill[1]),lines=pill.slice(3),hh=(lines.length?26:17)*k,ww=Math.max(pill[2].length,...lines.map(t=>t.length))*6*k+12*k;
        el('path',{d:`M${x.toFixed(1)},${y.toFixed(1)}L${px.toFixed(1)},${py.toFixed(1)}`,class:'ov-lead'},b);el('circle',{cx:x,cy:y,r:2.6*k,class:'ov-dot'},b);
        el('rect',{x:px-ww/2,y:py-hh/2,width:ww,height:hh,rx:7*k,class:'ov-pill'},b);
        const tx=px;const t=el('text',{x:tx,y:py+(lines.length?-2:4)*k,class:'ov-pt','text-anchor':'middle'},b);t.textContent=pill[2];
        lines.forEach((l,i)=>{const s=el('text',{x:tx,y:py+(9.5+i*10)*k,class:'ov-ps','text-anchor':'middle'},b);s.textContent=l});
        /* the county-only count stands beside the box (oftCountyMarks), no longer inside it */
        return}
      /* 9.2 (Michelle, 7 Dec 2026): Passaic and Union, formed after 1830, are named like the other counties (brown capitals)
         with their formation year on a second line, so they read as counties without looking like 1830 counties */
      const lt=c.s==='NJ'&&OV_LATER[c.n]&&!vfar;
      const t=el('text',{x,y:y+5*k,class:'ov-cn'+(ours?'':' ov-other')+(lt?' ov-later':''),'text-anchor':'middle'},b);t.textContent=vfar?'':(lt?c.n.toUpperCase():c.n);
      if(lt){const u=document.createElementNS('http://www.w3.org/2000/svg','tspan');u.setAttribute('x',x);u.setAttribute('dy','1.15em');u.setAttribute('class','ov-sub');u.textContent='formed '+OV_LATER[c.n];t.appendChild(u)}
      /* the county's number is now its county-only count, in a round marker beside the name (oftCountyMarks, 8 Dec 2026);
         the count of all its records is no longer shown under the name */});
    svg.insertBefore(g,svg.firstChild);c30Names(g)}
  /* 1830 county names (C1830.m; Michelle's request, 2 Dec 2026): shown with the County lines 1830 layer at every zoom, in the
     1830 line colour as "NAME", one on-screen size. A name that would cover another name, a record count or a marker
     moves a line down or up, and is left out if neither is clear.
     One label system for both regions (Correction and Refinement Plan, Phase 2, 3 Dec 2026): the second region's 1830
     county names (R2L.k) are placed here too, by the same rules, and its river, lake and town names give way like the
     first region's river and terrain names. Where a present-day county name is the same as the 1830 name at that place,
     only the 1830 name is shown; the record count beside it stays, so the county can still be opened. */
  window.C30N=()=>{const o=svg.querySelector(':scope > g.ovw');if(o)c30Names(o)};
  const R2LOW='.r2-names text,.r2-tnames text';
  /* the present-day county names that can be the same as an 1830 name: overview names and the second region's names */
  const NOWNM='text.ov-cn,g.r2 text.r2-cn,g.r2 g.r2-other text';
  function c30Names(ovg){oftTagCountyLabels();const old=svg.querySelector(':scope > g.c30n');if(old)old.remove();
    svg.querySelectorAll('text.nmdup').forEach(t=>t.classList.remove('nmdup'));
    svg.querySelectorAll('text.nmcut').forEach(t=>t.classList.remove('nmcut'));
    svg.querySelectorAll('text.nmnudge').forEach(t=>{t.classList.remove('nmnudge');t.setAttribute('x',t.dataset.nx0);t.setAttribute('y',t.dataset.ny0)});
    svg.querySelectorAll('text.ohide').forEach(t=>{t.classList.remove('ohide');if(t.dataset.oy!==undefined)t.setAttribute('y',t.dataset.oy)});
    const on30=showC30&&typeof C1830!=='undefined'&&C1830.m;
    const g=el('g',{class:'c30n','pointer-events':'none'});
    /* 9.3 (Michelle, 7 Dec 2026): county names in front of the base layers (second region's terrain, lakes and rivers, the Ramapo
       layer and the 1830 lines), still behind every record marker, which is drawn later */
    {const lay=[...svg.querySelectorAll(':scope > g.ovw, :scope > g.r2, :scope > g.ram, :scope > g.c1830')];const last=lay[lay.length-1]||ovg;svg.insertBefore(g,last.nextSibling)}
    const sr=svg.getBoundingClientRect(),occ=[],shown=[];
    const zv=svg.classList.contains('zov'),vis=c=>zv?c.matches('g.ovw,g.r2,g.ram,g.c1830'):!c.matches('g.ovw');
    /* the names to place: first region (Newberry) and second region (R2L.k, "Cayuga Co."), as [lat, lon, name, source] */
    const NAMES=on30?[...(typeof R2L!=='undefined'&&R2L.k?R2L.k.map(([a,b,t])=>[a,b,t.replace(/ Co\.$/,''),'r2']):[]),...C1830.m.map(([a,b,n])=>[a,b,n,'n'])]:[];
    /* two different counties with one name (Tioga, Wayne, Delaware: Pa. and N.Y.; Middlesex: N.J. and Conn.) in view together are told apart by state */
    {const st=(a,b)=>a<41.36&&b>-75.2&&b<-73.9?'N.J.':(b>-73.75&&a>40.95&&a<42.06?'Conn.':(a<42&&b<-74.7?'Pa.':'N.Y.'));
      const vb0=svg.viewBox.baseVal,inV=k=>{const[x,y]=P(k[0],k[1]);return x>=vb0.x&&x<=vb0.x+vb0.width&&y>=vb0.y&&y<=vb0.y+vb0.height};
      /* only when both are in view, so a lone Warren is not labelled "WARREN, N.J." */
      const c={};NAMES.forEach(k=>{if(inV(k))c[k[2]]=(c[k[2]]||0)+1});NAMES.forEach(k=>{if(c[k[2]]>1)k[4]=st(k[0],k[1])})}
    /* a present-day name that is the same as a nearby 1830 name is held back while the 1830 names are placed */
    const ctm=svg.getScreenCTM(),inv=ctm&&ctm.inverse(),held=[];
    if(inv&&NAMES.length)svg.querySelectorAll(NOWNM).forEach(t=>{const nm=t.textContent.replace(/, Pa\.$/,'').trim().toUpperCase();if(!nm)return;
      const r=t.getBoundingClientRect();if(!r.width)return;const q=svg.createSVGPoint();q.x=r.left+r.width/2;q.y=r.top+r.height/2;
      const m=q.matrixTransform(inv),[la,lo]=unproj(m.x,m.y);
      const k=NAMES.find(([a,b,n])=>n.toUpperCase()===nm&&Math.abs(a-la)<.45&&Math.abs(b-lo)<.6);
      if(k){t.classList.add('nmdup');held.push([t,k])}});
    /* when zoomed out (decision 5 = A): state and county names first; river and terrain names show only where they fit */
    /* the Ramapo layer's own names (on from the start) are fitted first, so the 1830 names go round them when they fit */
    const LOW='text.ov-rivl,text.rivlabel,text.terlabel',low=[];
    if(zv)mapWords(svg);
    /* 9.20 (Michelle, 9 Dec 2026, item A): on a phone-sized map, a present-day (grey) county name that is cut by the edge of the map or
       runs into another county name is left out until there is room (zooming in); the 1830 names keep their place first.
       Lettering is not changed; wider maps (tablet, desktop) are not affected. */
    const narrow=(svg.clientWidth||1000)<600;
    const vr=(()=>{const pb=svg.parentNode&&svg.parentNode.getBoundingClientRect?svg.parentNode.getBoundingClientRect():sr;return {left:Math.max(sr.left,pb.left),top:Math.max(sr.top,pb.top),right:Math.min(sr.right,pb.right),bottom:Math.min(sr.bottom,pb.bottom)}})();
    const nowShown=t=>{if(t.classList.contains('nmdup')||t.classList.contains('nmcut'))return null;for(let n=t;n&&n!==svg;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return null}
      const r=t.getBoundingClientRect();return r.width&&r.height&&r.right>vr.left&&r.left<vr.right&&r.bottom>vr.top&&r.top<vr.bottom?r:null};
    const edgeCut=r=>r.left<vr.left+1||r.right>vr.right-1||r.top<vr.top+1||r.bottom>vr.bottom-1;
    const ovl=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
    const u0=svg.viewBox.baseVal.width/(svg.clientWidth||1);
    /* a name that runs into another is first moved a little (up, down, then sideways) before it is left out */
    /* a moved name stays inside its own county */
    const inOwn=(t,r)=>{const g=t.closest('[data-c]')||t.closest('[data-k]');if(!g)return true;const k=g.dataset.c||g.dataset.k,q=CSS&&CSS.escape?CSS.escape(k):k;
      const p=svg.querySelector(':scope > g.ovw path.ov-c[data-c="'+q+'"]')||svg.querySelector(':scope > g.r2 path.r2-c[data-k="'+q+'"]');if(!p||!p.isPointInFill)return true;
      const m=p.getScreenCTM();if(!m)return true;const pt=svg.createSVGPoint();pt.x=(r.left+r.right)/2;pt.y=(r.top+r.bottom)/2;try{return p.isPointInFill(pt.matrixTransform(m.inverse()))}catch(e){return true}};
    const nudge=(o,kept)=>{const t=o.t;if([...t.children].some(c=>c.hasAttribute('x')||c.hasAttribute('y')||c.hasAttribute('dy')))return false;
      if(t.dataset.nx0===undefined){t.dataset.nx0=t.getAttribute('x');t.dataset.ny0=t.getAttribute('y')}const x0=+t.dataset.nx0,y0=+t.dataset.ny0;const cm=t.getScreenCTM(),uu=cm?1/(Math.hypot(cm.a,cm.b)||1):u0;
      for(const[dx,dy]of[[0,-12],[0,12],[0,-22],[0,22],[-18,0],[18,0],[-30,0],[30,0],[-18,-12],[18,-12],[-18,12],[18,12],[0,-32],[0,32]]){t.setAttribute('x',x0+dx*uu);t.setAttribute('y',y0+dy*uu);const r=t.getBoundingClientRect();
        if(!edgeCut(r)&&!kept.some(k=>ovl(r,k))&&inOwn(t,r)){t.classList.add('nmnudge');o.r=r;return true}}
      t.setAttribute('x',x0);t.setAttribute('y',y0);return false};
    const nowPass=(first,back)=>{if(!narrow)return;const kept=first.slice();
      const L=[...svg.querySelectorAll(NOWNM)].map(t=>({t,r:nowShown(t)})).filter(o=>o.r);
      /* the brown "formed" names (Passaic, Union) and names that are a county's only name first, then names of counties with records on the map, then the rest */
      const pri=o=>{if(o.t.classList.contains('ov-later'))return -1;if(back&&back.has(o.t))return 0;const g=o.t.closest('[data-c]')||o.t.closest('[data-k]'),k=g&&(g.dataset.c||g.dataset.k);return k&&typeof oftCountyCount==='function'&&oftCountyCount(k)>0?1:2};
      L.map((o,i)=>[pri(o),i,o]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).forEach(([,,o])=>{/* Passaic and Union (formed 1837, 1857) always keep their approved labels */if(o.t.classList.contains('ov-later')){kept.push(o.r);return}
        /* a name that only comes close to another (no real overlap) stays where it is when no move gives it more room */
        const touch0=k=>o.r.left<k.right&&o.r.right>k.left&&o.r.top<k.bottom&&o.r.bottom>k.top;
        if(edgeCut(o.r)||kept.some(k=>ovl(o.r,k))){if(!nudge(o,kept)&&(edgeCut(o.r)||kept.some(touch0))){o.t.classList.add('nmcut');return}}kept.push(o.r)})};
    nowPass([]);
    /* 9.20: the count markers of the last layout are not obstacles (they are placed again below); counting them made names and markers alternate between two layouts */
    [...svg.children].forEach(c=>{if(c===g||c.matches('g.ccm')||!vis(c))return;
      const SEL='text,rect.ov-pill,rect.ov-n,[data-rid],circle';[...(c.matches(SEL)?[c]:[]),...c.querySelectorAll(SEL)].forEach(t=>{const r=t.getBoundingClientRect();
        if(r.width>0&&r.height>0&&r.right>sr.left&&r.left<sr.right&&r.bottom>sr.top&&r.top<sr.bottom){if((zv&&t.matches(LOW))||t.matches(R2LOW)){low.push(t);return}occ.push(r);
          /* on the historical map, a county already named by its own label (e.g. "MORRIS CO.") is not named again */
          if(!zv&&t.tagName==='text'&&!c.matches('g.r2'))shown.push((t.dataset.nm||t.textContent).toUpperCase())}})});
    const hit=r=>occ.some(o=>r.left<o.right+3&&r.right>o.left-3&&r.top<o.bottom+2&&r.bottom>o.top-2);
    /* a river, lake, terrain or town name cut off by the edge of the map is left out until there is room for all of it */
    const cut=r=>r.left<sr.left+2||r.right>sr.right-2||r.top<sr.top+2||r.bottom>sr.bottom-2;
    const vb=svg.viewBox.baseVal,u=vb.width/(svg.clientWidth||1);
    const fit=t=>{const tr=t.hasAttribute('transform')||t.classList.contains('ramz')||!!t.closest('.r2-lab');if(!tr&&t.dataset.oy===undefined)t.dataset.oy=t.getAttribute('y');
      for(const dy of tr?[0]:[0,-14,14,-26,26]){if(!tr)t.setAttribute('y',+t.dataset.oy+dy*u);const r=t.getBoundingClientRect();if(!hit(r)&&!cut(r)){occ.push(r);return}}
      if(!tr)t.setAttribute('y',t.dataset.oy);t.classList.add('ohide')};
    if(zv)low.filter(t=>t.classList.contains('ramz')).forEach(fit);
    const placedK=new Set();
    NAMES.forEach(K=>{const[a,b,n,src]=K;const N=n.toUpperCase();if(shown.some(t=>t===N||t.startsWith(N+' CO')))return;const NS=K[4]?N+', '+K[4].toUpperCase():N;
      const[x,y]=P(a,b);const q=el('g',{class:'c30lab'},g);
      const t=el('text',{x:0,y:4,'text-anchor':'middle'},q);t.textContent=NS;
      let placed=false;for(const dy of[0,15,-15,30,-30]){q.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(var(--ok,1)) translate(0,${dy}px)`;
        const r=t.getBoundingClientRect();if(!r.width)break;if(r.left<sr.left+2||r.right>sr.right-2||r.top<sr.top+2||r.bottom>sr.bottom-2)continue;
        if(!hit(r)){occ.push(r);placed=true;break}}
      if(!placed)q.remove();else{placedK.add(K);const ck=oftCtyAt(n,a,b);if(ck){q.dataset.cgo=ck;if(src==='r2')q.dataset.r2='1'}
        const ti=el('title',{},q);ti.textContent=(src==='r2'?n+' County about 1830 (sources: see About, Historical geography)':n+' County on 1 June 1830 (Newberry Atlas of Historical County Boundaries)')+(ck?'. Click to zoom in to it.':'')}});
    /* a held-back present-day name comes back when its 1830 name could not be placed */
    const back=new Set();held.forEach(([t,k])=>{if(!placedK.has(k)){t.classList.remove('nmdup');back.add(t);const r=t.getBoundingClientRect();if(r.width)occ.push(r)}});
    /* 9.20 item A: a present-day name brought back, or one now touching a placed 1830 name, gives way on a phone */
    nowPass([...g.querySelectorAll('g.c30lab text')].map(t=>t.getBoundingClientRect()).filter(r=>r.width),back);
    /* county-only record counts beside the county names (8 Dec 2026), before the river and town names, which give way */
    oftCountyMarks(occ,sr,zv);
    /* the river, lake and town names of the second region, and (zoomed out) the first region's river and terrain names */
    low.filter(t=>!t.classList.contains('ramz')).forEach(fit)}
  svg.addEventListener('click',e=>{if(!svg.classList.contains('zov'))return;const t=e.target.closest&&e.target.closest('.ovw [data-c]');if(t){e.stopPropagation();
    /* the second click of a double-click lands while the map is already moving to the first county: ignore it */
    if(e.detail>1)return;goCounty(t.dataset.c,e)}});
  svg.addEventListener('keydown',e=>{const t=e.target.closest&&e.target.closest('.ovw g.ov-cty');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();goCounty(t.dataset.c)}},true);
  let drawnSm=null;const _d=draw;draw=function(){_d.apply(this,arguments);drawnSm=ovSmall();render()};
  let lastW=0,lastA=0;try{new ResizeObserver(()=>{const w=svg.clientWidth,h=svg.clientHeight,a=h?w/h:0;
    /* a change of shape (the window, or filters hidden or shown) changes the starting view, so redraw; the reader's view is kept */
    if(a&&lastA&&Math.abs(a-lastA)>.02){lastA=a;lastW=w;draw();return}if(!lastA)lastA=a;
    if(w&&Math.abs(w-lastW)>40){lastW=w;if(ovSmall()!==drawnSm)draw();else render()}}).observe(svg)}catch(e){}
  return{render};
})();
draw();

/* ourfamilytree.net site shell: four pages with their own URLs (/, /records, /names, /about) served as
   one document. The page shown follows the path; Back and Forward move between pages; the geographic,
   year and record-type choices live in the query string so a copied link or a refresh keeps them.
   Old in-page links (#tw-…, #rat-…, #cosec-…, #sh-…, #records, #mapsec, #reference and its sections)
   still work: the page that holds the target is opened first. */
const SHELL=(function(){
  const PAGE_OF_PATH={'/':'map','/index.html':'map','/records':'records','/names':'names','/about':'about'};
  const PATH_OF={map:'/',records:'/records',names:'/names',about:'/about'};
  const TITLE={map:'Map',records:'Records',names:'Name Index',about:'About This Collection'};
  const TYPES=[['landall','land'],['ratall','tax'],['cenall','census'],['milall','military'],['courtall','court'],['bmdall','bmd'],['miscall','misc']];
  const NJ=MUN_ORDER.filter(c=>munIds(c).length),NY=MUN_ORDER.filter(c=>!munIds(c).length&&stateOf(c)==='NY');
  /* counties with no townships drawn, outside New York: one tick box each (XON) */
  const XC={NJ:MUN_ORDER.filter(c=>!munIds(c).length&&stateOf(c)==='NJ'),PA:MUN_ORDER.filter(c=>stateOf(c)==='PA'),CT:MUN_ORDER.filter(c=>stateOf(c)==='CT')};
  const XALL=[...XC.NJ,...XC.PA,...XC.CT];
  const r0=document.getElementById('y0'),r1=document.getElementById('y1');
  const YMIN=+r0.min,YMAX=+r0.max;
  let page='map',applying=false,recBrowse='all';
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const label=m=>MUN[m].n.replace(/ \((township|borough|city|town|village)\)$/,'');

  /* which page holds an element */
  function pageOf(el){if(!el)return null;if(el.closest('#names'))return 'names';if(el.closest('#reference'))return 'about';
    if(el.closest('#records'))return 'records';if(el.closest('.layout,.ctlrow,#mapsec'))return 'map';return null}

  /* The Records page opens in its own browse mode (All Records unless chosen otherwise); the other pages
     keep the By Area (By-year) listing built, as the page always has, which is what the parity check reads. */
  function showPage(p){page=p;document.body.dataset.page=p;if(p==='records'&&ordMode!==recBrowse)setOrd(recBrowse);
    document.querySelectorAll('#pnav a').forEach(a=>{if(a.dataset.page===p)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.title=TITLE[p]+' · Known Records for Kent/Kint';
    if(p==='map'&&typeof draw==='function')requestAnimationFrame(()=>{try{declutterSoon&&declutterSoon()}catch(e){}})}

  /* ---- selections in the URL ---- */
  function stateQuery(){const q=new URLSearchParams();
    const all=Object.keys(MUN);if(munOn.size!==all.length)q.set('areas',munOn.size?all.filter(m=>munOn.has(m)).join(','):'none');
    /* every location starts ticked; the address lists only what was unticked */
    {const no=NY.filter(c=>!nyOn.has(c));if(no.length)q.set('nyoff',no.length===NY.length?'all':no.join(','))}
    {const xo=XALL.filter(c=>!XON.has(c));if(xo.length)q.set('xoff',xo.length===XALL.length?'all':xo.join(','))}
    const a=Math.min(+r0.value,+r1.value),b=Math.max(+r0.value,+r1.value);if(a!==YMIN||b!==YMAX)q.set('years',a+'-'+b);
    const off=TYPES.filter(([id])=>!document.getElementById(id).checked).map(([,k])=>k);if(off.length)q.set('hide',off.join(','));
    if(page==='records'&&ordMode!=='all')q.set('browse',ordMode==='year'?'area':'type');
    /* the map's second region (region2-map.js), so a link opens the region it was copied from */
    if(document.body.dataset.region==='susq')q.set('region','susq');else if(document.body.dataset.region==='hamp'){q.set('region','hamp');try{if(REGION3&&REGION3.date()!=='1830')q.set('bd',REGION3.date())}catch(e){}}
    const s=q.toString();return s?'?'+s:''}
  function url(p,hash){return PATH_OF[p]+stateQuery()+(hash||'')}
  const H=(m,st,u)=>{try{history[m](st,'',u)}catch(e){}};
  function syncURL(){if(applying)return;const u=url(page,location.hash);if(u!==location.pathname+location.search+location.hash)H('replaceState',{page},u)}

  function applyQuery(search){applying=true;try{const q=new URLSearchParams(search);
      munOn.clear();const ar=q.get('areas');if(ar===null)Object.keys(MUN).forEach(m=>munOn.add(m));else if(ar!=='none')ar.split(',').forEach(m=>{if(MUN[m])munOn.add(m)});
      nyOn.clear();if(q.get('ny')!==null)q.get('ny').split(',').forEach(c=>{if(NY.includes(c))nyOn.add(c)});/* older links list the ticked counties */
      else{const no=q.get('nyoff')||'';if(no!=='all'){NY.forEach(c=>nyOn.add(c));no.split(',').forEach(c=>nyOn.delete(c))}}
      {const xo=q.get('xoff')||'';XON.clear();XALL.forEach(c=>XON.add(c));if(xo==='all')XON.clear();else xo.split(',').forEach(c=>XON.delete(c))}
      const y=(q.get('years')||'').match(/^(\d{3,4})-(\d{3,4})$/);r0.value=y?y[1]:YMIN;r1.value=y?y[2]:YMAX;
      const hide=new Set((q.get('hide')||'').split(','));
      TYPES.forEach(([id,k])=>{const c=document.getElementById(id),want=!hide.has(k);if(c.checked!==want){c.checked=want;c.dispatchEvent(new Event('change'))}});
      if(nyOn.size)nyShow=true;
      const bw=q.get('browse');recBrowse=bw==='area'?'year':bw==='type'?'type':'all';
      buildCBtns();buildLandBox();yrs()}finally{applying=false}}

  /* geography changes made here never move the map (checking a place is a filter, not navigation) */
  function geoChanged(){buildCBtns();buildLandBox();all()}

  /* the Records browse mode that holds an old link's target */
  /* Some legacy ids (tw-…) exist twice on the page; prefer the Browse by Location copy, then a visible one. */
  const byId=h=>{let id;try{id=decodeURIComponent(h)}catch(e){id=h}const all=[...document.querySelectorAll('[id="'+CSS.escape(id)+'"]')];return all.find(x=>x.closest('#p-year'))||all.find(x=>x.offsetParent)||all[0]||null};
  const modeFor=t=>!t?null:t.closest('#p-year')?'year':t.closest('#p-all')?'all':t.closest('#records .tp')?'type':null;
  function reveal(t){const tp=t&&t.closest('#records .tp');if(tp&&tp.hidden){const id=tp.id.slice(2);
      if(['deeds','rat','cen','mil','court','wills','bmd','misc'].includes(id)){if(ordMode!=='type')setOrd('type');showTab(id)}else setOrd(id==='all'?'all':'year')}
    for(let d=t&&t.parentElement&&t.parentElement.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;
    if(t&&t.tagName==='DETAILS')t.open=true}
  function jump(h){const t=h&&h.length>1&&byId(h.slice(1));if(!t)return;reveal(t);requestAnimationFrame(()=>t.scrollIntoView({block:'start'}))}
  /* a new history step is made before the page is shown: showing it can rewrite the current step's
     address (syncURL), which must not overwrite the step Back returns to */
  function go(p,hash,push){if(push)H('pushState',{page:p},location.href);showPage(p);H('replaceState',{page:p},url(p,hash))}

  /* ---- record counts for Select Area: unique records, counted once with everything ticked ---- */
  const CNT={};
  /* Phase 8 (Group C): every county and state total is the number of unique records listed under it
     on the Records page (By Area), counted from the rows themselves. A county's set includes its
     historical-township blocks (HIST_TW, e.g. Franklin Twp. in Bergen, New Town Twp. in Sussex); a
     state's total is the union of its counties' sets, so a record filed under a county in another
     state (e.g. a Rockland Co., N.Y. deed) counts only there. Nothing here changes a record. */
  function countAreas(){
    const ridsIn=el=>el?[...el.querySelectorAll('tr[data-rid]')].map(r=>r.dataset.rid):[];
    const SET={},add=(s,el)=>ridsIn(el).forEach(r=>s.add(r));
    const htOf=(c,s)=>Object.keys(HIST_TW).forEach(k=>{if(HIST_TW[k].c===c)add(s,document.getElementById('ht-'+k))});
    NJ.forEach(c=>{const cs=new Set();const co=document.getElementById('cosec-'+c);
      add(cs,co&&co.nextElementSibling);CNT['co:'+c]=cs.size;
      munIds(c).forEach(m=>{const d=document.getElementById('tw-'+m),s=new Set(ridsIn(d));
        if(d)d.querySelectorAll('a[href^="#sh-"]').forEach(a=>add(s,document.getElementById(a.getAttribute('href').slice(1))));
        CNT[m]=s.size;s.forEach(r=>cs.add(r))});
      htOf(c,cs);SET[c]=cs;CNT['c:'+c]=cs.size});
    /* counties with no townships drawn: their county-level blocks (and any historical-township block) */
    [...NY,...XALL].forEach(c=>{const cs=new Set();add(cs,document.getElementById('co-'+c));add(cs,document.getElementById('co-np-'+c));
      htOf(c,cs);SET[c]=cs;CNT['c:'+c]=cs.size});
    const union=cs=>{const u=new Set();cs.forEach(c=>(SET[c]||[]).forEach(r=>u.add(r)));return u.size};
    CNT['s:NJ']=union([...NJ,...XC.NJ]);CNT['s:NY']=union(NY);CNT['s:PA']=union(XC.PA);CNT['s:CT']=union(XC.CT)}

  /* ---- Select Area: State → County → place, with checkboxes, disclosure arrows and counts ---- */
  const open=new Set();
  function boxState(ids){const n=ids.filter(m=>munOn.has(m)).length;return n===0?0:n===ids.length?2:1}
  function cb(key,st,lab){return `<input type="checkbox" data-k="${key}" aria-label="Include ${esc(lab)}"${st===2?' checked':''}${st===1?' data-mixed="1"':''}>`}
  function arrow(key,lab){const o=open.has(key);return `<button type="button" class="sa-arr" data-x="${key}" aria-expanded="${o}" aria-label="${o?'Collapse':'Expand'} ${esc(lab)}"></button>`}
  function row(lvl,key,st,lab,goKey,n,hasKids){return `<div class="sa-row sa-${lvl}${st?' sa-on':''}">${hasKids?arrow(key,lab):'<span class="sa-sp"></span>'}${cb(key,st,lab)}<button type="button" class="sa-name" data-go="${goKey||''}"${goKey?'':' disabled'} title="${goKey?'Show '+esc(lab)+' on the map':esc(lab)}">${esc(lab)}</button></div>`}
  /* Step 1, Choose Location: one block per state (tick box, a plain-words status, and "Choose counties"
     opening the county → place list with its own tick boxes and counts) */
  function stStatus(st){
    const names=st==='NJ'?NJ.concat(XC.NJ):st==='NY'?NY:XC[st];
    const onOf=c=>munIds(c).length?munIds(c).some(m=>munOn.has(m)):(XON.has(c)||nyOn.has(c));
    const some=c=>munIds(c).length&&!munIds(c).every(m=>munOn.has(m));
    const on=names.filter(onOf);
    if(on.length===names.length&&!on.some(some))return 'All counties selected';if(!on.length)return 'No counties selected';
    return (on.length>3?on.length+' of '+names.length+' counties':on.map(c=>some(c)?c+' (some places)':c).join(', '))+' selected'}
  /* Phase 5: one compact directory, State > County > Township: arrow (expand only), tick box (select only)
     and name on one row; no status line, no "Choose counties" link and no counts */
  function stBlock(code,name,st,kids){const k='s:'+code,o=open.has(k);
    return row('st',k,st,name,'',null,true)+(o?'<div class="sa-kids">'+kids()+'</div>':'')}
  const xRow=c=>row('co','x:'+c,XON.has(c)?2:0,c,'',CNT['c:'+c]||0,false);
  const mix=(a,b)=>a===b?a:1;
  /* a state with no records is not listed (its counties stay on the map and in the record tools) */
  const hasRec=k=>(CNT['s:'+k]||0)>0;
  function renderTree(){const el=document.getElementById('satree');if(!el)return;
    const njAll=Object.keys(MUN),xst=l=>l.length?(l.every(c=>XON.has(c))?2:l.some(c=>XON.has(c))?1:0):null;
    const njSt=XC.NJ.length?mix(boxState(njAll),xst(XC.NJ)):boxState(njAll),nySt=nyOn.size===0?0:NY.every(c=>nyOn.has(c))?2:1;
    let h=stBlock('NJ','New Jersey',njSt,()=>NJ.concat(XC.NJ).sort().map(c=>{if(!munIds(c).length)return xRow(c);const ids=munIds(c),st=boxState(ids);
      return row('co','c:'+c,st,c,'c:'+c,CNT['c:'+c],true)+(open.has('c:'+c)?'<div class="sa-kids">'+ids.slice().sort((a,b)=>label(a).localeCompare(label(b))).map((m,_,l)=>row('tw','m:'+m,munOn.has(m)?2:0,l.filter(x=>label(x)===label(m)).length>1?MUN[m].n:label(m),tfFor(m),CNT[m],false)).join('')+'</div>':'')}).join(''));
    if(hasRec('NY'))h+=stBlock('NY','New York',nySt,()=>NY.slice().sort().map(c=>row('co','n:'+c,nyOn.has(c)?2:0,c,'',CNT['c:'+c],false)).join(''));
    /* Pennsylvania and Connecticut are listed only once a record names one of their counties */
    if(XC.PA.length&&hasRec('PA'))h+=stBlock('PA','Pennsylvania',xst(XC.PA),()=>XC.PA.slice().sort().map(xRow).join(''));
    if(XC.CT.length&&hasRec('CT'))h+=stBlock('CT','Connecticut',xst(XC.CT),()=>XC.CT.slice().sort().map(xRow).join(''));
    el.innerHTML=h;el.querySelectorAll('input[data-mixed]').forEach(i=>i.indeterminate=true)}
  const TFOPTS=()=>new Set([...document.querySelectorAll('#tfsel option')].map(o=>o.value));
  function tfFor(m){const o=TFOPTS();if(o.has(m))return m;const k=TFKEYS_OF(m).find(k=>o.has(k));return k||''}
  function setKey(k,on){const [t,v]=[k.slice(0,k.indexOf(':')),k.slice(k.indexOf(':')+1)];
    const set=(ids,on)=>ids.forEach(m=>on?munOn.add(m):munOn.delete(m));
    const xs=(l,on)=>l.forEach(c=>on?XON.add(c):XON.delete(c));
    if(t==='s'&&v==='NJ'){set(Object.keys(MUN),on);xs(XC.NJ,on)}else if(t==='s'&&(v==='PA'||v==='CT'))xs(XC[v],on);else if(t==='x')xs([v],on);else if(t==='s'&&v==='NY'){NY.forEach(c=>on?nyOn.add(c):nyOn.delete(c));if(on)nyShow=true}
    else if(t==='c')set(munIds(v),on);else if(t==='m')set([v],on);else if(t==='n'){on?nyOn.add(v):nyOn.delete(v);if(on)nyShow=true}}
  function goTo(key){if(!key)return;const s=document.getElementById('tfsel');if(![...s.options].some(o=>o.value===key))return;
    if(page!=='map')go('map','',true);s.value=key;s.dispatchEvent(new Event('change'))}

  /* ---- Selected Areas: what the geographic filter really is now ---- */
  function chips(){const out=[];const all=Object.keys(MUN),xAll=l=>l.every(c=>XON.has(c));
    const shown=XC.NJ.concat(['PA','CT'].filter(hasRec).flatMap(k=>XC[k]));
    if(munOn.size===all.length&&nyOn.size===NY.length&&xAll(shown))return null;
    if(munOn.size===all.length&&xAll(XC.NJ))out.push(['s:NJ','New Jersey (all)']);
    else{NJ.forEach(c=>{const ids=munIds(c),n=ids.filter(m=>munOn.has(m)).length;if(n&&n===ids.length)out.push(['c:'+c,c]);else ids.filter(m=>munOn.has(m)).forEach(m=>out.push(['m:'+m,label(m)]))});
      XC.NJ.filter(c=>XON.has(c)).forEach(c=>out.push(['x:'+c,c]))}
    NY.filter(c=>nyOn.has(c)).forEach(c=>out.push(['n:'+c,c+', N.Y.']));
    [['PA','Pennsylvania','Pa.'],['CT','Connecticut','Conn.']].forEach(([k,n,ab])=>{if(!XC[k].length||!hasRec(k))return;if(xAll(XC[k]))out.push(['s:'+k,n+' (all)']);else XC[k].filter(c=>XON.has(c)).forEach(c=>out.push(['x:'+c,c+', '+ab]))});
    return out}
  function renderChips(){const ch=chips();document.querySelectorAll('.selareas .sa-chips').forEach(el=>{
    el.innerHTML=ch===null?'<span class="sa-all">All locations</span>':ch.length?ch.map(([k,l])=>`<span class="sa-chip">${esc(l)}<button type="button" data-rm="${k}" aria-label="Remove ${esc(l)}">×</button></span>`).join(''):'<span class="sa-none">No areas selected</span>'})}

  function recCount(){const el=document.getElementById('reccount');if(!el)return;
    const sel=ordMode==='all'?'#p-all':ordMode==='year'?'#p-year':'#p-deeds,#p-rat,#p-cen,#p-mil,#p-court,#p-wills,#p-bmd,#p-misc';
    const n=new Set([...document.querySelectorAll(sel.split(',').map(x=>x+' tr[data-rid]').join(','))].map(r=>r.dataset.rid)).size;
    el.textContent='· '+n+(n===1?' record':' unique records')}
  function refresh(){renderTree();renderChips();recCount();syncURL()}

  function wire(){
    document.addEventListener('change',e=>{const i=e.target.closest('#satree input[data-k]');if(!i)return;setKey(i.dataset.k,i.checked);geoChanged()});
    document.addEventListener('click',e=>{
      const x=e.target.closest('#satree .sa-arr');if(x){const k=x.dataset.x;open.has(k)?open.delete(k):open.add(k);renderTree();const nb=document.querySelector('#satree .sa-arr[data-x="'+CSS.escape(k)+'"]');if(nb)nb.focus();return}
      const n=e.target.closest('#satree .sa-name');if(n){goTo(n.dataset.go);return}
      const rm=e.target.closest('.selareas [data-rm]');if(rm){setKey(rm.dataset.rm,false);geoChanged();return}
      const sb=e.target.closest('[data-sa]');if(sb){const a=sb.dataset.sa;
        if(a==='expand'){open.add('s:NJ');open.add('s:NY');NJ.forEach(c=>open.add('c:'+c))}
        else if(a==='collapse')open.clear();
        else if(a==='all'){['NJ','NY','PA','CT'].forEach(k=>setKey('s:'+k,true));geoChanged()}
        else if(a==='clear'){['NJ','NY','PA','CT'].forEach(k=>setKey('s:'+k,false));geoChanged()}
        renderTree();return}
      /* page navigation */
      const a=e.target.closest('a[href]');
      if(a&&!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!a.target){
        if(a.dataset.page){e.preventDefault();go(a.dataset.page,'',true);window.scrollTo(0,0);/* a mouse or touch click leaves no focus ring on the tab (Safari); Enter from the keyboard keeps focus */if(e.detail)a.blur();return}
        const h=a.getAttribute('href');
        if(h.length>1&&h[0]==='#'){const t=document.getElementById(decodeURIComponent(h.slice(1)));const p=pageOf(t);
          if(t&&p&&p!==page){e.preventDefault();if(p==='records')recBrowse=modeFor(t)||recBrowse;go(p,h,true);jump(h)}else if(t&&p){reveal(t)}}}
    },true);
    /* "open" buttons in the Name Index, the township panel and map pop-ups lead to the Records page */
    /* (they open the By Area listing, where the township and shared blocks they point to are) */
    document.addEventListener('click',e=>{const b=e.target.closest('button.go');if(b&&page!=='records'&&b.closest('#names,#tfout,#popb')){recBrowse='year';go('records','',true)}},true);
    const rf=document.getElementById('recfilt');if(rf)rf.onclick=()=>{const on=document.body.classList.toggle('fopen');rf.setAttribute('aria-expanded',on)};
    window.addEventListener('popstate',()=>{const p=PAGE_OF_PATH[location.pathname]||'map';applyQuery(location.search);
      if(p==='records'&&location.hash.length>1&&!new URLSearchParams(location.search).get('browse'))recBrowse=(/^(tw|cosec|sh)-/.test(location.hash.slice(1))?'year':modeFor(byId(location.hash.slice(1))))||recBrowse;showPage(p);
      jump(location.hash);setTimeout(()=>jump(location.hash),50)});
  }

  /* header: the "Records last updated" line */
  function header(){
    /* the collection description under the title is fixed text in index.html (#avail) */
    /* "Last updated": the latest record or township-history change in the database, never a code change */
    const u=document.getElementById('updated'),d=typeof UPDATED==='string'&&UPDATED.match(/^(\d{4})-(\d\d)-(\d\d)$/);
    if(u&&d){const M=['January','February','March','April','May','June','July','August','September','October','November','December'];
      u.textContent='Records last updated '+(+d[3])+' '+M[d[2]-1]+' '+d[1];u.hidden=false;
      const cu=document.getElementById('cupd');if(cu)cu.innerHTML='<b>'+(+d[3])+' '+M[d[2]-1]+' '+d[1]+'.</b> Latest change to the historical records or township histories, from the site&rsquo;s change log. Design and code changes are not counted.'}}

  function init(){
    /* wrap draw so every filter change, from any control, refreshes the tree, the chips and the URL */
    const _d=draw;draw=function(){_d.apply(this,arguments);refresh()};
    countAreas();header();wire();
    const p=PAGE_OF_PATH[location.pathname]||'map';
    if(location.search)applyQuery(location.search);
    let hp=null;if(location.hash.length>1){const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));hp=pageOf(t);
      if(hp==='records'&&!new URLSearchParams(location.search).get('browse'))recBrowse=modeFor(t)||recBrowse}
    /* an old link such as /#records or /#tw-caldwell opens the page that holds it */
    const start=(p==='map'&&hp)?hp:p;
    showPage(start);H('replaceState',{page:start},url(start,location.hash));refresh();if(location.hash.length>1)setTimeout(()=>jump(location.hash),50)}
  return {init,go,showPage,get page(){return page},refresh,geoChanged,counts:CNT,set recBrowse(o){recBrowse=o}}
})();

/* ourfamilytree.net Records page: one browse control (All Records, By Area, By Record Type), one search
   row, one display/sort bar. By Area is the existing By-year listing (every row and its data-sec kept);
   here it is only re-ordered so historical-jurisdiction blocks sit alphabetically among the townships
   of their county, and their headings lose the long municipality/record-type lists (kept as a tooltip). */
(function(){
  const top=document.getElementById('ordtop');
  /* browse control: All Records first, then By Area, then By Record Type */
  const seg=top.querySelector('.ordseg');const bt=o=>seg.querySelector('button[data-o="'+o+'"]');
  bt('all').textContent='All Records';bt('year').textContent='By Area';bt('type').textContent='By Record Type';
  seg.append(bt('all'),bt('year'),bt('type'));
  /* one set of short, consistent labels */
  const lab=(sel,t)=>{const l=top.querySelector(sel+' .arrl');if(l)l.textContent=t};lab('.ordseg','Browse');lab('.viewseg','Display');lab('.recsort','Sort by');
  /* Oldest First / Newest First joins the top bar, shown for date order in All Records */
  const ss=document.querySelector('#allbar .sortseg');if(ss){ss.querySelector('[data-s=old]').textContent='Oldest First';ss.querySelector('[data-s=new]').textContent='Newest First';const sl=ss.querySelector('.arrl');if(sl)sl.textContent='Order';top.appendChild(ss)}
  /* the search row sits under Selected Areas, full width */
  const rs=document.createElement('div');rs.id='recsearch';rs.className='recsearch';const rh=document.getElementById('rech');rh.after(rs);
  const box=document.getElementById('rsrch');if(box)rs.appendChild(box);
  /* record-type tab names follow the agreed categories */
  const TN={deeds:'Land',rat:'Tax ratables and lists',cen:'Census',mil:'Military',court:'Court',wills:'Wills and probate estates',bmd:'Births, marriages, deaths',misc:'Miscellaneous'};
  function tabCounts(){document.querySelectorAll('#records .tabs [role=tab]').forEach(b=>{const p=document.getElementById('p-'+b.dataset.t);
    const n=p?new Set([...p.querySelectorAll('tr[data-rid]')].map(r=>r.dataset.rid)).size:0;b.innerHTML=TN[b.dataset.t]+' <span class="tabn">'+n+'</span>'})}
  function sortVis(){const date=top.querySelector('.recsort button[data-rs=date]');if(ss)ss.hidden=!(ordMode==='all'&&date&&date.getAttribute('aria-pressed')==='true')}
  /* By Area: State > County > Township > Records. Each county becomes one expandable heading (alphabetical),
     opening with its county-only records, then present-day townships and historical jurisdictions in one
     alphabetical list. A historical jurisdiction keeps its "historical township" label, so records located
     in a present-day municipality stay distinct from records naming only an old township. Every heading
     shows one number: the unique records listed under it. Rows, ids and data-sec are untouched. */
  const openCty=new Set();
  const uniq=el=>new Set([...el.querySelectorAll('tr[data-rid]')].map(r=>r.dataset.rid)).size;
  const T=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function head(sum,label,n,badge){sum.innerHTML=`<span class="an">${esc(label)}${badge?` <span class="hjb">${badge}</span>`:''}</span><span class="tc">${n}</span>`}
  function areaTidy(){const L=document.getElementById('yrlist');if(!L||!L.children.length||L.querySelector('details.cty-d'))return;
    const kids=[...L.children],segs=[];let sg=null,st=null;
    kids.forEach(e=>{if(e.matches('h3.stsec')){st=e;sg=null}else if(e.matches('h3.sub'))segs.push(sg={st,h:e,els:[]});else if(sg)sg.els.push(e)});
    const byState=new Map();
    segs.forEach(sg=>{const name=sg.h.textContent.replace(/ County[\s\S]*$/,'').trim();
      const d=T('details','cty-d');d.id='area-'+name.replace(/[^A-Za-z]/g,'');d.dataset.cty=name;if(openCty.has(name))d.open=true;
      d.addEventListener('toggle',()=>{d.open?openCty.add(name):openCty.delete(name)});
      const sum=T('summary');d.appendChild(sum);const body=T('div','cty-b');d.appendChild(body);
      /* county-only records first: the anchor heading stays (old links), the blocks keep their rows */
      const co=sg.els.filter(e=>e.matches('h4.gsec[id]')),wr=sg.els.filter(e=>e.matches('.gwrap'));
      co.forEach(h=>{h.classList.add('anchor-only');body.appendChild(h)});
      wr.forEach(w=>{w.querySelectorAll(':scope > details.ctyblk').forEach(b=>{const s=b.querySelector(':scope > summary');if(!s)return;
        const nt=/no township given/i.test(s.textContent);head(s,nt?'No township given':'County only',uniq(b))});body.appendChild(w)});
      sg.els.filter(e=>e.matches('h4.gsec:not([id])')).forEach(h=>h.remove());
      /* counties with no townships mapped: their note (no records yet, or where the records are listed) */
      sg.els.filter(e=>e.matches('p.why2')).forEach(p=>body.appendChild(p));
      /* townships: drop "(township)"/"(borough)" unless two present-day places share the name */
      const tws=sg.els.filter(e=>e.matches('details[id^="tw-"]')),shs=sg.els.filter(e=>e.matches('details.shblk'));
      const base=t=>t.replace(/\s*\((township|borough|city|town|village)\)\s*$/i,'').trim();
      const names=tws.map(d=>(d.querySelector(':scope > summary span')||{}).textContent||'');
      const items=[];
      tws.forEach((d,k)=>{const full=names[k],b=base(full),dup=names.filter(n=>base(n)===b).length>1;const lab=dup?full:b;
        head(d.querySelector(':scope > summary'),lab,uniq(d));d.title=full;items.push({key:b.toLowerCase()+' 0 '+lab.toLowerCase(),el:d})});
      /* historical jurisdictions, grouped when the old township has more than one block */
      const groups=new Map();
      shs.forEach(d=>{const sp=d.querySelector(':scope > summary span'),orig=sp?(sp.title||sp.textContent):'';
        /* "Historical X township-only records (applies to N modern municipalities; kinds)" or
           "Shared township-only records: Place J (applies to ...; kinds)" */
        const kinds=(orig.match(/\((?:applies to [^;]+; )?([^()]*)\)\s*$/)||[])[1]||'';
        const m=orig.match(/^Historical (.+?) township-only records/),m2=orig.match(/^Shared township-only records:\s*(.+?)\s*\(applies/);
        const nm=m?m[1]+' (historical township)':m2?m2[1]:orig.replace(/\s*\(applies[^)]*\)\s*$/,'');
        if(!groups.has(nm))groups.set(nm,[]);groups.get(nm).push({d,kinds,orig})});
      groups.forEach((bl,nm)=>{const badge='jurisdiction only';
        if(bl.length===1){const {d,orig}=bl[0];head(d.querySelector(':scope > summary'),nm,uniq(d),badge);d.title=orig;items.push({key:nm.replace(/ \(historical township\)$/,'').toLowerCase()+' 1',el:d});return}
        const g=T('details','shgrp');const gs=T('summary');g.appendChild(gs);const gb=T('div','shgrp-b');g.appendChild(gb);
        bl.forEach(({d,kinds,orig})=>{head(d.querySelector(':scope > summary'),kinds||'Records',uniq(d));d.title=orig;gb.appendChild(d)});
        head(gs,nm,uniq(g),badge);items.push({key:nm.replace(/ \(historical township\)$/,'').toLowerCase()+' 1',el:g})});
      items.sort((a,b)=>a.key.localeCompare(b.key)).forEach(x=>body.appendChild(x.el));
      head(sum,name,uniq(body));sg.h.remove();
      if(!byState.has(sg.st))byState.set(sg.st,[]);byState.get(sg.st).push(d)});
    byState.forEach((ds,sth)=>{let after=sth;ds.sort((a,b)=>a.dataset.cty.localeCompare(b.dataset.cty)).forEach(d=>{after.after(d);after=d});
      if(sth&&!sth.querySelector('.tc')){const n=new Set(ds.flatMap(d=>[...d.querySelectorAll('tr[data-rid]')].map(r=>r.dataset.rid))).size;
        sth.innerHTML=`<span class="an">${esc(sth.textContent.trim())}</span><span class="tc">${n}</span>`}})}
  const _y=buildYearList;buildYearList=function(){_y.apply(this,arguments);areaTidy();distinguishArea()};
  /* Rows that read the same in the compact view but are separate source entries (e.g. the same name
     on tax lists for two townships) get the detail that tells them apart: the place, else the citation,
     else "entry k of n with this text". Display only: no record is hidden, merged or changed, and the
     By-year listing (read by the parity check) is left exactly as it is. */
  /* In Browse by Location the label is drawn by CSS from data-dist (not part of the row's text, which the
     parity check reads), and rows are compared only within their own heading. */
  function distinguishArea(){document.querySelectorAll('#p-year [data-sec]').forEach(blk=>{const g=new Map();
    blk.querySelectorAll('tr[data-rid]').forEach(r=>{const bd=r.querySelector('td.bd');if(!bd)return;delete bd.dataset.dist;
      const k=[...r.cells].slice(0,4).map(c=>c.textContent.replace(/\s+/g,' ').trim()).join('|');if(!g.has(k))g.set(k,[]);g.get(k).push(r)});
    g.forEach(rs=>{if(rs.length<2)return;rs.forEach((r,i)=>{r.querySelector('td.bd').dataset.dist='entry '+(i+1)+' of '+rs.length+' with this text'})})})}
  function distinguish(sel){document.querySelectorAll(sel).forEach(panel=>{const g=new Map();
    panel.querySelectorAll('tr[data-rid]').forEach(r=>{const bd=r.querySelector('td.bd');if(!bd)return;bd.querySelectorAll('.dist').forEach(x=>x.remove());
      const k=[...r.cells].slice(0,4).map(c=>c.textContent.replace(/\s+/g,' ').trim()).join('|');if(!g.has(k))g.set(k,[]);g.get(k).push(r)});
    g.forEach(rs=>{if(rs.length<2)return;const det=r=>{const d=r.nextElementSibling;return d&&d.classList.contains('det')?d:null};
      const pl=r=>{const e=det(r)&&det(r).querySelector('.canon-p');return (e?((e.firstChild&&e.firstChild.nodeType===3?e.firstChild.textContent:e.textContent)||'').trim():'')||'no township given'};
      const ci=r=>{const e=det(r)&&(det(r).querySelector('dl.dview .cite dd')||det(r).querySelector('.canon-c'));return e?e.textContent.trim():''};
      const P=rs.map(pl),C=rs.map(ci),showP=new Set(P).size>1;
      /* within each place: the citation if it differs, else the entry's position among identical entries */
      const lab=rs.map((r,i)=>{const same=rs.map((x,j)=>j).filter(j=>P[j]===P[i]);let t=showP?P[i]:'';
        if(same.length>1){const cs=same.map(j=>C[j]);const u=new Set(cs).size===same.length;
          t+=(t?' · ':'')+(u?C[i]:'entry '+(same.indexOf(i)+1)+' of '+same.length+' with this text')}
        return t});
      rs.forEach((r,i)=>{const t=lab[i];if(!t)return;
        const sp=document.createElement('span');sp.className='dist';sp.textContent=' · '+t;r.querySelector('td.bd').appendChild(sp)})})})}
  const TYPESEL='#p-deeds,#p-rat,#p-cen,#p-mil,#p-court,#p-wills,#p-bmd,#p-misc';
  const _a=buildAllList;buildAllList=function(){_a.apply(this,arguments);distinguish('#p-all')};
  const _t=buildTypeList;buildTypeList=function(){_t.apply(this,arguments);tabCounts();distinguish(TYPESEL)};
  const _o=setOrd;setOrd=function(o){_o.apply(this,arguments);sortVis();if(typeof SHELL!=='undefined'&&SHELL.refresh){if(SHELL.page==='records')SHELL.recBrowse=o;SHELL.refresh()}};
  document.addEventListener('click',e=>{if(e.target.closest('#ordtop .recsort button'))setTimeout(sortVis,0)});
  /* a change of browse mode is a new step in the browser history: the current view is kept as the step
     Back returns to, and the new mode is written into the new step */
  document.addEventListener('click',e=>{const b=e.target.closest('#ordtop .ordseg button[data-o]');
    if(b&&SHELL.page==='records'&&b.dataset.o!==ordMode)try{history.pushState(history.state,'',location.href)}catch(e){}},true);
  areaTidy();distinguishArea();tabCounts();sortVis();distinguish('#p-all');distinguish(TYPESEL);
})();
/* Phase 5 (3 Dec 2026): Records page presentation. Browse tabs By Date / By Area / By Record Type, one
   Display control and one Sort menu, decades in By Date, a tidier By Area directory and record table.
   Display only: every row, record id, data-sec, citation and geographic association is unchanged. */
(function(){try{
  const top=document.getElementById('ordtop'),rec=document.getElementById('records');if(!top||!rec)return;
  const seg=top.querySelector('.ordseg'),B=o=>seg.querySelector('button[data-o="'+o+'"]');
  B('all').textContent='By Date';seg.classList.add('rtabs');{const l=seg.querySelector('.arrl');if(l)l.classList.add('vh')}
  const opts=document.createElement('div');opts.className='recopts';opts.id='recopts';top.after(opts);
  const view=top.querySelector('.viewseg');if(view){view.querySelector('.arrl').textContent='Display';opts.appendChild(view)}
  top.querySelectorAll('.recsort,.sortseg').forEach(e=>e.classList.add('p5off'));
  const SORTS=[['date-old','Date: Oldest First'],['date-new','Date: Newest First'],['name-az','Name: A–Z'],['name-za','Name: Z–A']];
  const sw=document.createElement('label');sw.className='rsortw';sw.innerHTML='<span class="arrl">Sort</span>';
  const sel=document.createElement('select');sel.id='rsort';sel.innerHTML=SORTS.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');sw.appendChild(sel);opts.appendChild(sw);
  sel.addEventListener('change',()=>{const [f,d]=sel.value.split('-');recRev=(d==='new'||d==='za');allSort=(f==='date'&&d==='new')?'new':'old';setRecSort(f)});
  const tog=(id,t)=>{const l=document.createElement('label');l.className='ck rtog';l.innerHTML=`<input type="checkbox" id="${id}"> ${t}`;opts.appendChild(l);return l.querySelector('input')};
  const cont=tog('rcont','Continuous List');cont.closest('label').dataset.m='all';
  const emp=tog('rempty','Show counties with no records');emp.closest('label').dataset.m='year';
  const modeSync=()=>{opts.querySelectorAll('[data-m]').forEach(l=>l.hidden=l.dataset.m!==ordMode)};
  /* ---- By Date: one expandable group per decade, undated first; or one continuous list ---- */
  const openDec=new Set();let searching=false;
  function decades(){const box=document.getElementById('alllist');if(!box||ordMode!=='all')return;
    const tb=box.querySelector('table tbody'),thd=box.querySelector('table thead');if(!tb||!thd)return;
    const rows=allRecordRows(),yr=new Map(rows.map(r=>[String(r.id),+r.n||0]));
    const ord=sortRows(rows.slice()).map(r=>String(r.id));
    const pairs=new Map();[...tb.querySelectorAll(':scope > tr.rec')].forEach(t=>{const d=t.nextElementSibling;pairs.set(t.dataset.rid,[t,d&&d.classList.contains('det')?d:null])});
    const mk=()=>{const t=document.createElement('table');t.className='twt rec5';t.innerHTML=thd.outerHTML+'<tbody></tbody>';return t};
    const put=(t,id)=>{const p=pairs.get(id);if(!p)return;t.tBodies[0].append(p[0]);if(p[1])t.tBodies[0].append(p[1]);pairs.delete(id)};
    const frag=document.createDocumentFragment();let last=null;
    if(cont.checked){last=mk();/* 9.17: undated records first in the continuous list too, as in the decade groups (Phase 5.4); name sorts keep their own order */
      const o2=recSort==='date'?ord.filter(id=>!(yr.get(id)>1000)).concat(ord.filter(id=>yr.get(id)>1000)):ord;o2.forEach(id=>put(last,id));frag.append(last)}
    else{const g=new Map();ord.forEach(id=>{const n=yr.get(id)||0,k=n>1000?String(Math.floor(n/10)*10):'und';if(!g.has(k))g.set(k,[]);g.get(k).push(id)});
      const desc=recSort==='date'&&recRev;const keys=[...g.keys()].filter(k=>k!=='und').sort((a,b)=>desc?b-a:a-b);if(g.has('und'))keys.unshift('und');
      keys.forEach(k=>{const d=document.createElement('details');d.className='dec';d.dataset.dec=k;if(openDec.has(k))d.open=true;
        d.addEventListener('toggle',()=>{const q=document.getElementById('rsq');/* 9.17: the toggle event fires after the search has opened a group, so only a person's own open/close is remembered */if(!searching&&!(q&&q.value.trim())){d.open?openDec.add(k):openDec.delete(k)}});
        const ids=g.get(k),s=document.createElement('summary');s.innerHTML=`<span class="an">${k==='und'?'Undated records':k+'s'}</span><span class="tc">${ids.length}</span>`;
        last=mk();ids.forEach(id=>put(last,id));d.append(s,last);frag.append(d)})}
    if(pairs.size){if(!last){last=mk();frag.append(last)}[...pairs.keys()].forEach(id=>put(last,id))}
    box.replaceChildren(frag);setTimeout(decSearch,0)}
  let wasAct=false;
  function decSearch(){const q=document.getElementById('rsq'),act=!!(q&&q.value.trim());if(!act&&!wasAct)return;searching=true;
    document.querySelectorAll('#alllist details.dec').forEach(d=>{const any=[...d.querySelectorAll('tr.rec')].some(r=>!r.classList.contains('rs-off'));
      d.hidden=act&&!any;d.open=act?any:openDec.has(d.dataset.dec)});searching=false;wasAct=act}
  {const q=document.getElementById('rsq');if(q)q.addEventListener('input',()=>setTimeout(decSearch,250))}
  cont.addEventListener('change',()=>{buildAllList();applyView()});
  /* ---- the place of each record under its name, in By Date and By Record Type (not in By Area,
     where the heading is the place; the By Area rows are what the record extractor reads) ---- */
  function locs(sel){document.querySelectorAll(sel).forEach(p=>p.querySelectorAll('tr.rec').forEach(tr=>{const td=tr.querySelector('td.nm');if(!td||td.querySelector('.rloc'))return;
    const d=tr.nextElementSibling;if(!d||!d.classList.contains('det'))return;let t='';const cp=d.querySelector('.canon-p');if(cp&&!cp.hidden&&cp.textContent.trim()&&cp.textContent.trim()!=='\u2014'){const s=document.createElement('span');s.className='rloc';s.innerHTML=cp.innerHTML;td.appendChild(s);return}
    if(!t||t==='—'){t='';const hk=REC_TW[tr.dataset.rid];/* 9.2: a record filed under a historical township heading in By Area names that township here too */
    if(hk&&HIST_TW[hk[0]])t=HIST_TW[hk[0]].n+', '+hk[1]+' County';else if(tr.classList.contains('co')){const g=[...d.querySelectorAll('.df')].find(x=>/Geography/.test((x.querySelector('dt')||{}).textContent||''));const gt=g?g.querySelector('dd').textContent:'';
      t=/No township given/.test(gt)?'No township given':((gt.match(/^Names (.+?) only/)||[])[1]||'')?(gt.match(/^Names (.+?) only/)[1]+', county only'):''}}
    if(t){const s=document.createElement('span');s.className='rloc';s.textContent=t;td.appendChild(s)}}))}
  const TYSEL='#p-deeds,#p-rat,#p-cen,#p-mil,#p-court,#p-wills,#p-bmd,#p-misc';
  /* ---- By Area: empty counties hidden unless asked for; county-only, present-day and historical
     blocks under their own small headings; histories fold away; cross-references marked ---- */
  function areaP5(){const L=document.getElementById('yrlist');if(!L)return;L.classList.toggle('showempty',emp.checked);
    L.querySelectorAll('details.cty-d').forEach(d=>{const n=+((d.querySelector(':scope > summary .tc')||{}).textContent||0);d.classList.toggle('empty',!n)});
    L.querySelectorAll('details.cty-d > .cty-b').forEach(b=>{if(b.dataset.p5)return;b.dataset.p5='1';const kids=[...b.children];
      const sub=t=>{const h=document.createElement('p');h.className='asub';h.textContent=t;return h};
      const co=kids.filter(e=>e.matches('h4.gsec,.gwrap,p.why2')),tw=kids.filter(e=>e.matches('details[id^="tw-"]')),hj=kids.filter(e=>e.matches('details.shblk,details.shgrp'));
      const rest=kids.filter(e=>!co.includes(e)&&!tw.includes(e)&&!hj.includes(e));
      const hasCo=co.some(e=>e.matches('.gwrap'));
      b.replaceChildren(...(hasCo?[sub('Records naming only the county')]:[]),...co,...(tw.length?[sub('Present-day locations')]:[]),...tw,...(hj.length?[sub('Historical townships (jurisdiction only)')]:[]),...hj,...rest)});
    L.querySelectorAll('.twb > p.twh').forEach(h=>{const b=h.firstElementChild;if(!b||b.tagName!=='B'||!/^History/.test(b.textContent)||h.parentElement.matches('details.hist'))return;
      const d=document.createElement('details');d.className='hist';const s=document.createElement('summary');s.textContent='History and sources';d.appendChild(s);
      h.before(d);const nx=h.nextElementSibling;d.appendChild(h);if(nx&&nx.matches('p.twsrc'))d.appendChild(nx)});
    L.querySelectorAll('p.shref,p.conote').forEach(p=>p.classList.add('xref'))}
  /* ---- 5.2: the record count stays in the page for checking but is not shown; the Selected Areas row
     goes; a compact row of record-type tick boxes drives the same type filters as the map ---- */
  {const rc=document.getElementById('reccount');if(rc)rc.hidden=true;
   const sa=rec.querySelector('.selareas');if(sa)sa.hidden=true}
  const tyrow=document.createElement('div');tyrow.className='rtypes';tyrow.setAttribute('role','group');tyrow.setAttribute('aria-label','Record types to show');
  tyrow.innerHTML='<span class="arrl">Record types</span>';
  const TYNAME={landall:'Land',ratall:'Tax ratables and lists',cenall:'Census',milall:'Military',courtall:'Court, wills and probate',bmdall:'Births, marriages, deaths',miscall:'Miscellaneous'};
  Object.keys(TYNAME).forEach(id=>{const src=document.getElementById(id);if(!src)return;const l=document.createElement('label');l.className='ck rty';
    l.innerHTML=`<input type="checkbox" data-src="${id}"${src.checked?' checked':''}> ${TYNAME[id]}`;tyrow.appendChild(l)});
  /* 5.5: one Select All tick box: ticking selects every record type, unticking clears them all;
     it shows a dash when only some are ticked. The single types stay independent. */
  {const l=document.createElement('label');l.className='ck rty rtysel';l.innerHTML='<input type="checkbox" id="rtysel"> Select All';tyrow.querySelector('.arrl').after(l);
   l.querySelector('input').addEventListener('change',e=>{const on=e.target.checked;
     tyrow.querySelectorAll('input[data-src]').forEach(i=>{const s=document.getElementById(i.dataset.src);if(s&&s.checked!==on){s.checked=on;s.dispatchEvent(new Event('change',{bubbles:true}))}});tySync()})}
  opts.after(tyrow);
  setTimeout(tySync);
  tyrow.addEventListener('change',e=>{const i=e.target.closest('input[data-src]');if(!i)return;const s=document.getElementById(i.dataset.src);if(s&&s.checked!==i.checked){s.checked=i.checked;s.dispatchEvent(new Event('change',{bubbles:true}))}});
  function tySync(){const ins=[...tyrow.querySelectorAll('input[data-src]')];ins.forEach(i=>{const s=document.getElementById(i.dataset.src);if(s)i.checked=s.checked});
    const sa=document.getElementById('rtysel');if(sa){const n=ins.filter(i=>i.checked).length;sa.checked=n===ins.length;sa.indeterminate=n>0&&n<ins.length}}
  document.addEventListener('change',e=>{if(e.target&&TYNAME[e.target.id])setTimeout(tySync)});
  /* only when the map's area choice narrows the list: one quiet line saying so, with a way back to all */
  const geo=document.createElement('p');geo.className='rgeo';geo.hidden=true;geo.innerHTML='Showing records for the places chosen on the map only. <button type="button" data-sa="all">Show all places</button>';
  tyrow.after(geo);
  function geoSync(){const c=document.querySelector('#records .selareas .sa-chips');geo.hidden=!c||!!c.querySelector('.sa-all')}
  /* ---- 5.2 search across By Record Type: tab counts show matches; if the open tab has none, the first
     tab with matches opens ---- */
  function typeSearch(){if(ordMode!=='type')return;const q=document.getElementById('rsq'),act=!!(q&&q.value.trim());
    let first=null,cur=null;document.querySelectorAll('#records .tabs [role=tab]').forEach(b=>{const p=document.getElementById('p-'+b.dataset.t);if(!p)return;
      const all=new Set([...p.querySelectorAll('tr.rec[data-rid]')].map(r=>r.dataset.rid)),hit=new Set([...p.querySelectorAll('tr.rec[data-rid]:not(.rs-off)')].map(r=>r.dataset.rid));
      const n=b.querySelector('.tabn');if(n)n.textContent=act?hit.size:all.size;b.classList.toggle('rs-none',act&&!hit.size);
      if(act&&hit.size&&!first)first=b.dataset.t;if(b.getAttribute('aria-selected')==='true')cur={t:b.dataset.t,n:hit.size}});
    if(act&&cur&&!cur.n&&first)showTab(first)}
  {const q=document.getElementById('rsq');if(q)q.addEventListener('input',()=>setTimeout(typeSearch,260))}
  const _y=buildYearList;buildYearList=function(){_y.apply(this,arguments);areaP5()};
  const _a=buildAllList;buildAllList=function(){_a.apply(this,arguments);decades();locs('#p-all')};
  const _t=buildTypeList;buildTypeList=function(){_t.apply(this,arguments);locs(TYSEL)};
  const _o=setOrd;setOrd=function(o){_o.apply(this,arguments);modeSync();setTimeout(()=>{if(window.rsRun&&document.getElementById('rsq').value.trim())rsRun();typeSearch();decSearch()},0)};
  document.addEventListener('click',()=>setTimeout(geoSync,40));document.addEventListener('change',()=>setTimeout(geoSync,40));
  emp.addEventListener('change',areaP5);
  areaP5();decades();locs('#p-all');locs(TYSEL);modeSync();tySync();setTimeout(geoSync,300);
}catch(e){console.error('records page layout',e)}})();
/* Phase 5.2 (3 Dec 2026): tidier public record displays, display only. "(Timeline)" in generated titles and
   descriptions, the repeated "named place" / "township only" labels and the "could lie in" lists are wrapped
   or marked and hidden by CSS. The text stays in the page (the record extractor and the parity check read it),
   and the stored records are unchanged. Real qualifiers in the record text ("possibly", "?", "approx.") stay. */
(function(){const RX=/\s*\(Timeline\)/;
  function tidy(root){if(!root||root.nodeType!==1||root.closest('#map,script,style'))return;
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>RX.test(n.nodeValue)&&n.parentElement&&!n.parentElement.closest('.tlx,script,style,#map')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP});
    const ns=[];while(w.nextNode())ns.push(w.currentNode);
    ns.forEach(n=>{const m=n.nodeValue.match(RX);if(!m)return;const mid=n.splitText(m.index);mid.splitText(m[0].length);const sp=document.createElement('span');sp.className='tlx';mid.replaceWith(sp);sp.appendChild(mid)});
    const q=(sel,f)=>{if(root.matches&&root.matches(sel))f(root);root.querySelectorAll(sel).forEach(f)};
    q('.bs:not(.bs-rep)',b=>{if(/^(named place|township only)$/i.test(b.textContent.trim()))b.classList.add('bs-rep')});
    q('.also:not(.cli)',a=>{if(/^could lie in/i.test(a.textContent.trim()))a.classList.add('cli')});
    q('p.twh:not(.cli)',p=>{const b=p.firstElementChild;if(b&&b.tagName==='B'&&/^Could lie in/i.test(b.textContent))p.classList.add('cli')})}
  let pend=new Set(),sch=false;
  new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>{const e=n.nodeType===1?n:n.parentElement;if(e)pend.add(e)}));
    if(!sch){sch=true;Promise.resolve().then(()=>{sch=false;const a=[...pend];pend=new Set();a.forEach(e=>{if(e.isConnected)tidy(e)})})}}).observe(document.body,{childList:true,subtree:true});
  tidy(document.body)})();
/* ---- Phase 6: the Name Index page in two tabs, Kent Name Index (default) and Active Research Projects ---- */
(function(){const tl=document.querySelector('#names .ntabs');if(!tl)return;const tabs=[...tl.querySelectorAll('[role=tab]')];
  function sel(t,focus){tabs.forEach(b=>{const on=b===t;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!on});if(focus)t.focus()}
  tabs.forEach((b,i)=>{b.addEventListener('click',e=>{sel(b);if(e.detail)b.blur()});
    b.addEventListener('keydown',e=>{let n=null;if(e.key==='ArrowRight')n=tabs[(i+1)%tabs.length];if(e.key==='ArrowLeft')n=tabs[(i+tabs.length-1)%tabs.length];if(e.key==='Home')n=tabs[0];if(e.key==='End')n=tabs[tabs.length-1];if(n){e.preventDefault();sel(n,true)}})});
  /* a link to anything in Active Research Projects (or #projects) opens that tab */
  function fromHash(){const h=location.hash.slice(1);if(!h)return;const t=h==='projects'?document.getElementById('np-proj'):document.getElementById(h);
    if(t&&t.closest('#np-proj'))sel(tabs[1]);else if(t&&t.closest('#np-index'))sel(tabs[0])}
  window.addEventListener('hashchange',fromHash);fromHash();
  /* opening a record from the index keeps working; a search from elsewhere lands on the index tab */
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(t&&t.closest('#np-proj'))sel(tabs[1]);else if(t&&t.closest('#np-index'))sel(tabs[0])},true)})();
/* Go to Location: a searchable, scrollable menu grouped by state and county, built from the existing
   place list (#tfsel), which stays the single source of the choice; picking an entry selects it there,
   so zooming and the township panel behave exactly as before. */
(function(){const sel=document.getElementById('tfsel'),btn=document.getElementById('locbtn'),pop=document.getElementById('locpop'),q=document.getElementById('locq'),list=document.getElementById('loclist'),cur=document.getElementById('loccur');if(!sel||!btn)return;
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const clean=t=>t.replace(/ County\b/g,'').replace(/,? N\.Y\./g,'').replace(/ (Twp\.|Township)\b/g,'').replace(/\s+/g,' ').trim();
  function split(t){const m=t.match(/^(.*?)\s*\((\d+|no records yet)\)\s*$/);return m?[clean(m[1]),m[2]]:[clean(t),'']}
  function items(){const out=[{v:'',l:'Entire map',k:'all'}];const by=new Map();
    [...sel.querySelectorAll('optgroup')].forEach(g=>{const L=g.label||'';
      [...g.querySelectorAll('option')].forEach(o=>{if(!o.value)return;const [l,n]=split(o.textContent);
        let st=/^New York/.test(L)?'New York':/^New Jersey/.test(L)?'New Jersey':'Other';
        const cm=L.match(/— (.+?) County townships/);const cty=o.value.startsWith('c:')?o.value.slice(2):cm?cm[1]:'';
        const key=st+'|'+(cty||'~');if(!by.has(key))by.set(key,{st,cty,co:null,tw:[]});
        const e={v:o.value,l,n,k:o.value.startsWith('c:')?'co':cty?'tw':'ot'};if(e.k==='co')by.get(key).co=e;else by.get(key).tw.push(e)})});
    const col=(a,b)=>a.l.localeCompare(b.l);
    ['New Jersey','New York','Other'].forEach(st=>{const gs=[...by.values()].filter(g=>g.st===st).sort((a,b)=>(a.cty||'~').localeCompare(b.cty||'~'));
      if(!gs.length)return;out.push({h:st});gs.forEach(g=>{if(g.co)out.push(g.co);g.tw.sort(col).forEach(t=>out.push(t))})});
    return out}
  let all=[],act=-1;
  function render(){const w=q.value.trim().toLowerCase();let vis=all;
    if(w){/* keep a state heading only when places under it match */
      vis=all.filter(e=>e.h||e.l.toLowerCase().includes(w));
      vis=vis.filter((e,i)=>!e.h||(vis[i+1]&&!vis[i+1].h))}
    list.innerHTML=vis.length?vis.map(e=>e.h?`<div class="loc-st" role="presentation">${esc(e.h)}</div>`:
      `<div class="loc-o ${e.k}${e.n==='no records yet'?' none':''}" role="option" id="loc-${esc(e.v||'all').replace(/[^a-zA-Z0-9_-]/g,'_')}" data-v="${esc(e.v)}" aria-selected="${sel.value===e.v}"><span>${esc(e.l)}</span><span class="n">${esc(e.n||"")}</span></div>`).join(''):'<div class="loc-empty">No place matches.</div>';
    act=-1}
  function open(){all=items();q.value='';render();pop.hidden=false;btn.setAttribute('aria-expanded','true');q.focus();
    const s=list.querySelector('[aria-selected=true]');if(s)s.scrollIntoView({block:'nearest'})}
  function close(back){pop.hidden=true;btn.setAttribute('aria-expanded','false');if(back)btn.focus()}
  function pick(v){close(true);if(sel.value!==v||v===''){sel.value=v;sel.dispatchEvent(new Event('change'))}sync()}
  function sync(){const o=[...sel.options].find(o=>o.value===sel.value);cur.textContent=o&&o.value?split(o.textContent)[0]:'Entire map'}
  function move(d){const os=[...list.querySelectorAll('.loc-o')];if(!os.length)return;act=(act+d+os.length)%os.length;
    os.forEach((o,i)=>o.classList.toggle('act',i===act));os[act].scrollIntoView({block:'nearest'});q.setAttribute('aria-activedescendant',os[act].id)}
  btn.addEventListener('click',()=>pop.hidden?open():close(true));
  q.addEventListener('input',render);
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();move(1)}else if(e.key==='ArrowUp'){e.preventDefault();move(-1)}
    else if(e.key==='Enter'){e.preventDefault();const os=[...list.querySelectorAll('.loc-o')];const o=os[act>=0?act:0];if(o)pick(o.dataset.v)}
    else if(e.key==='Escape'){e.preventDefault();close(true)}});
  list.addEventListener('click',e=>{const o=e.target.closest('.loc-o');if(o)pick(o.dataset.v)});
  document.addEventListener('click',e=>{if(!pop.hidden&&!e.target.closest('#locmenu'))close(false)});
  sel.addEventListener('change',sync);
  const _r=tfRender;tfRender=function(){_r.apply(this,arguments);sync()};sync();
})();
/* Name Index "Open record": opens the Records page (All Records) at that record, with its details
   shown. If the current filters hide it, the filters are cleared to All first. */
function openOnRecords(rid){
  const find=()=>document.querySelector('#p-all tr[data-rid="'+CSS.escape(rid)+'"]');
  SHELL.recBrowse='all';SHELL.go('records','',true);if(ordMode!=='all')setOrd('all');
  if(!find()){document.querySelectorAll('[data-sa="all"]').forEach((x,i)=>{if(!i)x.click()});document.querySelectorAll('[data-rt="all"]').forEach((x,i)=>{if(!i)x.click()});
    const r0=document.getElementById('y0'),r1=document.getElementById('y1');if(r0&&r1){r0.value=r0.min;r1.value=r1.max;r0.dispatchEvent(new Event('input'))}}
  const q=document.getElementById('rsq');if(q&&q.value){q.value='';q.dispatchEvent(new Event('input'))}
  requestAnimationFrame(()=>{const t=find();if(!t)return;for(let x=t.closest('details');x;x=x.parentElement&&x.parentElement.closest('details'))x.open=true;const d=t.nextElementSibling;
    if(d&&d.classList.contains('det')&&d.hidden){const vb=t.querySelector('button.vdb');if(vb)vb.click()}
    t.scrollIntoView({block:'center'});t.classList.add('flash');setTimeout(()=>t.classList.remove('flash'),2400);
    const f=t.querySelector('button.vdb');if(f)f.focus({preventScroll:true})})}
/* Phase 6.5: "Open record" in the Name Index shows the whole record in a pop-up, in the pale blue
   expanded-record style of the Records page, built by the same code (rowHtml: the row and its dl.dview).
   The record is looked up with every filter set to All for that moment only, so the filters chosen on
   the map or the Records page neither hide it nor change. Closing it leaves the index exactly as it
   was (scroll position, search, open entries); focus returns to the button that opened it. */
(()=>{let byId=null;
  const recIndex=()=>{if(byId)return byId;byId=new Map();
    const sv={landOn,ratOn,courtOn,miscOn,bmdOn,cenOn,milOn,showUnd,y0,y1},mo=[...munOn],xo=[...XON],no=[...nyOn];
    try{landOn=ratOn=courtOn=miscOn=bmdOn=cenOn=milOn=showUnd=true;y0=-1e9;y1=1e9;
      Object.keys(MUN).forEach(m=>munOn.add(m));MUN_ORDER.forEach(c=>{XON.add(c);nyOn.add(c)});
      allRecordRows().forEach(r=>{if(r.id&&!byId.has(r.id))byId.set(r.id,r)})}
    catch(_){}
    finally{({landOn,ratOn,courtOn,miscOn,bmdOn,cenOn,milOn,showUnd,y0,y1}=sv);
      munOn.clear();mo.forEach(x=>munOn.add(x));XON.clear();xo.forEach(x=>XON.add(x));nyOn.clear();no.forEach(x=>nyOn.add(x))}
    return byId};
  window.__oftRecIndex=recIndex;
  const ov=document.createElement('div');ov.className='rdlg-ov';ov.hidden=true;
  ov.innerHTML='<div class="rdlg" role="dialog" aria-modal="true" aria-labelledby="rdlg-t" tabindex="-1"><div class="rdlg-hd"><h2 id="rdlg-t">Record</h2><button type="button" class="rdlg-x" aria-label="Close">Close <span aria-hidden="true">&times;</span></button></div><div class="rdlg-b"></div><div class="rdlg-ft"><button type="button" class="rdlg-view">View on Records Page</button><button type="button" class="rdlg-close">Close</button></div></div>';
  document.body.appendChild(ov);
  const dlg=ov.querySelector('.rdlg'),body=ov.querySelector('.rdlg-b');let opener=null,rid0='',bodyOv='';
  const focusables=()=>[...dlg.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
  const close=()=>{if(ov.hidden)return;ov.hidden=true;document.documentElement.classList.remove('rdlg-open');document.body.style.overflow=bodyOv;
    if(opener&&opener.isConnected){opener.focus({preventScroll:true});if(!kb)opener.blur()}opener=null};
  let kb=false;
  const open=(b,keyboard)=>{const rid=b.dataset.rid;rid0=rid;opener=b;kb=keyboard;const r=recIndex().get(rid);
    const li=b.closest('li'),nm=(b.closest('details')&&b.closest('details').querySelector('summary b'))||null;
    if(r){const t=document.createElement('tbody');t.innerHTML=rowHtml(r);const row=t.querySelector('tr.rec'),det=t.querySelector('tr.det');
      const cell=c=>{const x=row&&row.querySelector(c);return x?x.innerHTML:''};const y=row&&row.querySelector('td.y');
      const dt=y?(y.getAttribute('data-l')||y.textContent.trim()):'';const dv=det&&det.querySelector('dl.dview');
      const bdh=cell('td.bd');
      body.innerHTML=`<div class="rdlg-rec"><div class="rdlg-top${row&&row.classList.contains('will')?' will':''}"><span class="rdlg-dt">${dt||'Undated'}</span> ${cell('td.t')}</div><p class="rdlg-nm">${cell('td.nm')}</p>${bdh&&bdh!=='\u2014'?`<p class="rdlg-bd">${bdh}</p>`:''}${dv?dv.outerHTML:''}</div>`}
    else{const dt=li&&li.querySelector('.ird'),x=li&&li.querySelector('.irb');
      body.innerHTML=`<div class="rdlg-rec"><div class="rdlg-top"><span class="rdlg-dt">${dt?dt.innerHTML:'Undated'}</span></div><div class="rdlg-idx">${x?x.innerHTML:''}</div><p class="rdlg-miss">This record is not currently listed on the Records page, so only the Name Index details are shown.</p></div>`}
    ov.querySelector('.rdlg-view').hidden=!r;
    ov.hidden=false;document.documentElement.classList.add('rdlg-open');bodyOv=document.body.style.overflow;
    body.scrollTop=0;requestAnimationFrame(()=>{(keyboard?ov.querySelector('.rdlg-x'):dlg).focus({preventScroll:true})})};
  window.addEventListener('click',e=>{const b=e.target.closest('#idxlist button.go[data-rid]');if(!b||!b.dataset.rid)return;
    e.preventDefault();e.stopImmediatePropagation();open(b,!e.detail)},true);
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.rdlg-x,.rdlg-close')){close();return}
    if(e.target.closest('button.rdlg-view')){const rid=rid0;opener=null;close();openOnRecords(rid)}});
  document.addEventListener('keydown',e=>{if(ov.hidden)return;
    if(e.key==='Escape'){e.preventDefault();kb=true;close();return}
    if(e.key==='Tab'){const f=focusables();if(!f.length){e.preventDefault();return}const a=document.activeElement,i=f.indexOf(a);
      if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus()}}},true);
})();
/* Record Types: select all / clear all */
document.addEventListener('click',e=>{const b=e.target.closest('[data-rt]');if(!b)return;const on=b.dataset.rt==='all';
  ['landall','ratall','cenall','milall','courtall','bmdall','miscall'].forEach(id=>{const c=document.getElementById(id);if(c&&c.checked!==on){c.checked=on;c.dispatchEvent(new Event('change'))}})});
SHELL.init();
OVW.render();

/* ===== Front page layout (Dec 2026, design D): title block across the top, four numbered
   drop-downs in the left third (1 Location, 2 Record years, 3 Record types, 4 Map options),
   the map on the right. The page's own elements are moved, not copied, so every control
   keeps its handlers. The CSS is the "Front page layout" block at the end of index.html. ===== */
(function(){
const H=document.documentElement;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const[x,v]of Object.entries(a)){if(x==='class')e.className=v;else if(x==='html')e.innerHTML=v;else e.setAttribute(x,v)}k.forEach(c=>c&&e.append(c));return e};
try{
const head=$('header.ofhead'),nav=$('#pnav'),thm=$('#thm'),notice=$('.nbar'),quick=$('#quick'),lede=$('#avail'),upd=$('#updated');
const mapsec=$('#mapsec'),mapbox=$('.mapbox'),loc=$('.maploc'),layers=$('#morefilters'),legd=$('#legd');
const filters=$('#filters'),selarea=$('#selarea'),styears=$('#styears'),sttypes=$('#sttypes'),fbtn=$('#fbtn'),fhide=$('#fhide');

/* theme: one labelled menu that drives the existing Light / Dark / System buttons */
const cur=()=>{try{return localStorage.getItem('oft-theme')||'light'}catch(e){return 'light'}};
const tsel=el('select',{id:'fpthm','aria-label':'Colour theme'});
[['light','Light'],['dark','Dark'],['system','System']].forEach(([v,t])=>tsel.append(el('option',{value:v},t)));
tsel.value=cur();tsel.onchange=()=>{const b=thm.querySelector(`[data-t="${tsel.value}"]`);b&&b.click()};

/* header: title block (with the collection sentence) left, theme right */
const idb=el('div',{class:'fp-id'});[...head.firstElementChild.children].forEach(c=>idb.append(c));
lede.classList.add('fp-lede');if(upd)upd.classList.add('fp-upd');
/* the page tabs keep their own full-width row and look, as on the earlier site */
head.replaceChildren(el('div',{class:'fp-top'},idb,el('div',{class:'fp-right'},el('label',{class:'fp-thm'},el('span',{},'Theme'),tsel))));

/* disclaimer, word for word, with the how-to link; a second copy shows on the other pages */
const ntext=notice.querySelector('.nb-t').textContent.trim();
const icon='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.01"/></svg>';
const hbtn=el('button',{type:'button',class:'fp-how','aria-expanded':'false','aria-controls':'quick'},'How to use this site');
const np=el('p',{class:'fp-note',role:'note'},el('span',{class:'fp-note-i',html:icon}),ntext+' ',hbtn);
const npAll=el('p',{class:'fp-note fp-note-pages',role:'note'},el('span',{class:'fp-note-i',html:icon}),ntext);
notice.replaceWith(npAll);
quick.classList.add('fp-quick');quick.querySelector('summary').hidden=true;
hbtn.onclick=()=>{quick.open=!quick.open;hbtn.setAttribute('aria-expanded',quick.open);if(quick.open)quick.scrollIntoView({block:'nearest',behavior:'smooth'})};

/* the four numbered drop-downs */
const TYPES=['landall','ratall','cenall','milall','courtall','bmdall','miscall'];
const sumYears=()=>{const a=$('#yf0').value,b=$('#yf1').value;return a&&b?`${a}–${b}`:'All years'};
const sumTypes=()=>{const on=TYPES.map(i=>$('#'+i)).filter(i=>i&&i.checked);return on.length===TYPES.length?'All types':on.length===0?'None':on.length===1?on[0].closest('label').textContent.trim():'Some types'};
const sumLoc=()=>{const c=$('#mapsec .selareas .sa-chips');const t=(c&&c.textContent.trim())||'All locations';return t.length>28?t.slice(0,26)+'…':t};
const lyr=layers.querySelector('.flist');
/* Map options in three groups (Correction and Refinement Plan, Phase 3, 3 Dec 2026). The same checkboxes are moved, not
   copied, so their handlers, defaults and the layer count stay as they were */
{const G=[['Boundaries',['c30l','twpl','ctyl']],['Geographic Features',['ter','wsl','ram','rds']],['Historical Features',['jl','wjs']],['Genealogical Records',['pnames','taxl','resl']],['Known Haplogroups',['hgR','hgEA','hgEB','hgO']]];
  const lab=id=>{const i=lyr.querySelector('#'+id);return i&&i.closest('label')};const used=new Set();
  const groups=G.map(([t,ids])=>{const f=el('fieldset',{class:'fp-lgrp'},el('legend',{},t));ids.forEach(id=>{const l=lab(id);if(l){const nt=l.nextElementSibling;f.append(l);if(nt&&nt.classList.contains('resnote'))f.append(nt);used.add(id);if(id==='c30l'){const bdw=lyr.querySelector('#bdsw');if(bdw)f.append(bdw)}}});return f});
  const rest=[...lyr.querySelectorAll('label')];
  lyr.replaceChildren(...groups);if(rest.length)groups[groups.length-1].append(...rest)}
const sumLyr=()=>{const on=[...lyr.querySelectorAll('input[type=checkbox]')].filter(i=>i.checked);return on.length===0?'No layers':on.length===1?on[0].closest('label').textContent.trim():`${on.length} layers`};
const sums=[];const refresh=()=>sums.forEach(f=>f());
/* plain headings (Phase 3); a small burgundy dot when the panel's settings differ from the defaults (Phase 4, 3 Dec) */
const step=(n,label,body,chg)=>{const d=el('details',{class:'fp-step'});const dot=el('span',{class:'fp-dot',hidden:''},el('span',{class:'vh'},' (changed from the default)'));
  const s=el('summary',{},el('span',{class:'fp-n','aria-hidden':'true'},String(n)),el('span',{class:'fp-lab'},label,dot));
  const b=el('div',{class:'fp-body'});b.append(...[].concat(body));d.append(s,b);sums.push(()=>{const c=!!chg();dot.hidden=!c;dot.title=c?'Changed from the default':''});return d};
const isDef=i=>!i||i.checked===i.defaultChecked;
const chgLoc=()=>sumLoc()!=='All locations';
const chgYears=()=>{const y=$('#y0'),a=$('#yf0'),b=$('#yf1');return !!(y&&a&&b&&(a.value&&+a.value!==+y.min||b.value&&+b.value!==+y.max))||!isDef($('#yund'))};
const chgTypes=()=>!TYPES.every(i=>isDef($('#'+i)));
const chgLyr=()=>![...lyr.querySelectorAll('input[type=checkbox]')].every(isDef);
sttypes.open=true;sttypes.querySelector('summary').hidden=true;
const lb=loc.querySelector('.tfbar');
legd.querySelector('summary').textContent='Map legend and marker key';
const col=el('aside',{class:'fp-col','aria-label':'Choose what the map shows'});
col.append(el('h2',{class:'fp-colh'},'Explore the records'),el('p',{class:'fp-colp'},'Click a county on the map, or narrow what it shows here.'),
  step(1,'Location',[el('div',{class:'fp-goto'},el('p',{class:'fp-sub'},'Go to a place'),lb),el('p',{class:'fp-sub'},'Places to include'),selarea],chgLoc),
  step(2,'Record Years',styears,chgYears),
  step(3,'Record Types',sttypes,chgTypes),
  step(4,'Map Layers',[lyr,legd,document.getElementById('undmap')],chgLyr),
  np,quick);
layers.remove();
mapsec.querySelector('.maphead').remove();mapsec.querySelector('.msh')?.remove();
filters.hidden=true;if(fbtn)fbtn.hidden=true;if(fhide)fhide.hidden=true;
$('.layout').prepend(col);
/* several drop-downs may stay open at once (Phase 3.3) */
/* the Records page's "Change areas & filters" opens the same column */
const rf=$('#recfilt');if(rf)rf.addEventListener('click',()=>{if(document.body.classList.contains('fopen')){const d=col.querySelector('details.fp-step');if(d)d.open=true}});
/* phones: the map comes straight after the drop-downs, the disclaimer after the map */
const mq=matchMedia('(max-width:720px)');const place=()=>{if(mq.matches){mapsec.after(np);np.after(quick)}else{col.append(np,quick)}};
place();mq.addEventListener('change',place);
document.addEventListener('change',()=>setTimeout(refresh));document.addEventListener('input',()=>setTimeout(refresh));document.addEventListener('click',()=>setTimeout(refresh,30));
refresh();setTimeout(refresh,300);
H.classList.add('fp');
}catch(e){console.error('front page layout',e)}
H.classList.remove('fp-wait');
})();
/* Consolidated corrections (Dec 2026): Records page, By Area. Display only: every row, id and data-sec stays.
   - generic explanations and the "records identify this county only" note under every location are removed
   - a historical township is headed by its name alone ("Saddle River Twp."): the group heading above already
     says these are historical townships, jurisdiction only
   - the cross-reference to a historical township is one short "See also" line
   - a county with only county-level records shows them as soon as it is opened
   - a state with no records listed has no heading */
(function(){try{
  function areaCC(){const L=document.getElementById('yrlist');if(!L)return;
    L.querySelectorAll('p.why2').forEach(p=>{if(/^(These give only the county|The deed index gives no township)/.test(p.textContent.trim()))p.remove()});
    L.querySelectorAll('p.conote').forEach(p=>p.remove());
    L.querySelectorAll('details.cty-d > .cty-b > details.shblk > summary .an, details.cty-d > .cty-b > details.shgrp > summary .an').forEach(a=>{if(a.dataset.cc)return;a.dataset.cc='1';
      const b=a.querySelector('.hjb');if(b)b.remove();
      const o=a.textContent,h=/\(historical township/i.test(o);let t=o.replace(/\s*\(historical township[^)]*\)\s*$/i,'').trim();
      if(h&&!/\b(Twp\.|Township|Tract|Precinct)$/.test(t))t+=' Twp.';a.textContent=t});
    L.querySelectorAll('p.shref').forEach(p=>{if(p.dataset.cc)return;p.dataset.cc='1';
      const parts=[...p.querySelectorAll('a[data-sh]')].map(a=>{const nx=a.nextSibling,t=(nx&&nx.textContent)||'',m=t.match(/“([^”]+)”/);
        let nm=m?m[1]:a.textContent;nm=nm.replace(/^Historical (.+?) township-only records$/,'$1 Twp.').replace(/^Shared township-only records:\s*/,'');
        const n=(a.textContent.match(/\d+/)||['0'])[0];a.textContent=nm;return{a,n}});
      if(!parts.length)return;p.textContent='See also: ';
      parts.forEach((x,i)=>{if(i)p.append('; ');p.append(x.a,` (${x.n} ${x.n==='1'?'record':'records'})`)})});
    L.querySelectorAll('details.cty-d > .cty-b').forEach(b=>{const only=!b.querySelector(':scope > details')&&!!b.querySelector('details.ctyblk');b.classList.toggle('coonly',only);
      if(only){const bl=b.querySelectorAll('details.ctyblk');bl.forEach(d=>{d.open=true});b.classList.toggle('co1',bl.length===1)}});
    L.querySelectorAll('h3.stsec').forEach(h=>{const n=h.querySelector('.tc');h.hidden=!!n&&+n.textContent===0})}
  const _y=buildYearList;buildYearList=function(){_y.apply(this,arguments);areaCC()};
  areaCC();
}catch(e){console.error('records by area (Dec 2026)',e)}})();
/* Preview 9.37 (Michelle, 16 Dec 2026), Records page, By Area. DISPLAY ONLY: every row, record id, data-sec, citation
   and geographic assignment stays exactly as the page builds it; nothing is added to or removed from any record.
   - Option A: in each county the historical townships (the jurisdiction at the time of the record) come first, each
     with its own "now" line naming the present-day municipalities it covers; present-day municipalities and named
     places follow, with their existing "See also" links to the historical township; county-only and no-township
     records come last and are always visible
   - Expand all / Collapse all for the area headings
   - a line names the active filters; with a search, headings show "x of y"
   - C4: a long description is shown in three lines with a "Show full text" button drawn by CSS (the text stays in the page and the row text is unchanged) */
(function(){try{
  const L=document.getElementById('yrlist'),opts=document.getElementById('recopts'),rec=document.getElementById('records');if(!L||!opts||!rec)return;
  const baseN=t=>String(t||'').replace(/\s*\((township|borough|city|town|village)\)\s*$/i,'').trim();
  const sub=t=>{const h=document.createElement('p');h.className='asub a6';h.textContent=t;return h};
  let hjN=0;
  function nowNames(d){const t=d.textContent,out=[];const re=/Could lie in:\s*([^.]*?)(?:\.\s|\.$|$)/g;let m;
    while((m=re.exec(t))){m[1].split(/,\s*/).forEach(x=>{x=baseN(x);if(x&&!out.includes(x))out.push(x)})}return out}
  function areaP6(){L.querySelectorAll('details.cty-d > .cty-b').forEach(b=>{if(b.dataset.p6)return;b.dataset.p6='1';
    const kids=[...b.children];kids.filter(e=>e.matches('p.asub')).forEach(e=>e.remove());
    const hj=kids.filter(e=>e.matches('details.shblk,details.shgrp')),tw=kids.filter(e=>e.matches('details[id^="tw-"]'));
    const co=kids.filter(e=>!e.matches('p.asub')&&!hj.includes(e)&&!tw.includes(e));
    hj.forEach(d=>{if(!d.id)d.id='hj-'+(++hjN);
      const sm=d.querySelector(':scope > summary');const names=nowNames(d);
      if(names.length&&sm&&!d.querySelector(':scope > p.anow')){const p=document.createElement('p');p.className='anow';
        p.textContent='Present-day municipalities: '+(names.length>8?names.slice(0,8).join(', ')+' and '+(names.length-8)+' more':names.join(', '))+'.';sm.after(p)}});
    const hasCoRecs=co.some(e=>e.matches('.gwrap,details.ctyblk'));
    b.replaceChildren(...(hj.length?[sub('Historical townships: the jurisdiction at the time of the record'),...hj]:[]),
      ...(tw.length?[sub('Present-day municipalities and named places'),...tw]:[]),
      ...(hasCoRecs?[sub('Records naming only the county, or no township')]:[]),...co)})}
  /* expand / collapse */
  const mk=(t,id,f)=>{const bt=document.createElement('button');bt.type='button';bt.id=id;bt.className='rexp';bt.textContent=t;bt.dataset.m='year';bt.addEventListener('click',f);return bt};
  const areaDetails=()=>[...L.querySelectorAll('details')].filter(d=>!d.matches('details.hist')&&!d.closest('tr'));
  const bx=mk('Expand all','rexpand',()=>{areaDetails().forEach(d=>{if(d.closest('details.cty-d.empty'))return;d.open=true});flash('Every heading is open.')});
  const bc=mk('Collapse all','rcollapse',()=>{areaDetails().forEach(d=>{d.open=false});flash('Every heading is closed.')});
  const st=document.createElement('span');st.className='vh';st.setAttribute('role','status');
  function flash(t){st.textContent='';setTimeout(()=>{st.textContent=t},30)}
  const grp=document.createElement('span');grp.className='rexpg';grp.dataset.m='year';grp.append(bx,bc,st);opts.appendChild(grp);
  const modeSync=()=>{grp.hidden=(typeof ordMode!=='undefined'&&ordMode!=='year')};modeSync();
  document.addEventListener('click',()=>setTimeout(modeSync,30),true);
  /* active filters line */
  const fl=document.createElement('p');fl.className='rfact';fl.setAttribute('role','status');fl.hidden=true;
  const after=rec.querySelector('.rtypes')||opts;after.after(fl);
  const rf=document.getElementById('recfilt');
  function activeFilters(){const a=[];const y0=document.getElementById('y0'),y1=document.getElementById('y1'),yu=document.getElementById('yund');
    if(y0&&y1&&(+y0.value!==+y0.min||+y1.value!==+y1.max))a.push('Record years');
    if(yu&&!yu.checked)a.push('Undated records left out');
    if(['landall','ratall','cenall','milall','courtall','bmdall','miscall'].some(i=>{const e=document.getElementById(i);return e&&!e.checked}))a.push('Record types');
    const c=document.querySelector('#records .selareas .sa-chips');if(c&&!c.querySelector('.sa-all'))a.push('Areas chosen on the map');
    return a}
  function syncFilters(){const a=activeFilters();fl.hidden=!a.length;
    fl.textContent=a.length?'Filters active ('+a.length+'): '+a.join(', ')+'. Heading counts include only the records the filters show.':'';
    if(rf){let n=rf.querySelector('.fcount');if(!n){n=document.createElement('span');n.className='fcount';rf.append(n)}n.textContent=a.length?' ('+a.length+' active)':'';rf.classList.toggle('fon',!!a.length)}}
  document.addEventListener('change',()=>setTimeout(syncFilters,60));document.addEventListener('input',()=>setTimeout(syncFilters,60));document.addEventListener('click',()=>setTimeout(syncFilters,80));
  /* search: "x of y" on headings */
  function xofy(){const q=document.getElementById('rsq'),act=!!(q&&q.value.trim());
    L.querySelectorAll('details > summary .tc').forEach(tc=>{const d=tc.closest('details');if(tc.dataset.t6!==undefined&&!act){tc.textContent=tc.dataset.t6;delete tc.dataset.t6;return}
      if(!act)return;if(tc.dataset.t6===undefined)tc.dataset.t6=tc.textContent;
      const all=new Set([...d.querySelectorAll('tr.rec[data-rid]')].map(r=>r.dataset.rid)),hit=new Set([...d.querySelectorAll('tr.rec[data-rid]:not(.rs-off)')].map(r=>r.dataset.rid));
      tc.textContent=hit.size+' of '+all.size})}
  {const q=document.getElementById('rsq');if(q)q.addEventListener('input',()=>setTimeout(xofy,420))}
  /* C4: long descriptions */
  function clampRows(){L.querySelectorAll('tr.rec td.bd').forEach(td=>{if(td.dataset.c6)return;td.dataset.c6='1';
    const txt=(td.textContent||'').trim();if(txt.length<260)return;
    const w=document.createElement('div');w.className='clamp6';while(td.firstChild)w.appendChild(td.firstChild);td.appendChild(w);
    const b=document.createElement('button');b.type='button';b.className='more6';b.setAttribute('aria-label','Show the full text of this description');b.setAttribute('aria-expanded','false');
    b.addEventListener('click',()=>{const o=w.classList.toggle('open');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Show less of this description':'Show the full text of this description')});td.appendChild(b)})}
  const _y=buildYearList;buildYearList=function(){_y.apply(this,arguments);areaP6();clampRows();xofy()};
  const _a=buildAllList;buildAllList=function(){_a.apply(this,arguments);clampRows()};
  const _t=buildTypeList;buildTypeList=function(){_t.apply(this,arguments);clampRows()};
  areaP6();clampRows();syncFilters();setTimeout(syncFilters,400);
}catch(e){console.error('records by area (9.37)',e)}})();
/* 9.2 (Michelle, 7 Dec 2026): "Open the full list" in a map pop-up (tax square, township, lettered place, county)
   opens the Records page (All Records) showing only the records that pop-up lists, under a bar that names them,
   with a "Show all records" button. The filters are not changed; records they hide are counted in the bar. */
let recFx=null;
function recFocusApply(){const box=document.getElementById('alllist');if(!box)return;let bar=document.getElementById('recfx');
  if(!recFx){if(bar)bar.hidden=true;box.querySelectorAll('tr.fxo').forEach(t=>t.classList.remove('fxo'));box.querySelectorAll('details.dec.fxe').forEach(d=>d.classList.remove('fxe'));
    box.querySelectorAll('[data-tc0]').forEach(e=>{e.textContent=e.dataset.tc0;delete e.dataset.tc0});return}
  if(!bar){bar=document.createElement('div');bar.id='recfx';bar.className='recfx';box.parentNode.insertBefore(bar,box)}
  let n=0;box.querySelectorAll('tr.rec').forEach(t=>{const on=recFx.ids.has(t.dataset.rid);t.classList.toggle('fxo',!on);const d=t.nextElementSibling;if(d&&d.classList.contains('det'))d.classList.toggle('fxo',!on);if(on)n++});
  box.querySelectorAll('details.dec').forEach(d=>{const k=d.querySelectorAll('tr.rec:not(.fxo)').length;d.classList.toggle('fxe',!k);
    const tc=d.querySelector(':scope>summary .tc');if(tc){if(tc.dataset.tc0===undefined)tc.dataset.tc0=tc.textContent;tc.textContent=k}if(k)d.open=true});
  /* ids the map window lists that the Records page does not list at all (notes kept with a lettered place) are named apart from those the filters hide */
  let idx=null;try{idx=window.__oftRecIndex&&window.__oftRecIndex()}catch(e){}
  const notL=idx?[...recFx.ids].filter(x=>!idx.has(x)).length:0,miss=Math.max(0,recFx.ids.size-n-notL);
  bar.innerHTML=`<p role="status"><b>${tipEsc(recFx.label)}</b>: showing the ${n} record${n===1?'':'s'} listed in the map window${miss>0?`; ${miss} more ${miss===1?'is':'are'} hidden by the filters or search now chosen`:''}${notL>0?`; ${notL} ${notL===1?'entry is a note':'entries are notes'} shown only on the map`:''}.</p><button type="button" class="chip prim" id="recfxx">Show all records</button>`;
  bar.hidden=false;document.getElementById('recfxx').onclick=()=>{recFx=null;recFocusApply();const b=document.getElementById('p-all');if(b)b.scrollIntoView({block:'start'})}}
function recFocusOpen(ids,label){if(!ids||!ids.length)return;recFx={ids:new Set(ids),label:label||'Records'};
  SHELL.recBrowse='all';SHELL.go('records','',true);if(ordMode!=='all')setOrd('all');
  const q=document.getElementById('rsq');if(q&&q.value){q.value='';q.dispatchEvent(new Event('input'))}
  recFocusApply();requestAnimationFrame(()=>{const b=document.getElementById('recfx');if(b)b.scrollIntoView({block:'start'});const x=document.getElementById('recfxx');if(x)x.focus({preventScroll:true})})}
(()=>{const _b=buildAllList;buildAllList=function(){_b.apply(this,arguments);recFocusApply()};
  const _s=setOrd;setOrd=function(o){if(o!=='all'&&recFx){recFx=null;recFocusApply()}return _s.apply(this,arguments)};
  /* Preview 9.29 (Michelle, 11 Dec 2026): the main Records tab always shows all records. A list opened from a map
     window ("Open the full list") stays filtered only until a main tab is clicked; the filter is never kept behind. */
  document.addEventListener('click',e=>{if(recFx&&e.target.closest&&e.target.closest('#pnav a')){recFx=null;recFocusApply()}},true);
  const box=document.getElementById('alllist');if(box&&typeof MutationObserver!=='undefined'){let busy=false;
    new MutationObserver(()=>{if(busy||!recFx)return;busy=true;try{recFocusApply()}finally{busy=false}}).observe(box,{childList:true})}})();
/* 9.3 Expanded Map View (Michelle, 7 Dec 2026). "Expand Map" makes the map fill the browser window at the same
   shape, so the view (viewBox) does not change: the same place, the same zoom percentage and the same zoom thresholds,
   only drawn larger. Filters, layers, pop-ups and the map position are untouched (nothing is redrawn by the switch
   itself). The control panel (Location, Record Years, Record Types, Map Layers) floats beside the map and can be hidden
   and shown again; its sections open and close independently as before. "Exit Expanded View" (or Esc) returns. */
(()=>{const btn=document.getElementById('mapxbtn'),svg=document.getElementById('map'),root=document.documentElement;if(!btn||!svg)return;
  const bar=document.createElement('div');bar.id='mxbar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Expanded map');
  bar.innerHTML='<button type="button" class="mxb" id="mxctl" aria-expanded="true">Hide controls</button><button type="button" class="mxb prim" id="mxexit">Exit Expanded View</button>';
  document.body.appendChild(bar);const ctl=bar.querySelector('#mxctl'),ex=bar.querySelector('#mxexit');let sy=0;
  const setCtl=open=>{root.classList.toggle('mx-noctl',!open);ctl.setAttribute('aria-expanded',open);ctl.textContent=open?'Hide controls':'Show controls'};
  const nudge=()=>{try{window.dispatchEvent(new Event('resize'))}catch(e){}};
  function enter(){if(root.classList.contains('mapx'))return;sy=window.scrollY;const w=svg.clientWidth,h=svg.clientHeight;if(w&&h)root.style.setProperty('--mx-ar',(w/h).toFixed(5));
    root.classList.add('mapx');btn.setAttribute('aria-pressed','true');setCtl(window.innerWidth>760);requestAnimationFrame(nudge);ex.focus({preventScroll:true})}
  function exit(){if(!root.classList.contains('mapx'))return;root.classList.remove('mapx','mx-noctl');btn.setAttribute('aria-pressed','false');
    requestAnimationFrame(()=>{nudge();window.scrollTo(0,sy);btn.focus({preventScroll:true})})}
  btn.addEventListener('click',()=>root.classList.contains('mapx')?exit():enter());
  ex.addEventListener('click',exit);ctl.addEventListener('click',()=>setCtl(root.classList.contains('mx-noctl')));
  document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!root.classList.contains('mapx'))return;
    const p=document.getElementById('pop');if((p&&!p.hidden)||root.classList.contains('rdlg-open'))return;exit()});
  /* leaving the Map page leaves the expanded view */
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#pnav a')&&root.classList.contains('mapx'))exit()},true);
  window.__mapx={enter,exit}})();
/* 9.3 Bold personal names (Michelle, 7 Dec 2026). DISPLAY ONLY: the stored records are not changed; text is wrapped in
   <b class="pn"> when it is shown. Spelling, punctuation, brackets and question marks are kept exactly as stored.
   Found automatically, because the records do not mark names:
     1. Kent, Kint, Kindt and Kendt with their given names or initials ("Moses & Margaret Kint", "Elias [J.] Kent",
        "William T., Joanna B. and Mary E. W. Kent", "Helmer Kent Sr.", "Kent, Aaron"), with "(Kint)" style variants;
     2. the parties either side of a deed arrow (A → B), a court "v." and a marriage "m.".
   Other people named inside longer abstracts (a witness, a neighbour) are not found reliably this way and are left as written. */
/* Associated personal names (not Kent/Kint), bolded wherever they appear in record text. Display only: the
   records are not changed. Built 7 Dec 2026 from the record text; reviewed list: consolidated-corrections/v9.4/
   associated-names.csv. Add or remove names here, spelled exactly as written in the records. */
const PN_ASSOC=[
"Aaron Bigelow","Aaron Carter","Aaron Coster","Aaron Courter","Aaron De Camp","Aaron Kerris","Aaron Quimby",
"Aaron Taylor","Abigail Brown","Abner Beach","Abner Beech","Abraham Brundage","Abraham Cook",
"Abraham Francisco","Abraham Kitchel","Abraham Ogden","Abraham Saunders","Abraham Todd","Abraham Van Gieson",
"Abraham Vanzile","Abraham W. Kinney","Abram Brundage","Abram Cotnam","Abram Scisco","Agnes Palmer",
"Alexander Dean","Alexander M. Davis","Alexander Simpson","Amos Harrison","Amos Roberts","Andrew Bartleson",
"Andrew Bell","Andrew Miller","Andrew Vanneman","Ann Condit","Ann Simpson","Anthony Zeek","Asa Bishop Fargo",
"Asa S. Cobb","Benjamin Allward","Benjamin Beach","Benjamin Cripps","Benjamin Decamp","Benjamin Lewis",
"Caleb Meeker","Caleb Tichenor","Caleb Ward","Calvin Baldwin","Catharine Willis","Catherine French",
"Catherine Parleman","Catherine Parliman","Charity Ann Jones","Charity Ann Kerris","Charles Fogg",
"Charles L. Ward","Charles Wright","Christopher G. Ellis","Christopher Sindle","Cornelius Ball",
"Cornelius Board","Cornelius Day","Cornelius Johnson","Cornelius Low","Cornelius R. Vanderhoof",
"Cornelius Scadmus","Cornelius Slingerland","Cornelius Thomas","Cornelius Voorhies","Cornelius Yorks",
"Daniel B. Ludlow","Daniel Halsey","Daniel P. Dodd","Daniel P. Zieloff","Daniel Palmer","Daniel Phoenix",
"Daniel Taylor","Danl Bigg","Danl Brown","Danl Lindsly","Danl Tompkins","David Augheltine","David Ball",
"David Bawldwin","David Beach","David Dobbins","David Garrabrant","David H. Riker","David Lacey",
"David Lewis","David Meeker","David Mintanny","David Odgen","David Ogden","David Ogden, Jr.","David Phoenix",
"David Pierson","David Sanderson","David Sergeant","David Taylor","Deborah Redding","Ebenezer S. Taylor",
"Ebenezer Teed","Edward Hampton","Edward W. Whitehead Jr.","Edwin Crosby","Elias A. Baldwin",
"Elias Jonas","Elias Kind","Elijah Anderson","Elijah Gardner","Elijah Ward","Elisha Whitaker","Eliza Inghram",
"Elizabeth Beach","Elizabeth Cole","Elizabeth J. Sigler","Elizabeth Mulliner","Elizabeth Sindlebox",
"Enoch Beach","Enoch Earl","Enoch Leonard","Ephraim Vangieson","Ephraim Vanzile","Evert H. Van Ness",
"Ezekiel Corby","Ezekiel Wilcox","Francis Francisco","Francis Speer","Frederick Jay","Garret Cozine",
"Garret Debow","Garret F. Speer","Garret Speer","Garret Vaneman","Geo. Vanwort","George Dayton",
"George Oustot","Halmagh Van Giesen","Hannah Hacket","Hannah Huse","Hannah Kitchel","Hannah Whitman",
"Hannah Whitmore","Henry B. Thompson","Henry Clap","Henry Cregier","Henry Earl","Henry Earle",
"Henry Francisco","Henry Jacocbus","Henry Ryker","Henry Speer","Henry Tindle","Isaac A. Ward",
"Isaac Canfield","Isaac Dodd","Isaac Fairchild","Isaac Ludlow","Isaac Meyers","Isaac Myers","Isaac P. Mead",
"Isaac Pool","Isaac Post","Isaac Searing","Isaac Taylor","Isaac Vangiesin","Isaac Whitehead",
"Isaac Whitehead Jur","Isaac Winans","Israel Brundage","Israel Corbet","Israel Crane","Jabez Thompson",
"Jacob Brown","Jacob Bush","Jacob Calp","Jacob Dehart","Jacob Dollar","Jacob Ford","Jacob Insoez",
"Jacob Kintt","Jacob P. Van Ness","Jacob Redding","Jacob Rich","Jacob S. Van Ness","Jacob Smith",
"James Ball","James C. Fallowfield","James Condit","James Gleen","James H. Taylor",
"James Kitchel","James Kitchell","James Kun","James Losey","James M. David","James Nicholson","James Parker",
"James Riker","Jane Bush","Jane Munn","Jane Sindlebox","Jane Van Wagener","Jeremiah Martin","Jeremiah Moore",
"Jesse Allerton","Jno Edwards","Job Bacorn","Job Baldwin","Job Brown","John A. Kanfield","John A. Kersted",
"John Allerton","John Andrews","John Bartleson","John Bundage","John Camp","John Chambers","John Chandler",
"John Chitterlin","John Clerk","John Coe Junr","John Colwell","John Condit","John Consellee","John Conseller",
"John Cookfair","John Corey","John D. Jacobsen","John Delant","John Dow","John Dwayne",
"John Edwards","John Emley","John F. Speer","John G. Corby","John Gould","John H. Miller","John H. Stephens",
"John Hardy","John I. Vreeland Jr.","John J. Baldwin","John J. Snidle","John J. Vreeland","John L. Conklin",
"John Ludlum","John M. Noe","John McGuire","John Meade","John Meeker","John Mintonye","John Morehouse",
"John Mulford","John N. Richer","John P. Cole","John Phillips","John Pierson","John R. Van Houten",
"John Rigg","John S. Brown","John Sindlebox","John Smith","John T. Hook","John T. Ireland","John Titus",
"John Townsend","John Tryon","John Van Giesen","John Van Houten","John Vreeland Jr.","John W. Masker",
"John Ward","John White","Jonathan Beach","Jonathan Burnett","Jonathan Dean","Jonathan Ingersoll",
"Jonathan Kien","Jonathan M. Meeker Jr.","Jonathan Meeker","Jos. Crowel","Jos. Harrison","Jos. Williams",
"Joseph Bartram","Joseph Bond","Joseph Collyer","Joseph Colyer","Joseph Corey","Joseph Dobbin",
"Joseph Edwards","Joseph Ellis","Joseph Gould","Joseph Harrison","Joseph Hedden","Joseph L. Whymann",
"Joseph Munn","Joseph P. Gould","Joseph S. Dodd","Joseph Sigler","Joseph Tomkins","Joseph Tuttle",
"Joseph V. Baldwin","Joseph Warren","Joseph Williams","Josiah Beach","Josiah Kay","Josiah Steele",
"Keziah Brundage","Lemuel Baldwin","Lemuel Cobb","Lewis Brown","Lewis Doane","Luke Parrot",
"Lydia Ellis","Margaret Courter","Margaret Wms","Mark W. Davis","Mary Bastedo","Mary Bursleds","Mary Evens",
"Mary Freeman","Mary Gardinghause","Mary Holton","Mary Holts","Mary Massaker","Mary Redding",
"Mary V. Knighton","Mary Van Gieson","Matilda Taylor","Matthew Bowden","Moses Decamp","Moses Edwards",
"Moses Force","Moses Padget","Moses Roberts","Moses Thorpe","Moses Tuckenor","Moses Westervelt",
"Moses William","Nathan Baldwin","Nathaniel Ball","Nathaniel Cogswell","Nathaniel Crane","Nathl Douglas",
"Nathl Squire","Noah Baldwin","Noah Beach","Paul Debow","Peter Cook","Peter Corby","Peter D. Vroom",
"Peter Doremus","Peter I. Lasher","Peter Mackie","Peter Massaker","Peter Pech","Peter Peck","Peter Speer",
"Peter Van Duesen","Peter Van Ness","Peter Vangiesen","Peter Zeliff","Phebe Convolyea","Phebe Price",
"Philip Doyle","Philip J. Schuyler","Philip Pelton","Polly Vancey","Rachel Allerton","Rachel Ellenthorn",
"Rachel Lewis","Ralph Conover","Reuben Ward","Richard Crumble","Richard Dill",
"Richard H. Francis","Richard J. Courter","Richard James","Richard Lewis","Richard Maybury","Richard Speer",
"Richard Townley","Richard Vickory","Robert Dennes","Robert G. Collyer","Robert G. Colyer",
"Robert Goble","Robert Gould","Robert Howard","Robert Silliman","Robert Stephens","Rynier Van Gieson",
"Sally Peterson","Saml Totten","Samuel Ball","Samuel Chandler","Samuel Clawson","Samuel Farrand",
"Samuel Foord","Samuel Gould","Samuel Headley","Samuel Johnson","Samuel Kin","Samuel Leonard","Samuel Moore",
"Samuel Nevill","Samuel Ogden","Samuel S. Ryno","Samuel Sackett","Samuel Springstee","Samuel Squire",
"Samuel Tuthill","Sara Cook","Sarah Bond","Sarah Bourger","Sarah Day","Sarah Ellis","Sarah Farrand",
"Sarah Hyde","Sarah Jacobus","Sarah Letts","Sarah Lewis","Sarah M. Wheeler","Sarah Payne","Sarah Shipman",
"Sarah Stillwell","Seth Leonard","Seth Smith","Silas Baldwin","Silas Condict","Silas Condit","Silas Lum",
"Simeon Crane","Simeon Vankeuten","Simeon Williams","Solomon Bailey","Solomon Brown","Stephen Bond",
"Stephen Brown","Stephen Burnet","Stephen Corby","Stephen Day","Stephen Grover","Stephen H. Doty",
"Stephen J. Gould","Stephen Munson","Stephen R. Grover","Stephen Roff","Susan C. Ely","Thomas C. Allen",
"Thomas Curry","Thomas D. Gould","Thomas Day","Thomas Dewite","Thomas Force","Thomas Francisco",
"Thomas Frott","Thomas Gould","Thomas J. Smith","Thomas Lyon","Thomas Miles",
"Thomas Millidge","Thomas O'Neil","Thomas Parrot","Thomas Parsel","Thomas Speer","Thomas Stager",
"Thomas Van Riper","Thomas Venneper","Thomas Watkins","Thos Gardner","Timothy Ball","Timothy Crane",
"Timothy Gould","Timothy Tuttle","Uriah Garrabrant","William Barton","William Berry","William Bond",
"William Brant","William Cole","William Cook","William Eagles","William Ellis","William Foord",
"William G. Crane","William Gaylord","William H. Ross","William Hall","William Kelly","William Kemp",
"William Kirk","William M. Miller","William Mitchell","William Nicholson","William Price","William Rogers",
"William Ryn","William S. Speer","William Smith","William Southwell","William Tucker","William W. Colfax",
"William W. Love","Willm Burnett","Willm Cooper","Wm Corby","Wm Corey","Wm Hidden"];
/* Authors, editors and archival references (cited sources, not people in the records): never bolded. */
const PN_REF=["Lewis Cass","Edward Manning","Robert Bolton","Thomas Grier Evans","James Alexander"];
/* Possibly fictitious legal parties (ejectment and writ forms): bolded as written, flagged on hover. */
const PN_FICT=["John Doe","John Denn","Richard Fenn"];
/* Preview 9.16 (Michelle, 8 Dec 2026: review the whole collection, including newly added records): names found by
   tools/extract/names_check.mjs that the list above missed, as written in the records. Display only. */
/* Preview 9.28: personal names the bolding missed */
PN_ASSOC.push("Jacob Baldwin","Jonathan M. Meeker");
PN_ASSOC.push("Aaron Ogden","Alfred S. Pell","Adelia Pell","Allerton, John","Alward, John","Andrew McMyer","Peter Dickerson","Barney Debow","Bethuel Pierson","Chandler, William","Christiana Hamma","George P. Martin","Daniel Baldwin","David D. Crane","Elias Dayton","Elizabeth Camp","Emma Pierson","France Speer","J. Francis Burnett","Frederick Fredericks","Mrs. Galt","George Bush","Gerard Blazier","Gerard Crane","Henry Stagg","Horace Bailey","Horace Davenport","Ira Corby","Jedidiah Allen","Jeremiah Ballard","Jno J. Chetwood","John Flahavan","John Hill","John Vreeland","Josiah Pierson","Mitchell Gould","Oswald Foord","Penelope Carter","Peter Dickinson","Peter Egbertson","Phebe Burnett","Colin Robertson","Samuel L. Tuttle","Samuel Potter","Sarah Ann Boman","Silas Howell","Solomon Mead","Stephen R. Hames","Susannah West","Theodocia Johnston","Zadock Baldwin","Malley, Simon & Maritje","Mary DeCamp","Ramsdell, Thomas F.","Ruttenber, E. M.","Leatie Earl","Miss Earl","Sarah (Shipman) Ellis","Matthias Ogden","Archilaus Lewis","Azariah Craine","Barentje Helling","Charlotte Davis","Clarissa Morse","Cristian Holton","Egbert Howland","Ellis Cook","Epenetus Howe","Euphemia A. Leonard","Evan Jones","Ezra Halsey","Ferdinand Mulliner","Helemach Vangeisen","Helen R. Anderson","Jeremh Mulford","Jerome Beers","Jo Baldwin","Joel Dobbin","Jonah Smith","Justus A. Burnet","Justus A. Burnett","Larance Holton","Lawrence Holts","Leonard D. Clift","Manning Force","Marrias Glanvell","Eliz Williams","Jurry Andriesen","Mathew Lum","Matthias D. Hunt","Philander S. Pierson","Phillip J. Schuyler","Rebecka Waldrom","Richardson Gray","Robt Goble","Rolph Conover","Rosanna Tiebow","Rufus Harrison","Salamon Davis","Thaddeus Crane","Thaddeus Russell","Zacharia Baldwin","Post, Junr John","R. I. Van Giesen","John De/D. Kent","Phebe, Daniel (Dec'd) Kent","Pierson, David","Sarah Ann","Maurice [?] Glanville","DAVID KENT","Stephen, William, David and John Kent","Saml Hayes","Samuel Pierson","Thos Ball","Euphemia [Kribelia?] Leonard","Lord Stirling","Jona[than] Pierson","Thomas Meeker","John Rutherfurd","Jonathan Deare","A[ndrew] Bell","Peter Van Gieson","Euphemia Leonard","Jona. Wade","Timo. Meeker","Nadiah[?] Potter","Stephen Crane");
const PN=(()=>{const SUR='(?:Kent|Kint|Kindt|Kendt)';
  const STOP=new Set('Admr Admx Adm Exr Exrs Exx Esq The A An Lot Lots Book Books Land Lands Deed Deeds Will Wills Of In On At To From By For And Or See Also Names Name Place Tax Taxes Census Court Common Supreme Orphans Estate Estates County Co Co. Twp Twp. Township Town City Village New Old North South East West Upper Lower Little Great Jan Jan. Feb Feb. Mar Mar. Apr Apr. May Jun Jun. June Jul Jul. July Aug Aug. Sep Sep. Sept Sept. Oct Oct. Nov Nov. Dec Dec. January February March April August September October November December Lib Lib. Vol Vol. No No. Liber Page P. Pp. Witness Witnesses Wife Son Daughter Sons Daughters Widow\'s Heirs Executor Executors Administrator Plaintiff Defendant Grantor Grantee Recorded Index Docket Minutes Volume Item Image Images Note Notes Map Survey Surveys Mortgage Mortgages Release Quitclaim Inventory Abstract Transcription Timeline Church Presbyterian Reformed Methodist Baptist Dutch First Second Third Jersey York Essex Morris Bergen Sussex Passaic Union Hunterdon Warren Somerset Middlesex Monmouth Salem Orange Rockland Westchester Ulster Dutchess Newark Caldwell Pequannock Hanover Acquackanonk Bloomfield Livingston Franklin Saddle River Brook Bridge Road Mountain Mtn Hill Pond Plains Falls Valley Swamp Meadow Farm Forge Mill Hero Michigan Mich Vermont Vt Ohio Pennsylvania Penna Connecticut Conn Virginia Massachusetts NY NJ PA CT VT Compiler Compiler’s Compiler\'s Pleas Several Various Spellings Postdates Four Per Her Mortgagee Early Dwelling House Sheriff Sheriffs State Commissioners Commissioner Suit Lord Mr Mr. Mrs Mrs. Miss Messrs Rev Rev. Dr Dr. Capt Capt. Captain Col Col. Colonel Gen Gen. Lt Lt. Lieut Lieut. Ensign Sgt Sgt. Judge Constable Collector Coroner Mayor Governor Gov Gov. Hon Hon. Widow Wid Wid. Wd Wd. Overseers Trustees Assessor'.split(' '));
  /* Preview 9.28 (Michelle, 11 Dec 2026, option B): only personal names are bold, never geographic names, government
     entities, occupational or other titles, legal terms or descriptive words: these words stop a name ("Sheriff Jacob K. Mead"
     bolds Jacob K. Mead; "State v." and "Sheriff →" are not bold). Surnames such as Squire, Sergeant, Clerk stay names. */
  const TITLE_LEAD=/^(?:Lord|Sheriff|Mr\.?|Mrs\.?|Miss|Rev\.?|Dr\.?|Capt\.?|Captain|Col\.?|Colonel|Gen\.?|Judge|Hon\.?|Widow|Wid\.?|Wd\.?)\s+/;
  /* Preview 9.27 (Michelle, 11 Dec 2026: geographic names are not personal names): the place words above stop a name;
     a word right after South/North/East/West is part of a place name ("of South Hero & Helmer Kent"), not a given name */
  const PLACE_BEFORE=/\b(?:South|North|East|West)\s+$/;
  const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+').replace(/['’]/g,"['’]");
  const REFSET=new Set(typeof PN_REF!=='undefined'?PN_REF:[]),FICTSET=new Set(typeof PN_FICT!=='undefined'?PN_FICT:[]);
  const ASSOC_RE=typeof PN_ASSOC!=='undefined'&&PN_ASSOC.length?new RegExp('(?:'+PN_ASSOC.concat(typeof PN_FICT!=='undefined'?PN_FICT:[]).filter(x=>!REFSET.has(x)).sort((x,y)=>y.length-x.length).map(esc).join('|')+')(?![A-Za-z])','g'):null;
  const isTok=t=>{if(/^[A-Z]\.$/.test(t||''))return true;if(!t||STOP.has(t)||STOP.has(t.replace(/[.,]$/,'')))return false;
    if(/^\[[A-Z?][^\]\s]{0,6}\]\??$/.test(t))return true;                     /* [J.] [?] */
    if(/^[A-Z]\.$/.test(t))return true;                                        /* initials */
    if(/^[A-Z][a-z]{1,4}\.$/.test(t))return true;                              /* Wm. Benj. Saml. */
    return /^[A-Z][a-zA-Z'’-]*\??$/.test(t)&&!/^[A-Z]{3,}$/.test(t)};          /* John, McKinney, O'Brien; not BOOK */
  /* walk left from position i over name tokens; returns the new start */
  function left(s,i,min){let st=i,n=0;
    for(;;){let sep='';if(n>0||/\s$/.test(s.slice(0,st))){const m=s.slice(0,st).match(/(\s*(?:&|and)\s*|,\s*|\s+)$/);if(!m)break;sep=m[1]}const end=st-sep.length;
      const tm=s.slice(0,end).match(/(\[[^\]\s]{1,7}\]\??|[A-Za-z][A-Za-z'’.?-]*)$/);if(!tm)break;const tok=tm[1];
      if(PLACE_BEFORE.test(s.slice(0,end-tok.length)))break;
      if(!isTok(tok)){/* "Jacob Jun Kent", "Henry Kenney Jun. Kent": a Jun between name words */
        if(!(n===0&&/^(?:Jun|Junr|Jur|Sen|Senr)\.?$/.test(tok)&&/[A-Z][a-z]+\s+$/.test(s.slice(0,end-tok.length))))break}
      if(/,/.test(sep)&&!/^[A-Z]\.$/.test(tok))break;   /* "T., Joanna" yes; "Caldwell, John" no */
      if(/[.]$/.test(tok)&&/\s/.test(sep)&&!/^[A-Z][a-z]{0,4}\.$/.test(tok))break;
      st=end-tok.length;n++}
    return n>=min?st:i}
  function right(s,i,min){let en=i,n=0;
    for(;;){const m=s.slice(en).match(/^(\s*(?:&|and)\s+|\s+)/);const sep=n?(m?m[1]:''):(m?m[1]:'');if(n&&!sep)break;
      const st=en+sep.length,tm=s.slice(st).match(/^(\[[^\]\s]{1,7}\]\??|[A-Za-z][A-Za-z'’.?-]*)/);if(!tm)break;let tok=tm[1];
      let stop=false;if(/^(?:Kent|Kint|Kindt|Kendt)\.$/.test(tok)){tok=tok.slice(0,-1);stop=true}
      else if(/\.$/.test(tok)&&!/^([A-Z]|[A-Z][a-z]{1,4}|Jr|Sr)\.$/.test(tok)){tok=tok.replace(/\.$/,'');stop=true}
      if(!isTok(tok)&&!/^(Jr|Sr)\.?$/.test(tok))break;en=st+tok.length;n++;if(stop)break}  /* a full stop ends the name ("Jacob Kent. Dated") */
    return n>=min?en:i}
  function ranges(s){const R=[];if(!s||s.length<4)return R;let m;
    /* 1. Kent-family names */
    const re=new RegExp('\\b'+SUR+'(s?)\\b','g');
    while((m=re.exec(s))){let a=m.index,b=a+m[0].length;
      /* "Hendrick Kents", "two Elias Kents": only after a given name (never "the Kents") */
      if(m[1]){const l=left(s,a,1);if(l===a||new RegExp('\\b'+SUR+'s?\\b').test(s.slice(l,a)))continue}
      const after=s.slice(b);if(/^\s*(?:Co\b|County|Island|Street|St\.|Road|Rd\.|place|Place)/.test(after)&&!/^\s*,/.test(after)){}
      let a2=left(s,a,1);
      if(a2===a){/* surname first: "Kent, Aaron O." */const k=after.match(/^,\s+/);if(k&&/^(?:Kent|Kint|Kindt|Kendt|Kintt)\b/.test(after.slice(k[0].length)))continue;/* a list of spellings, not a name */if(k&&/^(?:Widow|Wid|Wd)\b/.test(after.slice(k[0].length))){R.push([a,b]);continue}if(k){const e=right(s,b+k[0].length,1);if(e>b+k[0].length)b=e;else continue}
        /* tax-list form inside quotes, no comma: "Kent Daniel", "Kent G. John", "Kent Moses Junior", "Kent Smiel[iel] widow" */
        else if(/["“]\s*$/.test(s.slice(0,a))&&/^\s+[A-Z]/.test(after)){const e=right(s,b,1);if(e>b){b=e;const j=s.slice(b).match(/^\s+(?:Junior|Senior)\b|^\[[a-z]{1,6}\]/);if(j)b+=j[0].length}else continue}
        else continue}
      a=a2;
      const sfx=s.slice(b).match(/^(?:\/(?:Kent|Kint|Kindt|Kendt)\b)?(?:['’]s)?(?:,?\s+(?:Sr|Jr|II|III|2d|3d)\b\.?)?(?:\s*\((?:Kent|Kint|Kindt|Kendt|Kit)\??\))?/);if(sfx)b+=sfx[0].length;
      R.push([a,b])}
    /* 2. parties: A → B, A v. B, A m. B */
    const pr=/\s+(→|v\.|vs\.|m\.)\s+/g;
    while((m=pr.exec(s))){const ls=m.index,rs=m.index+m[0].length;
      let le=ls;const tail=s.slice(0,le).match(/(\s*(?:&|and)\s*(?:al|wife|ux|others)\.?|\s+et\s+al\.?)$/);if(tail)le-=tail[0].length;
      const la=left(s,le,1);if(la<le){const one=!/\s/.test(s.slice(la,le).trim());const pre=s.slice(0,la);if(!one||/(^|[,:;(]\s*|^\s*)$/.test(pre))R.push([la,le])}
      const re2=right(s,rs,1);if(re2>rs){const one=!/\s/.test(s.slice(rs,re2).trim());const post=s.slice(re2);if(!one||/^\s*($|[,;(.)]|&)/.test(post))R.push([rs,re2])}}
    /* 3. associated names from the reviewed list (PN_ASSOC); "Israel & Keziah Brundage" takes in "Israel &" */
    if(ASSOC_RE){ASSOC_RE.lastIndex=0;while((m=ASSOC_RE.exec(s))){let a=m.index,b=a+m[0].length;
      if(a>0&&/[A-Za-z]/.test(s[a-1]))continue;
      {const tl=s.slice(a,b).match(TITLE_LEAD);if(tl)a+=tl[0].length;}
      /* keep what is written right after the name with it: suffixes, "?" and "[?]", "[Glen/Gloon]", "/Ryan", "(er)", "(Kent)" */
      const sfx=s.slice(b).match(/^(?:,?\s+(?:Sr|Jr|Senr|Junr|Jur)\b\.?)?(?:\?[a-z]{0,3})?(?:\([a-z?]{1,4}\))?(?:\s*\[(?:\?|[A-Z][A-Za-z\/]{0,15})\])?(?:\s*\(\?\))?(?:\/[A-Z][a-z]+)?(?:\s+\((?:Kent|Kint|Kindt|Kendt)\??\))?/);if(sfx)b+=sfx[0].length;
      /* shared surname: "Israel & Keziah Brundage", "William S. & Lydia Ellis" (not after another name word, not a Kent) */
      const co=s.slice(0,a).match(/([A-Z][a-z]+(?:\s+[A-Z]\.)?)\s*&\s*$/);
      if(co&&isTok(co[1].split(/\s/)[0])&&!/^(?:Kent|Kint|Kindt|Kendt)$/.test(co[1])&&!/\b[A-Z][A-Za-z.]*\s*$/.test(s.slice(0,a-co[0].length)))a-=co[0].length;
      R.push([a,b])}}
    /* Preview 9.16: given names listed after a family word: "Children: Catharine, John, Sarah ... and Jacob", "Children by
       Sarah: Lewis, Elias", "Wife, Anne,", "Son, John.", "sons Joseph and Richard", "heirs Mary Jane (m. ...), William",
       "Widow Sarah & Son". Each given name is bolded on its own; the list stops at the first word that is not a name. */
    const kin=/\b(?:[Cc]hildren(?:\s+named|\s+by\s+[A-Z][a-z]+)?\s*[:—–-]\s*|[Cc]hildren\s*—\s*|[Hh]eirs\s+|[Ss]ons?\s*[,:]?\s+|[Dd]aughters?\s*[,:]?\s+|[Ww]ife\s*,?\s+|[Ww]idow\s+)(?=[A-Z])/g;
    const GN=/^([A-Z][a-z]+(?:\s+(?:Ann|Jane|Maria|Eliza|Elizabeth|Margaret|Catharine|Mary))?)(\s*\([^)]{1,40}\))?(\s*'[A-Z][a-z]+')?/;
    while((m=kin.exec(s))){let i=m.index+m[0].length;
      for(let c=0;c<20;c++){const g=s.slice(i).match(GN);if(!g)break;const w=g[1];if(STOP.has(w.split(/\s/)[0])||/^(?:Kent|Kint|Kindt|Kendt|Esq)$/.test(w))break;
        R.push([i,i+w.length]);i+=g[0].length;const sep=s.slice(i).match(/^(?:,\s*(?:and\s+|&\s*)?|\s+(?:and|&)\s+)(?=[A-Z])/);if(!sep)break;i+=sep[0].length}}
    /* by X: "Children by Sarah:" and "; by Helen:" */
    const by=/\bby\s+([A-Z][a-z]+)\s*:/g;while((m=by.exec(s))){if(!/[Cc]hildren|;\s*$/.test(s.slice(Math.max(0,m.index-40),m.index)))continue;const st=m.index+m[0].indexOf(m[1]);if(!STOP.has(m[1]))R.push([st,st+m[1].length]);
      let i=m.index+m[0].length;const sp=s.slice(i).match(/^\s*/);i+=sp[0].length;
      for(let c=0;c<20;c++){const g=s.slice(i).match(GN);if(!g)break;const w=g[1];if(STOP.has(w.split(/\s/)[0]))break;R.push([i,i+w.length]);i+=g[0].length;const sep=s.slice(i).match(/^(?:,\s*(?:and\s+|&\s*)?|\s+(?:and|&)\s+)(?=[A-Z])/);if(!sep)break;i+=sep[0].length}}
    /* a given name joined to a titled name keeps its bold: "Henry & Mrs. Mary Burstedo Kent" bolds Henry (Preview 9.28) */
    const tj=/\b([A-Z][a-z]+)(\s*(?:&|and)\s+(?:Mrs?\.?|Miss)\s+)(?=[A-Z])/g;while((m=tj.exec(s))){if(isTok(m[1])&&!/^(?:Kent|Kint|Kindt|Kendt)$/.test(m[1]))R.push([m.index,m.index+m[1].length])}
    /* "w/Dennis Harrison", "against Timothy Crane": two or more name words */
    const wr=/(?:\bw\/|\bagainst\s+)(?=[A-Z])/g;while((m=wr.exec(s))){const st=m.index+m[0].length,e=right(s,st,2);if(e>st)R.push([st,e])}
    R.sort((x,y)=>x[0]-y[0]);const out=[];R.forEach(r=>{const l=out[out.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else out.push(r.slice())});
    /* a flagged (possibly fictitious) name joined to another name gets its own bold, so it can carry the flag */
    const sp=[];out.forEach(([a,b])=>{const t=s.slice(a,b);let hit=null;FICTSET.forEach(f=>{const k=t.indexOf(f);if(k>0&&!hit)hit=[k,f]});
      if(!hit){sp.push([a,b]);return}const k=a+hit[0],e=k+hit[1].length,pre=s.slice(a,k).replace(/\s*(?:&|and|,)?\s*$/,'');
      if(pre.length)sp.push([a,a+pre.length]);sp.push([k,e]);const post=s.slice(e,b).replace(/^\s*(?:&|and|,)?\s*/,'');if(post.length)sp.push([b-post.length,b])});
    return sp.filter(([a,b])=>b>a&&s.slice(a,b).trim().length>1&&!REFSET.has(s.slice(a,b).trim()))}
  /* citations, places and map-marker fields stay in regular type (Michelle, 21 Dec 2026): names inside them are not bolded */
  const SKIP='b,strong,script,style,a,button,input,select,textarea,summary .tc,.tbg,.pn,svg,code,.im,.df.cite dd,.df.pl dd,.df.mk dd,.canon-c,.canon-p';
  function run(root){if(!root||!root.ownerDocument)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
      const p=n.parentElement;if(!p||!/[A-Z]/.test(n.nodeValue))return NodeFilter.FILTER_REJECT;return p.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
    const todo=[];for(let n=w.nextNode();n;n=w.nextNode())todo.push(n);
    todo.forEach(n=>{const s=n.nodeValue,rs=ranges(s);if(!rs.length)return;const f=document.createDocumentFragment();let i=0;
      rs.forEach(([a,b])=>{if(a>i)f.appendChild(document.createTextNode(s.slice(i,a)));const e=document.createElement('b');e.className='pn';e.textContent=s.slice(a,b);if(FICTSET.has(e.textContent.trim())){e.classList.add('pn-fict');e.title='Possibly a fictitious legal name (used in ejectment and writ forms)'}f.appendChild(e);i=b});
      if(i<s.length)f.appendChild(document.createTextNode(s.slice(i)));n.parentNode.replaceChild(f,n)})}
  /* everything that shows record text: Records, Name Index, map windows, record window, hover boxes */
  const roots=()=>['records','names','popb','tip'].map(id=>document.getElementById(id)).concat([...document.querySelectorAll('.rdlg-b')]).filter(Boolean);
  let busy=false;const pend=new Set();let raf=0;
  const flush=()=>{raf=0;busy=true;try{pend.forEach(n=>{if(n.isConnected)run(n)})}finally{pend.clear();obs.takeRecords();busy=false}};
  const obs=typeof MutationObserver!=='undefined'?new MutationObserver(recs=>{if(busy)return;recs.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)pend.add(n);else if(n.nodeType===3&&n.parentElement)pend.add(n.parentElement)}));
    if(pend.size&&!raf)raf=requestAnimationFrame(flush)}):null;
  function start(){busy=true;try{roots().forEach(r=>run(r))}finally{busy=false}
    if(obs){roots().forEach(r=>obs.observe(r,{childList:true,subtree:true}));
      /* the record window is added once, later */new MutationObserver(()=>{document.querySelectorAll('.rdlg-b').forEach(r=>{if(!r.dataset.pno){r.dataset.pno=1;obs.observe(r,{childList:true,subtree:true})}})}).observe(document.body,{childList:true})}}
  return {ranges,run,start}})();
PN.start();

/* ---- technical audit, 7 Dec 2026 ---- */
/* Touch screens: each marker's invisible tap circle (circle.hit) grows toward 40 px across on screen, but never
   past half the distance to the nearest marker, so two tap areas never overlap; it never shrinks below the
   size drawn before. The visible markers are not changed. Runs after each zoom or pan settles. */
function hitFit(){try{
  if(!window.matchMedia||!matchMedia('(pointer:coarse)').matches)return;
  const svg=document.getElementById('map');if(!svg)return;
  const L=[];svg.querySelectorAll('g.mk').forEach(g=>{const h=g.querySelector('circle.hit');if(!h||!g.getClientRects().length)return;
    if(h.dataset.r0===undefined)h.dataset.r0=h.getAttribute('r');const r0=+h.dataset.r0;h.setAttribute('r',r0);
    const b=h.getBoundingClientRect();if(!b.width)return;L.push({h,r0,ppu:b.width/(2*r0),x:b.left+b.width/2,y:b.top+b.height/2})});
  /* consolidated preview 9.15: a tap area also stops at the edge of anything else that opens on a tap (county names,
     county-only count markers), so a tap on those keeps opening them (Michelle: touch areas must not
     interfere with neighbours) */
  const shown=t=>{for(let n=t;n&&n!==svg;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return false}return true};
  const O=[];svg.querySelectorAll('g.c30lab[data-cgo] text,text.cntylabel[data-cgo],g.ccmk circle.hit,g.ov-cty[data-c] text,g.ov-cty[data-c] rect:not(.ov-water)').forEach(t=>{
    const r=t.getBoundingClientRect();if(r.width&&r.height&&shown(t))O.push(r)});
  L.forEach(a=>{let d=Infinity;L.forEach(b=>{if(b!==a){const q=Math.hypot(a.x-b.x,a.y-b.y);if(q<d)d=q}});
    let e=Infinity;O.forEach(r=>{const q=Math.hypot(Math.max(r.left-a.x,0,a.x-r.right),Math.max(r.top-a.y,0,a.y-r.bottom));if(q<e)e=q});
    const px=Math.max(a.r0*a.ppu,Math.min(20,d/2,e));a.h.setAttribute('r',(px/a.ppu).toFixed(2))});
}catch(e){}}
/* 9.20 (Michelle, 9 Dec 2026, item B): markers drawn on top of one another (the lettered markers G and J at Hanover, D and Q near
   Rockaway) can each be chosen. A click or tap where two or more markers overlap opens a short list of the markers there, and each
   entry opens that marker's own window. Where only one marker is under the pointer it opens at once, as before. Marker positions and
   sizes are unchanged. Keyboard users already reach every marker with the Tab key. */
(function(){const svg=document.getElementById('map');if(!svg)return;let pass=false;
  const shown=t=>{for(let n=t;n&&n!==svg&&n.nodeType===1;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false}return true};
  const shapeOf=g=>g.querySelector('circle.c')||g.querySelector('circle:not(.hit):not(.pring):not(.early)')||g.querySelector('rect:not(.early)');
  function under(x,y,pad){const out=[];svg.querySelectorAll('g.mk[role=button]').forEach(g=>{if(g.closest('.ovw'))return;const c=shapeOf(g);if(!c||!shown(c))return;const b=c.getBoundingClientRect();if(!b.width)return;
      const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;
      const inside=c.tagName==='circle'?Math.hypot(x-cx,y-cy)<=b.width/2+pad:(x>=b.left-pad&&x<=b.right+pad&&y>=b.top-pad&&y<=b.bottom+pad);
      if(inside)out.push({g,d:Math.hypot(x-cx,y-cy)})});return out.sort((a,b)=>a.d-b.d).map(o=>o.g)}
  svg.addEventListener('click',e=>{if(pass||e.detail>1)return;const touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    const gs=under(e.clientX,e.clientY,touch?3:0);if(gs.length<2)return;
    e.stopImmediatePropagation();e.preventDefault();if(typeof tipHide==='function')tipHide();
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    popShow(gs.length+' markers at this spot','<p>These markers overlap on the map. Choose one to open it.</p><div class="mkpick">'+gs.map((g,i)=>'<button type="button" class="chip mkchoice" data-i="'+i+'">'+esc(g.getAttribute('aria-label')||'Marker')+'</button>').join('')+'</div>',null);
    document.querySelectorAll('#popb .mkchoice').forEach(b=>b.addEventListener('click',()=>{const g=gs[+b.dataset.i];popHide();pass=true;
      try{g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))}finally{pass=false}}))},true)})();
/* 9.19 (Michelle, 9 Dec 2026, map selection review): the larger invisible tap ring round a marker (touch screens) never wins over
   something you can see. A tap on another marker's visible circle or letter, or on a township or county name, opens that one, even where this ring overlaps it
   (the lettered markers G and J at Hanover); a ring whose marker lies outside the visible map (cut off at the edge) does nothing,
   so a tap at the edge never opens a marker you cannot see. Marker sizes and positions are unchanged. */
(function(){const svg=document.getElementById('map');if(!svg)return;
  const shown=t=>{for(let n=t;n&&n!==svg&&n.nodeType===1;n=n.parentNode){const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<.05)return false}return true};
  const viewRect=()=>{let r=svg.getBoundingClientRect();const pb=svg.parentNode&&svg.parentNode.getBoundingClientRect?svg.parentNode.getBoundingClientRect():r;
    return {left:Math.max(r.left,pb.left,0),top:Math.max(r.top,pb.top,0),right:Math.min(r.right,pb.right,innerWidth),bottom:Math.min(r.bottom,pb.bottom,innerHeight)}};
  svg.addEventListener('click',e=>{const h=e.target;if(!h||!h.classList||!h.classList.contains('hit'))return;const own=h.closest('g.mk');if(!own)return;
    const x=e.clientX,y=e.clientY;
    /* a visible part of another marker under the finger */
    for(const el of document.elementsFromPoint(x,y)){if(el===svg)break;if(el.classList&&el.classList.contains('hit'))continue;
      const g=el.closest&&el.closest('g.mk,text.tfc,text.lk,[data-cgo]');if(!g||!shown(el))continue;if(g===own)return;
      e.stopPropagation();e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y,detail:e.detail}));return}
    /* the marker itself cut off by the edge of the map: only its visible part answers */
    const c=own.querySelector('circle.c')||own.querySelector('circle:not(.hit)');const v=viewRect();
    if(c){const b=c.getBoundingClientRect(),cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;
      if((cx<v.left||cx>v.right||cy<v.top||cy>v.bottom)&&Math.hypot(x-cx,y-cy)>b.width/2){e.stopPropagation();e.preventDefault()}}},true)})();
/* Skip to main content: move focus to the first part of the page that is showing (filters on the map page). */
(function(){const k=document.querySelector('a.skip');if(!k)return;k.addEventListener('click',e=>{e.preventDefault();
  const t=['#filters','#records','#names','#reference'].map(q=>document.querySelector(q)).find(n=>n&&n.getClientRects().length);if(!t)return;
  if(!t.hasAttribute('tabindex'))t.setAttribute('tabindex','-1');t.focus();t.scrollIntoView({block:'start'})})})();

/* ===== Map Layers, Markers and Legend Redesign (18 Dec 2026; private preview) =====================================
   Early Residents and Known Haplogroups. Data arrives in two plain globals, so the real inventory can be loaded without
   touching this code (see docs/early-residents.md):
     window.OFT_RES = [{id,n,by,lv:'place'|'twp'|'cty',lat,lon,tk,ck,hg,src,rids}]   one entry per person and documented residence
        by = earliest documented year (must be before 1800), tk = old-township key (lv 'twp'), ck = county label (lv 'cty'),
        rids = record ids (UUIDs) that establish it, hg = optional haplogroup code
     window.OFT_HG  = {markerKey: 'R'|'EA'|'EB'|'O'}    marker keys 'm:<letter>' (property) or 'r:<id>' (resident)
   Nothing here reads or writes the database. No resident or haplogroup is assigned in code. ---------------------------- */
let resLyr=false;
const RES_BEFORE=1800;
/* grouping presets, tested in the preview: thr = screen px within which individuals join one group; from = zoom % below which
   place-level residents are only shown as groups */
const RES_PRESETS={A:{thr:28,from:0},B:{thr:46,from:150},C:{thr:70,from:250}};
window.OFT_RESCFG=window.OFT_RESCFG||RES_PRESETS.B;
const resList=()=>(window.OFT_RES||[]).filter(q=>q&&q.by&&q.by<RES_BEFORE);
/* ticking the layer zooms to where the names show, centred on the townships that have residents (Michelle, 18 Dec 2026
   20:02 UTC); a view already at that level is left as it is */
function resAutoZoom(){try{const ks=[...new Set(resList2().filter(q=>q.lv!=='out'&&q.tk).map(q=>q.tk))].map(k=>TF[k]?tfLL(k):null).filter(Boolean);if(!ks.length)return;
  const pts=ks.map(ll=>P(ll[0],ll[1])),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const b=Z.home(),v=Z.view();if(!b)return;const want=resNamesPct();if(b[2]/v[2]*100>=want-1)return;
  Z.zoomToPct(cx,cy,want);const mp=document.getElementById('map'),r=mp&&mp.getBoundingClientRect();if(r&&(r.bottom<60||r.top>innerHeight-60))mp.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(e){}}
{const m={resl:v=>{resLyr=v;draw();if(v)resAutoZoom()},hgR:v=>{hgOn.R=v;draw()},hgEA:v=>{hgOn.EA=v;draw()},hgEB:v=>{hgOn.EB=v;draw()},hgO:v=>{hgOn.O=v;draw()}};
 Object.keys(m).forEach(id=>{const i=document.getElementById(id);if(i)i.onchange=()=>m[id](i.checked)});
 const r=document.getElementById('resl');if(r)resLyr=r.checked}
/* No residents loaded (19 Dec 2026): the Early residents box, its note and its legend entries are hidden, so the map never
   offers an empty layer; they appear once entries are approved */
function resAvail(){const r=document.getElementById('resl');if(!r)return;let has=false;try{has=resList2().length>0}catch(e){}
  const l=r.closest('label');if(l)l.style.display=has?'':'none';document.querySelectorAll('.resleg').forEach(n=>{n.style.display=has?'':'none'});
  if(!has){resLyr=false;const n=document.getElementById('resnote');if(n)n.hidden=true}else resLyr=r.checked}
resAvail();addEventListener('load',()=>{const was=resLyr;resAvail();if(resLyr!==was)try{draw()}catch(e){}});
const resEsc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function resPerson(q){const lv={place:'at a place on the map',twp:'in the township only (exact place not known)',cty:'in the county only (township not known)'}[q.lv]||'';
  const hg=q.hg&&{R:'Haplogroup R',EA:'Haplogroup E: Branch A',EB:'Haplogroup E: Branch B',O:'Haplogroup: Other'}[q.hg];
  return `<li><b>${resEsc(q.n)}</b>, documented before ${RES_BEFORE} (${resEsc(q.by)}), ${lv}.${q.src?` Source: ${resEsc(q.src)}.`:''}${hg?` Lineage: ${hg}.`:''}</li>`}
function resOpen(title,people,note){const rids=[].concat(...people.map(q=>q.rids||[])).filter(Boolean);
  tipHide();popShow(title,`<p>${people.length} ${people.length===1?'resident':'residents'} (people, not records). ${note||''}</p><ul>${people.map(resPerson).join('')}</ul>`,popHide,'',rids)}
function resDiamond(g,x,y,hgc,hit){
  if(hgc){const rr=10.2+HG_GAP+hgW()/2;el('circle',{class:'hgr',cx:x,cy:y,r:rr,style:'--hg:'+hgc.v+';stroke-width:'+hgW().toFixed(2)},g)}
  el('rect',{class:'rdia',x:x-6.2,y:y-6.2,width:12.4,height:12.4,rx:1.5,transform:`rotate(45 ${x} ${y})`},g);
  el('path',{class:'rstar',d:`M${x} ${y-4.3}L${x+1.25} ${y-1.35}L${x+4.3} ${y-1.2}L${x+1.95} ${y+.75}L${x+2.65} ${y+3.8}L${x} ${y+2.1}L${x-2.65} ${y+3.8}L${x-1.95} ${y+.75}L${x-4.3} ${y-1.2}L${x-1.25} ${y-1.35}Z`},g);
  el('circle',{class:'hit',cx:x,cy:y,r:hit||20},g)}
/* Early residents (to 1810) from the approved register (Michelle, 18 Dec 2026). Documented and probable residence shown
   apart (entries without a cited source are left off in the data). One tag per township (people tied to a lettered
   marker in it are counted there too), one per county for county-only entries, and one beside lettered markers A, B, D and G.
   Entries: {no,n,cls:'D'|'P',lv:'mk'|'twp'|'cty'|'out',mk,tk,ck,pl,yr,rids} in window.OFT_RES (preview file only). */
const RES_TW_ANCH={pompton:'h:pompton'};
/* names from 500% (Michelle, 18 Dec 2026 23:08 UTC), or from twice the zoom at which the detailed map starts on this screen (phones: 550%) */
/* 9.70 (Michelle, 19 Dec 2026 00:51 UTC, option B): computers from 500%; tablets and phones (map narrower than 900 px) later,
   to keep the boxes off the markers; window.__resNP overrides for testing */
const RES_NP={desk:500,tab:800,phone:900};
const resNamesPct=()=>{if(window.__resNP)return window.__resNP;const w=(document.getElementById('map')||{}).clientWidth||1000;return w>=900?RES_NP.desk:w>=560?Math.max(RES_NP.tab,2*Z.detailPct()):Math.max(RES_NP.phone,2*Z.detailPct())};
const resNamesAt=v=>{const b=Z.home();if(!b)return false;return b[2]/v[2]*100>=resNamesPct()-1};
let resRecIdx=null;
function resRecs(ids){if(!resRecIdx){resRecIdx=new Map();(typeof TFK!=='undefined'?TFK:[]).forEach(k=>{let o;try{o=tfData(k,true)}catch(e){return}TFT.forEach(([q])=>(o[q]||[]).forEach(x=>{if(x[2]&&!resRecIdx.has(x[2]))resRecIdx.set(x[2],[x[0],q,x[1]])}))})}
  return ids.map(id=>resRecIdx.get(id)).filter(Boolean).sort((a,b)=>(a[0]||9999)-(b[0]||9999))}
const resYr=q=>String(q.yr||'').replace('-','–');
/* one person: register place and years, the record(s) behind those years, then every supporting record */
/* documented first, then probable; each by its first year */
const resOrd=L=>L.slice().sort((a,b)=>(a.cls===b.cls?0:a.cls==='D'?-1:1)||(parseInt(a.yr,10)||9999)-(parseInt(b.yr,10)||9999));
const resHgTxt=q=>{const c=window.OFT_HG&&window.OFT_HG['r:'+q.no];return c?({R:'Haplogroup R',EA:'Haplogroup E: Branch A',EB:'Haplogroup E: Branch B',O:'Haplogroup: Other'}[c]||''):''};
const resCls=q=>q.cls==='P'?'Probable residence':q.cls==='D'?'Documented residence':'Early resident';
/* one person: register place and years, the record(s) behind those years, then every supporting record */
/* 9.74 (Michelle, 19 Dec 2026 04:22 UTC): an approximate resident point (James Kent at Ponds) gets the same hover box and
   window as marker O: name and place, the location basis and ring, then each part of its note (residence evidence,
   property, source with the deed images) */
const resPtBasis=q=>(q.approx?'Approximate locality':'Place on the map')+(resHgTxt(q)?'. '+resHgTxt(q):'');
function resPtTip(q){const nm=(RESPT_NM[q.no]||q.n)+' ('+(q.lab||resYr(q))+')',d=document.createElement('div');d.innerHTML=q.html||'';const li=[];
  d.querySelectorAll('h4').forEach(h=>{const p=[];let n=h.nextElementSibling;while(n&&n.tagName!=='H4'){if(n.tagName==='P'&&!n.classList.contains('resno'))p.push(n.textContent.trim());n=n.nextElementSibling}
    const t=(p[0]||'').replace(/\s+/g,' ');if(t)li.push(`<li><b>${tipEsc(h.textContent)}:</b> ${tipEsc(t.length>190?t.slice(0,187)+'…':t)}</li>`);
    const src=p.find(x=>/^Source:/.test(x));if(src)li.push(`<li>${tipEsc(src.replace(/\s+/g,' '))}</li>`)});
  return `<div class="th"><span class="tn" style="background:var(--pin)">&#9733;</span><span>${tipEsc(nm)}: ${tipEsc(q.pl)}</span></div><div class="tb">${tipEsc(resPtBasis(q))}</div>${li.length?'<ul>'+li.join('')+'</ul>':''}<div class="tm">Click for a window with the evidence, source citation and deed images.</div>`}
function resPersonOpen(q){if(q.html){tipHide();popShow((RESPT_NM[q.no]||q.n)+(q.lab?' ('+q.lab+')':' '+resYr(q))+': '+q.pl,`<p>${resEsc(resPtBasis(q))}. <b>Early resident</b>.</p>`+q.html,popHide,'',q.rids||[]);return}const ids=q.rids||[],rs=resRecs(ids),y=String(q.yr||'').split('-').map(n=>parseInt(n,10)).filter(n=>n>0);
  const rec=x=>`<li><span class="cy">${x[0]||'n.d.'}</span>${tbg(x[1])}<span class="ct">${x[2]}</span></li>`;
  const ends=y.length?[...new Set([y[0],y[y.length-1]])].map(n=>rs.filter(x=>x[0]===n)):[];
  const endTxt=ends.length&&ends.every(e=>e.length)?`<h4 class="resh">Behind the years ${resEsc(resYr(q))}</h4><ul class="chrono">${ends.map(e=>rec(e[0])).join('')}</ul>`:'';
  tipHide();popShow(q.n+' '+resYr(q)+(q.cls==='P'?' (probable)':''),`<p><b>${resCls(q)}</b>, ${resEsc(q.pl)}, ${resEsc(resYr(q))} (register ${resEsc(q.no)}).${resHgTxt(q)?' <b>'+resHgTxt(q)+'</b>.':''} ${q.cls==='P'?'Indirect evidence, such as a freeholder list, a poll list or a tax ratable, puts this person in the place at that time; no record states where they lived.':q.cls==='D'?'A record states where this person lived, names a house as theirs, or puts land in their occupation.':'A record on this site that cites its source puts this person in the place at that time.'}</p>`+endTxt+
    (ids.length?`<h4 class="resh">All supporting records (${ids.length})</h4>`+(rs.length?`<ul class="chrono">${rs.map(rec).join('')}</ul>`:'')+(rs.length<ids.length?`<p class="resno">${ids.length-rs.length} more ${ids.length-rs.length===1?'is':'are'} not filed with a township on the map; “Open the full list” shows every one.</p>`:''):'<p class="resno">The register lists no single supporting record for this entry.</p>'),popHide,'',ids)}
/* Swine Field (20 Dec 2026): when the Swine Field marker F exists, the Early Residents entries N3 (Simon Kent) and N4 (Mary [Kent]) are also listed in its pop-up. They stay in the Early Residents layer (Essex Co. box, county level) and draw no marker of their own. Display only: the stored entries, their record links and the register numbers are unchanged. */
const SWINE_RES=['N3','N4'];
/* marker F is Simon Kent/Mary [Kent] (Swine Field) once the entry for F says so; before that F is the former Isaac Kent place, shown only at lot 2 of marker E */
function swineOn(){return R.some(r=>r.k==='F'&&/^Simon Kent/.test(r.t||''))}
/* 20 Dec 2026 (Michelle): "Swine Field" is also shown as a geographic place name in the same style as Pine Brook and the other historical localities (a small dot and an italic name),
   at the Swinefield locality on the Essex side of the Passaic, a little east of the Swinefield Bridge hamlet point (OpenStreetMap node 8849838711, 40.8275, -74.3349), so that the dot is not hidden by the river line. Approximate. Display only; no pin or diamond, no record or stored place changes. */
if(swineOn()){if(typeof TOWNS!=='undefined'&&!TOWNS.some(t=>t[2]==='Swine Field'))TOWNS.push([40.8256,-74.3312,'Swine Field']);if(typeof TLO!=='undefined'&&!TLO['Swine Field'])TLO['Swine Field']=[-6,4,'end']}
/* shown wording only (this page's copy of the entries): the place text names Swine Field as an approximate locality and points to marker F; the stored text is unchanged */
if(swineOn()&&window.OFT_RES)window.OFT_RES.forEach(q=>{if(q&&SWINE_RES.includes(q.no)&&q.pl&&!/approximate/.test(q.pl))q.pl='Swine Field, Essex Co. (approximate locality; see marker F)'});
function swineResHtml(){const L=(window.OFT_RES||[]).filter(q=>q&&SWINE_RES.includes(q.no));if(!L.length)return'';return `<h4 class="pph">Early Residents entries shown here</h4><ul>${L.map(q=>`<li><button type="button" class="resbtn" data-no="${resEsc(q.no)}"><b>${resEsc(q.n)}</b> ${resEsc(resYr(q))}</button> <span class="resno">(register ${resEsc(q.no)}; recorded at county level, Essex Co.)</span></li>`).join('')}</ul>`}
function swineResHook(){document.querySelectorAll('#popb button.resbtn').forEach(b=>b.addEventListener('click',()=>{const q=(window.OFT_RES||[]).find(x=>x.no===b.dataset.no);if(q)resPersonOpen(q)}))}
function resList2(){return (window.OFT_RES||[]).filter(q=>q&&(q.cls==='D'||q.cls==='P'||q.cls==='R'))}
function resOpen2(title,people,note){const ps=resOrd(people),D=ps.filter(q=>q.cls!=='P'),Pp=ps.filter(q=>q.cls==='P'),one=!Pp.length;
  const li=q=>`<li${q.cls==='P'?' class="resprob"':''}><button type="button" class="resbtn" data-no="${resEsc(q.no)}">${q.cls==='P'?'':'<b>'}${resEsc(q.n)}${q.cls==='P'?'':'</b>'} ${resEsc(resYr(q))}</button>${q.cls==='P'?' <span class="resp">probable</span>':''}, ${resEsc(q.pl)} <span class="resno">(register ${resEsc(q.no)})</span></li>`;
  tipHide();popShow(title,`<p>${one?`${ps.length} early ${ps.length===1?'resident':'residents'}`:`${D.length} with documented residence and ${Pp.length} with probable residence`} through 1810 (people, not records). ${note||''} Click a name for the records behind the years.</p>`+
    (one?`<ul>${ps.map(li).join('')}</ul>`:'')+(!one&&D.length?`<h4 class="resh">Documented residence (${D.length})</h4><ul>${D.map(li).join('')}</ul>`:'')+(Pp.length?`<h4 class="resh">Probable residence (${Pp.length})</h4><ul>${Pp.map(li).join('')}</ul>`:''),popHide,'',[]);
  document.querySelectorAll('#popb button.resbtn').forEach(b=>b.addEventListener('click',()=>{const q=people.find(x=>x.no===b.dataset.no);if(q)resPersonOpen(q)}))}
function resNote(){const n=document.getElementById('resnote');if(!n)return;const L=resList2(),on=L.filter(q=>q.lv!=='out'),out=L.filter(q=>q.lv==='out');
  n.hidden=!resLyr;if(document.body.dataset.region==='hamp'){n.textContent='No early residents are mapped in the Virginia (Hampshire) region yet. A name appears here only when a record on this site that cites its source places a Kent or Kint there.';return}
  if(!L.length){n.textContent='No residents loaded yet.';return}
  const np=on.filter(q=>q.cls==='P').length;n.textContent=(np?`${on.length-np} documented and ${np} probable early residents`:`${on.length} early residents`)+', shown by township once you zoom in past the county overview, with names from 500%.'+(out.length?` ${out.length} outside the mapped area: ${out.map(q=>q.n+', '+q.pl).join('; ')}.`:'')}
window.__resExp=window.__resExp||new Set();/* 20 Dec 2026 (Michelle): every name shows by default; __resCol holds the groups the reader collapsed with "Show Less" */
window.__resOpen=window.__resOpen||new Set();/* 20 Dec 2026 (Michelle, 05:43 UTC): compact by default; __resOpen holds the groups the reader expanded with "Show More" */
function drawRes(v){try{drawXPlaces();drawResPts()}catch(e){}/* 9.71: points first, so the boxes are placed clear of them */
  const svg=document.getElementById('map');if(!svg||!resLyr)return;
  resNote();
  if(svg.classList.contains('zov')){svg.querySelectorAll('g.reslay').forEach(n=>n.remove());window.__resKey='';return}/* the detailed map only */
  const all=resList2().filter(q=>q.lv!=='out');if(!all.length){svg.querySelectorAll('g.reslay').forEach(n=>n.remove());return}
  const zs=window.ZS||1,key=Math.round(zs*1000)+':'+v.map(n=>Math.round(n)).join()+view+JSON.stringify(hgOn)+all.length+(resNamesAt(v)?'n':'t');
  if(key===window.__resKey&&svg.querySelector('g.reslay'))return;window.__resKey=key;
  svg.querySelectorAll('g.reslay').forEach(n=>n.remove());
  const lay=el('g',{class:'reslay'});svg.appendChild(lay);
  /* two levels (Michelle, 18 Dec 2026 18:59, 19:22 and 19:37 UTC): intermediate zoom = one tag per township, place or county
     reading "Early Resident(s)" with its count; closer zoom = as many names as fit, with their years, each with the gold
     diamond and white star (one resident class, 19:49 UTC), and "Show N more" for the rest, grouped in one panel per township, place or county so that a township-only residence never looks like a
     point. Clicking a name opens the records behind its years. */
  const names=resNamesAt(v);
  const tag=(cx,cy,people,title,note,place,compact)=>{const n=people.length,p=people.filter(q=>q.cls==='P').length,d=n-p,label=n===1?'Early Resident':'Early Residents';
    const g=el('g',{class:'mk restag',tabindex:0,role:'button','aria-label':`${title}: ${p?`${d} documented, ${p} probable`:n} early ${n===1?'resident':'residents'}. Open the list.`},lay);
    const bg=el('rect',{class:'rtb',x:cx,y:cy-9,width:10,height:18,rx:9},g);
    const ic=el('g',{class:'resrow resic'},g);el('rect',{class:'rdi',x:-3.6,y:-3.6,width:7.2,height:7.2,rx:1,transform:'rotate(45)'},ic);el('path',{class:'rst',d:'M0 -2.5L.72 -.78L2.5 -.7L1.12 .42L1.55 2.2L0 1.22L-1.55 2.2L-1.12 .42L-2.5 -.7L-.72 -.78Z'},ic);
    const parts=[[ic,'ic']];if(!compact){const t0=el('text',{class:'rtl',x:0,y:cy+3.9},g);t0.textContent=label;parts.push([t0,0])}else g.classList.add('cmp');
    const chip=(n,c)=>{const r=el('rect',{class:c,x:0,y:cy-6.5,width:10,height:13,rx:6.5},g),t=el('text',{class:c+'t',x:0,y:cy+3.6,'text-anchor':'middle'},g);t.textContent=n;parts.push([t,r])};
    if(d)chip(d,'rcd');if(p)chip(p,'rcp');
    let w=6;const ws=parts.map(([t,r])=>{if(r==='ic')return 10;let tw=8;try{tw=t.getComputedTextLength()}catch(e){}return r?Math.max(13,tw+8):tw});w+=ws.reduce((a,b)=>a+b,0)+3*(parts.length-1)+6;
    let x=cx-w/2+6;parts.forEach(([t,r],i)=>{if(r==='ic')t.setAttribute('transform',`translate(${x+5} ${cy})`);else if(r){r.setAttribute('x',x);r.setAttribute('width',ws[i]);t.setAttribute('x',x+ws[i]/2)}else t.setAttribute('x',x);x+=ws[i]+3});
    bg.setAttribute('x',cx-w/2);bg.setAttribute('width',w);
    el('rect',{class:'hit',x:cx-w/2-4,y:cy-15,width:w+8,height:30,fill:'transparent'},g);
    const open=()=>resOpen2(title,people,note);g.addEventListener('click',open);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
    tipHook(g,()=>`<div class="th"><span class="tn" style="background:var(--res)">&nbsp;</span><span>${resEsc(title)}</span></div><div class="tb">${p?`${d} documented, ${p} probable residence`:`${n} early ${n===1?'resident':'residents'}`} through 1810${place?'. '+resEsc(place):''}</div><div class="tm">Click for the list.</div>`);return[w,18]};
  /* the names panel: a header saying what the group is (never a place name standing for a point), then one row per person */
  const card=(cx,cy,people,title,note,head,max,gid)=>{const all=resOrd(people),exp=window.__resOpen.has(gid),lim=exp?all.length:Math.min(max||all.length,all.length),ps=all.slice(0,lim),more=all.length-lim,tog=more>0||(exp&&all.length>1);
    const RH=15,hl=head?head.split(/ (?=\()/):[],HH=hl.length?14+11*(hl.length-1):0,n=ps.length+(tog?1:0),h=HH+n*RH+6;
    const g=el('g',{class:'mk rescard'},lay);const bg=el('rect',{class:'rcb',x:cx,y:cy-h/2,width:10,height:h,rx:7},g);
    const hts=hl.map((t,i)=>{const e=el('text',{class:'rch'+(i?' rch2':''),x:0,y:cy-h/2+12+11*i},g);e.textContent=t;return e});
    const rows=ps.map((q,i)=>{const y=cy-h/2+HH+3+RH*i+RH/2,r=el('g',{class:'resrow'+(q.cls==='P'?' prob':''),tabindex:0,role:'button','aria-label':`${q.n}, ${resYr(q)}${q.cls==='P'?', probable residence':''}. Open the supporting records.`},g);
      const hg=hgOf('r:'+q.no);if(hg){r.classList.add('hgr-on');el('circle',{class:'rhg',cx:0,cy:y,r:7,style:'--hg:'+hg.v},r)}el('rect',{class:'rdi',x:0,y:y-3.6,width:7.2,height:7.2,rx:1},r);el('path',{class:'rst',d:''},r);
      const t=el('text',{class:'rnm',x:0,y:y+3.6},r);t.textContent=q.n+' ';const ty=el('tspan',{class:'rny'},t);ty.textContent=resYr(q)+(q.cls==='P'?' (probable)':'');
      el('rect',{class:'hit',x:0,y:y-RH/2,width:10,height:RH,fill:'transparent'},r);
      const open=()=>resPersonOpen(q);r.addEventListener('click',e=>{e.stopPropagation();open()});r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
      tipHook(r,()=>`<div class="th"><span class="tn" style="background:var(--res)">&nbsp;</span><span>${resEsc(q.n)}</span></div><div class="tb">${resCls(q)}, ${resEsc(q.pl)}, ${resEsc(resYr(q))}${resHgTxt(q)?'. '+resHgTxt(q):''}</div><div class="tm">Click for the supporting records.</div>`);
      return[r,t,y]});
    let mt=null;if(tog){const y=cy-h/2+HH+3+RH*ps.length+RH/2,r=el('g',{class:'resmore',tabindex:0,role:'button','aria-expanded':exp?'true':'false','aria-label':exp?'Show Less: collapse the list of names':`Show More: ${more} more ${more===1?'name':'names'}`},g);
      mt=el('text',{class:'rmore',x:0,y:y+3.6},r);mt.textContent=exp?'▴ Show Less':'▾ Show More';const hr=el('rect',{class:'hit',x:0,y:y-RH/2,width:10,height:RH,fill:'transparent'},r);
      const go=()=>{if(exp)window.__resOpen.delete(gid);else window.__resOpen.add(gid);window.__resKey='';const s2=document.getElementById('map'),vb=s2.viewBox.baseVal;drawRes([vb.x,vb.y,vb.width,vb.height]);
        const nx=[...s2.querySelectorAll('g.resmore')].find(e=>e.dataset.gid===gid);if(nx)try{nx.focus({preventScroll:true})}catch(e){}};
      r.dataset.gid=gid;r.addEventListener('click',e=>{e.stopPropagation();go()});r.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});rows.push([r,mt,y,1])}
    let tw=0;hts.forEach(e=>{try{tw=Math.max(tw,e.getComputedTextLength())}catch(x){tw=Math.max(tw,60)}});rows.forEach(([,t])=>{try{tw=Math.max(tw,t.getComputedTextLength()+14)}catch(e){tw=Math.max(tw,120)}});
    const w=tw+14,x0=cx-w/2+7;bg.setAttribute('x',cx-w/2);bg.setAttribute('width',w);hts.forEach(e=>e.setAttribute('x',x0));
    rows.forEach(([r,t,y,isMore])=>{if(isMore){t.setAttribute('x',x0+12);const hr=r.querySelector('rect.hit');hr.setAttribute('x',cx-w/2);hr.setAttribute('width',w);return}const d=r.querySelector('rect.rdi'),ix=x0+3.6;const rg=r.querySelector('circle.rhg');if(rg)rg.setAttribute('cx',ix);d.setAttribute('x',ix-3.6);d.setAttribute('transform',`rotate(45 ${ix} ${y})`);
      const k=2.5;r.querySelector('path.rst').setAttribute('d',`M${ix} ${y-k}L${ix+k*.29} ${y-k*.31}L${ix+k} ${y-k*.28}L${ix+k*.45} ${y+k*.17}L${ix+k*.62} ${y+k*.88}L${ix} ${y+k*.49}L${ix-k*.62} ${y+k*.88}L${ix-k*.45} ${y+k*.17}L${ix-k} ${y-k*.28}L${ix-k*.29} ${y-k*.31}Z`);
      t.setAttribute('x',x0+12);const hr=r.querySelector('rect.hit');hr.setAttribute('x',cx-w/2);hr.setAttribute('width',w)});
    return[w,h]};
  /* placement: each tag or panel tries spots next to its anchor and takes the first that covers no marker, ring, county
     name, property name (names level) or earlier tag; otherwise the spot with the least overlap. Rectangles in map units. */
  const inv=svg.getScreenCTM()&&svg.getScreenCTM().inverse(),pt=svg.createSVGPoint();
  const toMap=r=>{pt.x=r.left;pt.y=r.top;const p1=pt.matrixTransform(inv);pt.x=r.right;pt.y=r.bottom;const p2=pt.matrixTransform(inv);return[p1.x,p1.y,p2.x,p2.y]};
  const obs=[];if(inv)svg.querySelectorAll('g.mk:not(.restag):not(.rescard),g.respt,g.xpl,text.cntylabel'+(names?',text.pinlab':'')).forEach(g=>{if(g.closest('.ovw')||g.closest('.reslay'))return;const r=g.getBoundingClientRect();if(r.width&&r.height&&getComputedStyle(g).visibility!=='hidden'&&getComputedStyle(g).display!=='none')obs.push(toMap(r))});
  /* the map's own controls (zoom buttons, records pointer) sit over the map: keep panels clear of them too */
  if(inv&&svg.parentNode)[...svg.parentNode.children].forEach(e=>{if(e===svg||e.classList.contains('basemap')||e.hidden)return;const cs=getComputedStyle(e);if(cs.position!=='absolute'||cs.display==='none')return;const r=e.getBoundingClientRect();if(r.width&&r.height)obs.push(toMap(r))});
  const clash=q=>obs.some(o=>q[0]<o[2]&&o[0]<q[2]&&q[1]<o[3]&&o[1]<q[3]);
  const lap=q=>obs.reduce((t,o)=>t+Math.max(0,Math.min(q[2],o[2])-Math.max(q[0],o[0]))*Math.max(0,Math.min(q[3],o[3])-Math.max(q[1],o[1])),0);
  /* build(cx,cy) draws at that centre and returns its [width,height] before scaling */
  /* builds: forms to try in order (fuller first); the first form with a clear spot wins, else the last form at the spot
     with the least overlap. build(cx,cy) draws at that centre and returns its [width,height] before scaling */
  const VR=inv?toMap(svg.getBoundingClientRect()):null,inVis=q=>!VR||(q[0]>=VR[0]&&q[1]>=VR[1]&&q[2]<=VR[2]&&q[3]<=VR[3]);
  const put=(anchor,builds)=>{const[x,y,r]=anchor,d=zs*(r+4);
    const forms=builds.map(build=>{const[w,h]=build(0,0);lay.removeChild(lay.lastChild);const hw=zs*(w/2+2),hh=zs*(h/2+2);
      const C=[[0,d+zs*h/2],[d+zs*w/2,0],[-(d+zs*w/2),0],[0,-(d+zs*h/2)],[d+zs*w/2,d+zs*h/2],[-(d+zs*w/2),d+zs*h/2],[d+zs*w/2,-(d+zs*h/2)],[-(d+zs*w/2),-(d+zs*h/2)]];
      return[build,C.concat(C.map(([a,b])=>[a+Math.sign(a)*zs*22,b+Math.sign(b)*zs*22])).map(([a,b])=>{const cx=x+a,cy=y+b;return[cx,cy,[cx-hw,cy-hh,cx+hw,cy+hh]]})]});
    /* a clear spot inside the visible map first, then any clear spot, then the least overlap with the last (smallest) form */
    for(const test of [c=>!clash(c[2])&&inVis(c[2]),c=>!clash(c[2])])for(const[build,cands]of forms){const ok=cands.find(test);if(ok){obs.push(ok[2]);build(ok[0],ok[1]);return}}
    const outA=q=>{if(!VR)return 0;const w=Math.max(0,Math.min(q[2],VR[2])-Math.max(q[0],VR[0])),h=Math.max(0,Math.min(q[3],VR[3])-Math.max(q[1],VR[1]));return(q[2]-q[0])*(q[3]-q[1])-w*h};
    const[build,cands]=forms[forms.length-1],pick=cands.map((c,i)=>[c,lap(c[2])+(builds.exp?3*outA(c[2]):0)+i*1e-6]).sort((p,q)=>p[1]-q[1])[0][0];obs.push(pick[2]);build(pick[0],pick[1])};
  /* names level: as many names as fit clear of other features (all, then 6, 4, 3, 2, 1 with "Show N more"), always a box;
     a group the reader expanded keeps all its names */
  const one=(people,title,note,place,head)=>{const n=people.length,gid=title;if(names&&window.__resOpen.has(gid)){const b=[(cx,cy)=>card(cx,cy,people,title,note,head,0,gid)];b.exp=1;return b}
    const caps=names?[1]:[];/* collapsed = the title and the first resident only (Michelle, 20 Dec 2026) */
    /* 9.69 (Michelle, 18 Dec 2026 23:37 UTC): from the names level every group shows its name box (at least one name and
       "Show N more"), never a count tag; the tags are only for below that level */
    if(names)return caps.map(c=>(cx,cy)=>card(cx,cy,people,title,note,head,c,gid));
    return[(cx,cy)=>tag(cx,cy,people,title,note,place),(cx,cy)=>tag(cx,cy,people,title,note,place,1)]};
  /* people the register ties to lettered places A, B, D and G are listed in their township's panel (Michelle, 18 Dec 2026 19:49 UTC) */
  /* 2 township only: next to the township's circle (or its point when no circle is drawn) */
  const byT={};all.filter(q=>(q.lv==='twp'||q.lv==='mk'||q.lv==='pt')&&q.tk).forEach(q=>{(byT[q.tk]=byT[q.tk]||[]).push(q)});
  Object.keys(byT).forEach(k=>{const circ=svg.querySelector(`g.mk.tm[data-mk="${RES_TW_ANCH[k]||'t:'+k}"] circle.c`);let x,y,r=0;
    if(circ&&circ.getClientRects().length){x=+circ.getAttribute('cx');y=+circ.getAttribute('cy');r=+circ.getAttribute('r')}else{const ll=typeof tfLL==='function'&&tfLL(k);if(!ll)return;[x,y]=P(ll[0],ll[1])}
    const nm=((TF[k]&&TF[k].n)||(typeof HIST_TW!=='undefined'&&HIST_TW[k]&&HIST_TW[k].n)||k).replace(/ \(.*\)$/,'');
    put([x,y,r],one(byT[k],`${nm}: early residents`,'Grouped beside the township circle; that position is not a location. People the register ties to a lettered place in this township are listed here with the others.',nm+', township only',nm.replace(/ Twp\.$/,'')+' Twp. (Exact Location Not Specified)'))});
  /* 3 county only: under the county's name as drawn (its point when the name is not shown) */
  const byC={};all.filter(q=>q.lv==='cty').forEach(q=>{(byC[q.ck]=byC[q.ck]||[]).push(q)});
  Object.keys(byC).forEach(k=>{const cn=(typeof CNTY!=='undefined')&&CNTY.find(c=>c[2]===k);if(!cn)return;let[x,y]=P(cn[0],cn[1]),hh=12;
    const base=k.replace(/ CO\.$/,''),lt=inv&&[...svg.querySelectorAll('text.cntylabel')].find(t=>t.textContent.trim().toUpperCase().indexOf(base)===0&&!t.closest('.ovw')&&getComputedStyle(t).display!=='none'&&t.getBoundingClientRect().width);
    if(lt){const m=toMap(lt.getBoundingClientRect());x=(m[0]+m[2])/2;y=(m[1]+m[3])/2;hh=(m[3]-m[1])/2/zs}
    const nm=base.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())+' Co.';
    put([x,y,hh],one(byC[k],`${nm}: early residents, no township`,'The register names the county or a tract but no township, so they are grouped under the county name; that position is not a location.',nm+', no township',nm+' (Exact Location Not Specified)'))});
  zsSetup();
}
window.oftResView=(v,base)=>{if(!resLyr)return;const z=Math.round(base[2]/v[2]*100);if(Math.abs(z-(window.__resZoom||100))<1&&window.__resV)return;window.__resZoom=z;window.__resV=1;
  clearTimeout(window.__resT);window.__resT=setTimeout(()=>{try{drawRes(v)}catch(e){}if(typeof declutterSoon==='function')declutterSoon()},120)};
/* preview 9.65 (Safari zoom check, 18 Dec 2026): the Early residents layer is drawn inside its own guard, so a problem in it
   can never stop the redraw that a county, township or Location choice makes before it zooms */
{const _dr=draw;draw=function(){_dr();window.__resV=0;window.__resKey=null;const svg=document.getElementById('map');
  try{if(resLyr){const vb=svg.viewBox.baseVal;drawRes([vb.x,vb.y,vb.width,vb.height]);zsSetup();declutter()}else{svg.querySelectorAll('g.reslay').forEach(n=>n.remove());resNote()}}catch(e){}
  /* ring width follows the preview's choice */ svg.style.setProperty('--hgw',hgW().toFixed(2))}}
/* preview 9.71 (Michelle, 19 Dec 2026 02:04 UTC): an early resident placed at a point (lv 'pt', approximate), e.g. James Kent
   (1781) at Ponds: the resident diamond and star (with a haplogroup ring where assigned) and the name, on the detailed map
   while Early residents is on. The person is also listed in the township's box. No record and no site data. */
function drawResPts(){const svg=document.getElementById('map');svg.querySelectorAll('g.respt,text.respt-l').forEach(n=>n.remove());
  if(!resLyr||svg.classList.contains('zov'))return;const{W,H}=VIEWS[view];
  /* 9.72 (Michelle, 19 Dec 2026 02:14 UTC): drawn like the other approximate land markers (burgundy circle, dashed inner
     ring, same size), with the copper haplogroup ring round it where assigned, and a burgundy label like theirs */
  resList2().filter(q=>q.lv==='pt'&&q.lat!=null).forEach(q=>{const[x,y]=P(q.lat,q.lon);if(!(x>0&&x<W&&y>0&&y<H))return;
    const hgc=hgOf('r:'+q.no),hgx=hgc?hgExt():0,R0=10.5,nm=(RESPT_NM[q.no]||q.n)+' ('+(q.lab||resYr(q))+')';
    const g=el('g',{class:'mk pin b-tag respt',tabindex:0,role:'button','aria-label':nm+', early resident'+(q.approx?', approximate location':'')+'. Open the note.'});
    el('circle',{cx:x,cy:y,r:R0,fill:COL.tag,stroke:'var(--paper)','stroke-width':2},g);
    if(q.approx)el('circle',{class:'pring',cx:x,cy:y,r:R0-3.2},g);
    if(hgc)el('circle',{class:'pring hgr',cx:x,cy:y,r:R0+1+HG_GAP+hgW()/2,style:'--hg:'+hgc.v+';stroke-width:'+hgW().toFixed(2)},g);
    el('circle',{class:'hit',cx:x,cy:y,r:Math.max(17,R0+hgx+3)},g);
    tipHook(g,()=>resPtTip(q));/* 9.74 (Michelle, 19 Dec 2026 04:22 UTC): hover box like marker O's */
    const go=()=>resPersonOpen(q);g.addEventListener('click',e=>{e.stopPropagation();go()});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
    if(showLbl){const flip=x>W-190,tl=txt(x+(flip?-14-hgx:14+hgx),y+4,nm,'placelabel pinlab respt-l',flip?'end':'start');lblTwo(tl,nm);tl.dataset.px=x;tl.dataset.py=y;tl.dataset.an0=tl.getAttribute('text-anchor');tl.dataset.x0=tl.getAttribute('x');tl.dataset.y0=tl.getAttribute('y');tl.dataset.xs=x+14+hgx;try{pinSide(tl)}catch(e){}
      tl.addEventListener('click',e=>{e.stopPropagation();go()});tl.style.cursor='pointer'}});
  try{zsSetup()}catch(e){}}
/* preview 9.68 (Michelle, 18 Dec 2026 23:16 UTC): extra historical places from the preview file (window.OFT_PLACES), display only,
   no record and no site data. Drawn with the Ramapo Mountains, Valley and River layer, on the detailed map only. Each is an
   approximate point (dashed open ring) with its name; a click opens its note and source. {n,sub,lat,lon,approx,html} */
function drawXPlaces(){const svg=document.getElementById('map');svg.querySelectorAll('g.xpl').forEach(n=>n.remove());
  const L=window.OFT_PLACES||[];if(!L.length||!showRam||svg.classList.contains('zov'))return;const{W,H}=VIEWS[view];
  L.forEach(q=>{const[x,y]=P(q.lat,q.lon);if(!(x>0&&x<W&&y>0&&y<H))return;
    const g=el('g',{class:'xpl',tabindex:0,role:'button','aria-label':q.n+(q.approx?' (approximate location)':'')+'. Open the note.'},svg);
    g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(var(--ok,1))`;
    const sh=resLyr&&resList2().some(r=>r.lv==='pt'&&Math.abs(r.lat-q.lat)<1e-4&&Math.abs(r.lon-q.lon)<1e-4);
    el('circle',{class:'hit',cx:0,cy:0,r:14},g);if(!sh)el('circle',{class:'xr',cx:0,cy:0,r:5.5},g);
    const t=el('text',{class:'xt',x:sh?17:9,y:sh?24:4},g);t.textContent=q.n;/* 9.72: no "(approx.)" in the label (Michelle); the dashed edge, hover text and pop-up say it */
    const ti=el('title',{},g);ti.textContent=q.n+(q.approx?', approximate location':'')+': click for the note and source.';
    const go=()=>{tipHide();popShow(q.n,q.html,popHide,'',[])};
    g.addEventListener('click',e=>{e.stopPropagation();go()});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})})}
{const _dr2=draw;draw=function(){_dr2();try{drawXPlaces()}catch(e){}try{drawResPts()}catch(e){}}}
{let xz=null;const f=window.oftResView;window.oftResView=(v,base)=>{if(f)f(v,base);const zv=document.getElementById('map').classList.contains('zov');if(zv!==xz){xz=zv;try{drawXPlaces()}catch(e){}try{drawResPts()}catch(e){}}}}
window.oftRedraw=()=>draw();

/* Zoom review (preview 9.58, 18 Dec 2026): a pointer to the records list. Choosing a county or township (a click on the map or
   Location) fills the records list below the map, which is out of sight on most screens. The map does not open a window (the
   first click only zooms, as Michelle chose on 18 Dec); this button at the foot of the map names what was chosen and how many
   records it has, and scrolls to them. It shows only while the list is off screen, and goes when the choice is cleared. */
(function(){const b=document.getElementById('zrec'),out=document.getElementById('tfout');if(!b||!out)return;let raf=0,seen='';
  function upd(){raf=0;const h=out.querySelector('h3'),n=[...out.querySelectorAll('p.zhint b')].find(x=>/^\d[\d,]* records?$/.test(x.textContent.trim()));
    if(!tfCur||!h||!n){b.hidden=true;seen='';return}
    const r=out.getBoundingClientRect(),onScreen=r.top<innerHeight-60&&r.bottom>60;
    if(onScreen){seen=tfCur+'|'+n.textContent;b.hidden=true;return}
    /* once the list has been looked at for this choice the pointer stays away */
    if(seen===tfCur+'|'+n.textContent){b.hidden=true;return}
    const t=h.textContent.trim()+': '+n.textContent.trim();b.innerHTML='';const s=document.createElement('span');s.textContent=t+' below';
    const a=document.createElement('span');a.className='ar';a.setAttribute('aria-hidden','true');a.textContent=r.top>0?'↓':'↑';b.append(s,a);
    b.setAttribute('aria-label','Show the list: '+t);b.hidden=false}
  const soon=()=>{if(!raf)raf=requestAnimationFrame(upd)};
  b.addEventListener('click',()=>{const h=out.querySelector('h3');out.scrollIntoView({block:'start'});if(h){if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true})}catch(e){h.focus()}}soon()});
  addEventListener('scroll',soon,{passive:true});addEventListener('resize',soon);
  try{new MutationObserver(soon).observe(out,{childList:true,subtree:false})}catch(e){}
  soon()})();

/* Distance scale (miles), lower-left of the map. Web Mercator: ground metres per map unit at the latitude of the view
   centre; px per unit = on-screen width / viewBox width. Redrawn whenever the viewBox changes (zoom, move, region). */
(function(){const svg=document.getElementById('map'),box=document.getElementById('mscale');if(!svg||!box)return;
  const lab=box.querySelector('.msl'),bar=box.querySelector('.msb'),STEPS=[.1,.2,.5,1,2,5,10,20,50,100,200,500];let raf=0;
  function upd(){raf=0;const vb=svg.viewBox&&svg.viewBox.baseVal,w=svg.clientWidth;if(!vb||!vb.width||!w){box.hidden=true;return}
    const lat=unproj(vb.x+vb.width/2,vb.y+vb.height/2)[0],mPerUnit=111319.49*Math.cos(lat*Math.PI/180)*360/MERC_S,
      miPerPx=mPerUnit*(vb.width/w)/1609.344,maxPx=w<=520?84:120;let best=STEPS[0];
    for(const st of STEPS){if(st/miPerPx<=maxPx)best=st}
    const px=Math.round(best/miPerPx);if(px<12){box.hidden=true;return}
    box.hidden=false;bar.style.width=px+'px';lab.textContent=(best<1?best.toFixed(1):best)+(best===1?' mile':' miles');clearTimeout(tm);tm=setTimeout(place,300);setTimeout(place,1100)}
  /* keep clear of labels and markers: try the corner, then higher up the left edge, then further right along the
     bottom; the first position that covers no visible text or marker wins (nothing on the map is moved or hidden) */
  let tm=0;const SPOTS=[[10,10],[10,38],[10,66],[10,94],[96,10],[96,38],[180,10]];
  function place(){if(box.hidden)return;const sr=svg.getBoundingClientRect(),mr=box.offsetParent?box.offsetParent.getBoundingClientRect():sr,
      w=box.offsetWidth,h=box.offsetHeight,small=sr.width<=520,sp=small?[[6,6],[6,32],[6,58],[6,84],[70,6],[70,32]]:SPOTS,
      els=[];svg.querySelectorAll('text,[tabindex],circle,use,.mk,[data-mk]').forEach(e=>{const q=e.getBoundingClientRect();
        if(q.width>0&&q.height>0&&q.right>sr.left&&q.left<sr.left+w+400&&q.bottom>sr.bottom-h-170&&q.top<sr.bottom)els.push([e,q])});
    const vis=e=>{const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05&&!e.closest('.lhide')};
    const isMk=e=>e.tagName!=='text'&&e.closest('g.mk')||e.tagName==='text'&&e.dataset&&e.dataset.mk;
    let pick=sp[0],best=1e9,bestMk=1e9;const all=sp.concat(small?[[6,110],[6,136],[6,162],[6,188],[130,6],[190,6],[250,6]]:[[10,122],[10,150],[10,178],[264,10],[348,10],[432,10]]);
    for(const s of all){const x0=mr.left+s[0],y1=mr.bottom-s[1],y0=y1-h,x1=x0+w;let n=0,m=0;
      for(const[e,q]of els){if(q.left<x1+2&&q.right>x0-2&&q.top<y1+2&&q.bottom>y0-2&&vis(e)){if(isMk(e))m++;else n+=(e.tagName==='text'?3:1)}}
      n+=s[0]*0.002+s[1]*0.002;if(m<bestMk||m===bestMk&&n<best){bestMk=m;best=n;pick=s}if(m===0&&n<0.5)break}
    /* never over a marker or its letter: when every spot has one, the scale goes under the markers (the map base) */
    box.classList.toggle('under',bestMk>0)
    box.style.left=pick[0]+'px';box.style.bottom=pick[1]+'px'}
  const soon=()=>{if(!raf)raf=requestAnimationFrame(upd)};
  try{new MutationObserver(soon).observe(svg,{attributes:true,attributeFilter:['viewBox']})}catch(e){}
  addEventListener('resize',soon);soon();setTimeout(soon,600);window.mscalePlace=place})();
