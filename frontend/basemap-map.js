
/* ---- The base map (approved by Michelle, 1 Dec 2026: one continuous map on a web-map engine, option C) ----
   MapLibre GL JS (frontend/vendor/maplibre-gl.js, served from this site; no account, key or other host) draws the land,
   the water and the present-day county and state lines (BASEG, frontend/basemap.js: U.S. Census Bureau 2020) under the
   whole map, both research regions and the land between them, at every zoom. Everything else (the historical map, its
   markers, the 1830 lines, the layers, the second region's names) is still drawn by the page in the SVG above it, in the
   same Web Mercator projection (proj in app.js), and the base map simply follows the SVG's view. The base map takes no
   clicks or gestures: the map's own zoom and pan controls are unchanged.
   If the engine cannot load, or the browser has no WebGL, nothing changes: the map is drawn as before, without it. */
window.BASEMAP=(function(){
  const svg=document.getElementById('map');if(!svg||typeof BASEG==='undefined')return null;
  const box=svg.parentNode;let map=null,ready=false,lastV=null,ctyAll=false;
  const host=document.createElement('div');host.className='basemap';host.setAttribute('aria-hidden','true');
  box.insertBefore(host,svg);
  /* the base map's box is the SVG's box */
  function place(){host.style.left=svg.offsetLeft+'px';host.style.top=svg.offsetTop+'px';
    host.style.width=svg.clientWidth+'px';host.style.height=svg.clientHeight+'px';if(map)map.resize()}
  const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  /* counties of the collection (the filters) and of the second region are drawn as land; the others a shade darker */
  function oursIds(){const o=new Set();
    try{MUN_ORDER.forEach(c=>{const st=stateOf(c);o.add(st+'|'+c.replace(/ \((NY|PA)\)$/,''))})}catch(e){}
    try{R2G.c.forEach(c=>{if(c.o)o.add(c.s+'|'+c.n)})}catch(e){}return[...o]}
  function geo(){const fs=[];
    BASEG.c.forEach(c=>fs.push({type:'Feature',properties:{id:c.s+'|'+c.n,f:c.f},
      geometry:{type:'MultiPolygon',coordinates:c.r.map(poly=>poly.map(ring=>ring.map(p=>[p[1],p[0]])))}}));
    return{type:'FeatureCollection',features:fs}}
  function lines(){return{type:'FeatureCollection',features:BASEG.sl.map(l=>({type:'Feature',properties:{a:l.a,b:l.b},
    geometry:{type:'LineString',coordinates:l.p.map(p=>[p[1],p[0]])}}))}}
  /* rivers from the USGS National Hydrography Dataset (TERG.rv, frontend/terrain.js), at every zoom and on both sides
     of the historical map's frame */
  function rivers(){return{type:'FeatureCollection',features:(typeof TERG!=='undefined'?TERG.rv:[]).map(r=>({type:'Feature',properties:{n:r.n,w:r.w,r:r.r||0},
    geometry:{type:'LineString',coordinates:r.p.map(p=>[p[1],p[0]])}}))}}
  /* reservoirs built over the old river courses in the 20th century (TERG.res); inside them the river is dashed, because
     the line there is today's water, not the river of 1830 */
  function reservoirs(){return{type:'FeatureCollection',features:(typeof TERG!=='undefined'&&TERG.res?TERG.res:[]).map(r=>({type:'Feature',properties:{n:r.n,y:r.y},
    geometry:{type:'MultiPolygon',coordinates:r.p.map(poly=>poly.map(ring=>ring.map(p=>[p[1],p[0]])))}}))}}
  function colours(){return{river:css('--river')||'#4f7fa3',water:css('--ov-water')||'#c6dbec',land:css('--ov-land')||'#fbf8f2',other:css('--ov-other')||'#ece8df',
    edge:css('--ov-edge')||'#8e8679',ink:css('--ink')||'#0f172a'}}
  function style(){const k=colours(),ours=oursIds();return{version:8,sources:{
      c:{type:'geojson',data:geo(),tolerance:.2},s:{type:'geojson',data:lines(),tolerance:.2},r:{type:'geojson',data:rivers(),tolerance:.2},w:{type:'geojson',data:reservoirs(),tolerance:.2}},
    layers:[{id:'water',type:'background',paint:{'background-color':k.water}},
      {id:'land',type:'fill',source:'c',paint:{'fill-color':['case',['in',['get','id'],['literal',ours]],k.land,k.other],'fill-antialias':false}},
      {id:'cty',type:'line',source:'c',filter:ctyFilter(),paint:{'line-color':k.edge,'line-width':.9}},
      {id:'res',type:'fill',source:'w',paint:{'fill-color':k.water,'fill-outline-color':k.river,'fill-opacity':.9}},
      {id:'riv',type:'line',source:'r',filter:['!=',['get','r'],1],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':k.river,'line-opacity':.8,
        'line-width':['interpolate',['linear'],['zoom'],7,['*',['get','w'],.55],10,['*',['get','w'],.9],13,['*',['get','w'],1.3]]}},
      {id:'rivres',type:'line',source:'r',filter:['==',['get','r'],1],paint:{'line-color':k.river,'line-opacity':.7,'line-dasharray':[2,2],
        'line-width':['interpolate',['linear'],['zoom'],7,['*',['get','w'],.4],10,['*',['get','w'],.6],13,['*',['get','w'],.9]]}},
      {id:'state',type:'line',source:'s',paint:{'line-color':k.ink,'line-opacity':.55,'line-width':1.4,'line-dasharray':[5,2.5]}}]}}
  /* present-day county lines: everywhere in the overview or with the County boundaries layer on; otherwise only outside
     the detailed historical map's frame, so the historical map shows no present-day lines unless asked */
  function ctyFilter(){return ctyAll?['has','id']:['==',['get','f'],0]}
  function setCty(all){if(all===ctyAll)return;ctyAll=all;if(ready)map.setFilter('cty',ctyFilter())}
  function recolour(){if(!ready)return;const k=colours();map.setPaintProperty('water','background-color',k.water);
    map.setPaintProperty('land','fill-color',['case',['in',['get','id'],['literal',oursIds()]],k.land,k.other]);
    map.setPaintProperty('cty','line-color',k.edge);map.setPaintProperty('riv','line-color',k.river);map.setPaintProperty('rivres','line-color',k.river);
    map.setPaintProperty('res','fill-color',k.water);map.setPaintProperty('res','fill-outline-color',k.river);map.setPaintProperty('state','line-color',k.ink)}
  /* follow the SVG's view: its centre and its scale (the SVG keeps its aspect, "meet") */
  function sync(v){lastV=v;const showAll=svg.classList.contains('zov')||(typeof showCty!=='undefined'&&showCty);setCty(showAll);
    if(!ready)return;const cw=svg.clientWidth,ch=svg.clientHeight;if(!cw||!ch)return;
    const ppu=Math.min(cw/v[2],ch/v[3]),[lat,lon]=unproj(v[0]+v[2]/2,v[1]+v[3]/2);
    map.jumpTo({center:[lon,lat],zoom:Math.log2(ppu*MERC_S/512)})}
  function start(){if(map||typeof maplibregl==='undefined')return;
    try{if(maplibregl.supported&&!maplibregl.supported())return}catch(e){}
    place();
    try{map=new maplibregl.Map({container:host,style:style(),interactive:false,attributionControl:false,renderWorldCopies:false,
      fadeDuration:0,preserveDrawingBuffer:true,maxZoom:18,minZoom:0,center:[-74.2,41],zoom:7})}catch(e){map=null;return}
    map.on('load',()=>{ready=true;svg.classList.add('hasbase');box.classList.add('hasbase');try{if(typeof window.draw==='function')window.draw()}catch(e){}sync(lastV||(typeof Z!=='undefined'&&Z.view?Z.view():[0,0,1000,1000]))});
    map.on('error',e=>{console.warn('BASEMAP',e&&e.error&&e.error.message)});
    try{new ResizeObserver(()=>{place();if(lastV)sync(lastV)}).observe(svg)}catch(e){}
    addEventListener('resize',place);
    try{new MutationObserver(recolour).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change',recolour)}catch(e){}}
  if(typeof maplibregl!=='undefined')start();
  else{const s=document.getElementById('mljs');if(s)s.addEventListener('load',start)}
  /* the screenshot: the base map's picture, to go under the SVG's */
  function canvas(){return ready&&map?map.getCanvas():null}
  return{sync,canvas,recolour,ready:()=>ready}
})();
