/* PREVIEW ONLY (never on the live site, never in data files or the database). Demonstration data and test controls for the
   Early Residents layer and the Known Haplogroups overlay. Every name here is invented. */
(function(){
  var D=function(i,lv,o){o.id='demo'+i;o.n='DEMO resident '+(i<10?'0':'')+i+' (invented; not a real person)';o.lv=lv;o.by=o.by||1750+i*2;o.src='DEMONSTRATION ONLY';return o};
  window.OFT_RES=[
    /* far apart: always single */
    D(1,'place',{lat:40.985,lon:-74.50}),D(2,'place',{lat:40.80,lon:-74.55}),
    /* three at exactly the same place: always one group of 3 */
    D(3,'place',{lat:40.87,lon:-74.45}),D(4,'place',{lat:40.87,lon:-74.45}),D(5,'place',{lat:40.87,lon:-74.45}),
    /* a row of five a little apart: groups at low zoom, separates as you zoom in */
    D(6,'place',{lat:40.89,lon:-74.33}),D(7,'place',{lat:40.896,lon:-74.315}),D(8,'place',{lat:40.903,lon:-74.30}),D(9,'place',{lat:40.909,lon:-74.285}),D(10,'place',{lat:40.916,lon:-74.27}),
    /* two close together */
    D(11,'place',{lat:40.76,lon:-74.20}),D(12,'place',{lat:40.765,lon:-74.19}),
    /* township only (shown as a group beside the township circle) */
    D(13,'twp',{tk:'caldwell'}),D(14,'twp',{tk:'caldwell'}),D(15,'twp',{tk:'caldwell'}),D(16,'twp',{tk:'newark'}),D(17,'twp',{tk:'newark'}),
    /* county only */
    D(18,'cty',{ck:'MORRIS CO.'}),D(19,'cty',{ck:'MORRIS CO.'}),D(20,'cty',{ck:'MORRIS CO.'}),
    /* this one must be ignored: not before 1800 */
    D(21,'place',{lat:40.95,lon:-74.40,by:1802})
  ];
  /* demonstration haplogroup assignments on property markers (letters) and residents; none is a real assignment */
  window.OFT_HG={'m:G':'R','m:D':'R','m:K':'EB'};/* 'm:K':'EB' = DEMONSTRATION ONLY (Michelle, 18 Dec 2026 17:50 UTC): Haplogroup E: Branch B ring on marker K (David Kint 1833); not a confirmed genetic assignment. *//* the only approved assignments (Michelle, 18 Dec 2026 07:01 UTC): marker G and marker D = Haplogroup R. Everything else is unassigned. */
  window.OFT_RINGPX=8;
  var st=document.createElement('style');st.textContent='.prevtools{position:fixed;left:12px;bottom:12px;z-index:9998;max-width:min(380px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#fff;color:#1d1a1f;border:2px solid #7a1f2b;border-radius:10px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px #0004}.prevtools summary{cursor:pointer;padding:10px 14px;font-weight:700;min-height:40px;box-sizing:border-box;color:#7a1f2b}.prevtools .pt{padding:0 14px 12px}.prevtools fieldset{border:1px solid #d8d0d6;border-radius:6px;margin:6px 0;padding:4px 10px}.prevtools legend{font-weight:700;font-size:13px}.prevtools label{display:flex;align-items:center;gap:8px;min-height:40px}.prevtools input{width:20px;height:20px}.prevtools p{margin:6px 0;font-size:13px}';document.head.appendChild(st);
  var d=document.createElement('details');d.className='prevtools';d.innerHTML='<summary>Preview test controls</summary><div class="pt">'+
   '<p><b>Demonstration data only.</b> Names, places and lineages here are invented and exist only in this preview. Tick <i>Early Residents</i> and the Haplogroup boxes under Map Layers.</p>'+
   '<fieldset><legend>Haplogroup ring thickness</legend>'+[6,8,11].map(function(n){return '<label><input type="radio" name="pvring" value="'+n+'"'+(n===8?' checked':'')+'>'+n+' px</label>'}).join('')+'</fieldset>'+
   '<fieldset><legend>Early Residents grouping</legend>'+
   '<label><input type="radio" name="pvgrp" value="A">A: tight (28 px), individuals at any zoom</label>'+
   '<label><input type="radio" name="pvgrp" value="B" checked>B: standard (46 px), individuals from 150%</label>'+
   '<label><input type="radio" name="pvgrp" value="C">C: wide (70 px), individuals from 250%</label></fieldset></div>';
  document.body.appendChild(d);
  d.addEventListener('change',function(e){var t=e.target;if(t.name==='pvring'){window.OFT_RINGPX=+t.value}
    if(t.name==='pvgrp'){window.OFT_RESCFG=({A:{thr:28,from:0},B:{thr:46,from:150},C:{thr:70,from:250}})[t.value]}
    window.__resV=0;if(window.oftRedraw)window.oftRedraw()});
})();
