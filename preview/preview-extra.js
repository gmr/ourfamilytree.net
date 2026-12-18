/* PREVIEW ONLY (never on the live site, never in data files or the database). Early residents register data and test controls for the
   Early residents layer and the Known Haplogroups overlay. */
(function(){
  /* Early residents (to 1810): the 48 qualifying entries of the approved register (Michelle, 18 Dec 2026 18:17 UTC),
     https://claude.ai/artifact/KTnbzhaw6xYcCQ78dB1FP5 . cls D = documented residence, P = probable residence.
     Ownership-only (1) and unresolved (22) entries are left out. lv: mk = tied to a lettered marker, twp = township only,
     cty = county only, out = outside the mapped area. P11 (Simon Kint) stays in the Pequannock tag: marker C is his 1831
     deed, not a residence before 1800. Preview file only; not in the database. */
  window.OFT_RES=[
    {"no": "M1", "n": "Thomas Kent", "pl": "Morristown, Morris Co.", "cls": "P", "yr": "1752", "lv": "twp", "tk": "morristown"},
    {"no": "M2", "n": "Jacob Kent", "pl": "Hanover Twp., Morris Co.", "cls": "D", "yr": "1784-1791", "lv": "mk", "mk": "G"},
    {"no": "M3", "n": "Rodolphus Kent", "pl": "Hanover Twp., Morris Co.", "cls": "D", "yr": "1791-1802", "lv": "twp", "tk": "hanover"},
    {"no": "M7", "n": "Simon Kent", "pl": "Rockaway, Hanover Twp., Morris Co.", "cls": "D", "yr": "1744", "lv": "twp", "tk": "hanover"},
    {"no": "M8", "n": "John Kent", "pl": "Morris County (no township given)", "cls": "P", "yr": "1776", "lv": "cty", "ck": "MORRIS CO."},
    {"no": "P1", "n": "Hendrick Kent", "pl": "Burnt Meadow, Newfoundland, Pequannock Twp., Morris Co.", "cls": "D", "yr": "1768-1775", "lv": "mk", "mk": "A"},
    {"no": "P2", "n": "Elias Kent", "pl": "Float Cabin Ridge, Newfoundland, Pequannock Twp., Morris Co.", "cls": "D", "yr": "1771", "lv": "mk", "mk": "B"},
    {"no": "P3", "n": "Helmer Kent", "pl": "Beaver Brook plantation, Pequannock Twp., Morris Co.", "cls": "D", "yr": "1778-1787", "lv": "mk", "mk": "D"},
    {"no": "P4", "n": "Sarah Kent, widow", "pl": "Pequannock Twp., Morris Co.", "cls": "D", "yr": "1788-1800", "lv": "mk", "mk": "D"},
    {"no": "P5", "n": "Jacob Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1781-1794", "lv": "mk", "mk": "D"},
    {"no": "P6", "n": "Mary Kent", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1778-1780", "lv": "twp", "tk": "pequannock"},
    {"no": "P7", "n": "Jonas Kent", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1788", "lv": "twp", "tk": "pequannock"},
    {"no": "P10", "n": "Caleb Kent", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1793-1794", "lv": "twp", "tk": "pequannock"},
    {"no": "P11", "n": "Simon Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1791-1797", "lv": "twp", "tk": "pequannock"},
    {"no": "P12", "n": "Henry Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1794-1797", "lv": "twp", "tk": "pequannock"},
    {"no": "P14", "n": "John Kent", "pl": "Pequannock Twp., Morris Co.", "cls": "D", "yr": "1798", "lv": "mk", "mk": "D"},
    {"no": "N1", "n": "Ely Kent", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1755", "lv": "twp", "tk": "newark"},
    {"no": "N2", "n": "Simon Kent", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1755", "lv": "twp", "tk": "newark"},
    {"no": "N3", "n": "Simon Kent", "pl": "Swine Field, Essex Co.", "cls": "D", "yr": "1766-1767", "lv": "cty", "ck": "ESSEX CO."},
    {"no": "N4", "n": "Mary [Kent]", "pl": "Swine Field, Essex Co.", "cls": "D", "yr": "1767", "lv": "cty", "ck": "ESSEX CO."},
    {"no": "N5", "n": "Hendrick Kent", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1774-1789", "lv": "twp", "tk": "newark"},
    {"no": "N7", "n": "Henry Kent", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1779-1793", "lv": "twp", "tk": "newark"},
    {"no": "N8", "n": "Jacob Kent", "pl": "Newark Twp., Essex Co.", "cls": "D", "yr": "1779-1796", "lv": "twp", "tk": "newark"},
    {"no": "N9", "n": "Simeon Kint", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1779-1783", "lv": "twp", "tk": "newark"},
    {"no": "N10", "n": "John Kent", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1793-1795", "lv": "twp", "tk": "newark"},
    {"no": "A1", "n": "David Kint", "pl": "Acquackanonk Twp., Essex Co.", "cls": "P", "yr": "1780-1796", "lv": "twp", "tk": "acquackanonk"},
    {"no": "A2", "n": "Elias Kent", "pl": "Acquackanonk Twp., Essex Co.", "cls": "P", "yr": "1780", "lv": "twp", "tk": "acquackanonk"},
    {"no": "A3", "n": "Moses Kent", "pl": "Acquackanonk Twp., Essex Co.", "cls": "P", "yr": "1795-1796", "lv": "twp", "tk": "acquackanonk"},
    {"no": "A4", "n": "William Kent", "pl": "Acquackanonk Twp., Essex Co.", "cls": "P", "yr": "1796-1797", "lv": "twp", "tk": "acquackanonk"},
    {"no": "A6", "n": "John Kent", "pl": "Acquackanonk Twp., Essex Co.", "cls": "P", "yr": "1797", "lv": "twp", "tk": "acquackanonk"},
    {"no": "B1", "n": "James Kent", "pl": "Franklin Twp., Bergen Co.", "cls": "P", "yr": "1780-1797", "lv": "twp", "tk": "franklin"},
    {"no": "B2", "n": "Rodolphus Kent", "pl": "Pompton Twp., Bergen Co.", "cls": "P", "yr": "1797", "lv": "twp", "tk": "pompton"},
    {"no": "B3", "n": "Cornelius Kint", "pl": "Saddle River Twp., Bergen Co.", "cls": "P", "yr": "1796-1797", "lv": "twp", "tk": "saddle"},
    {"no": "B4", "n": "Morenes Kint", "pl": "Saddle River Twp., Bergen Co.", "cls": "P", "yr": "1790-1791", "lv": "twp", "tk": "saddle"},
    {"no": "B5", "n": "William Kent", "pl": "Saddle River Twp., Bergen Co.", "cls": "P", "yr": "1786", "lv": "twp", "tk": "saddle"},
    {"no": "O1", "n": "David Kent", "pl": "Woodbridge, Middlesex Co., outside map coverage", "cls": "D", "yr": "1752", "lv": "out"},
    {"no": "M9", "n": "Mary Kent", "pl": "Hanover Twp., Morris Co.", "cls": "D", "yr": "1800", "lv": "twp", "tk": "hanover"},
    {"no": "P15", "n": "Jacob Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "D", "yr": "1805", "lv": "twp", "tk": "pequannock"},
    {"no": "P16", "n": "Keziah Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "D", "yr": "1805", "lv": "twp", "tk": "pequannock"},
    {"no": "P17", "n": "Moses Kint", "pl": "Pequannock Twp., Morris Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "pequannock"},
    {"no": "N13", "n": "Jacob Kint Jun.", "pl": "Newark Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "newark"},
    {"no": "K1", "n": "Jacob Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "D", "yr": "1801", "lv": "twp", "tk": "caldwell"},
    {"no": "K2", "n": "David Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"},
    {"no": "K3", "n": "Daniel Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"},
    {"no": "K4", "n": "Elias D. Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"},
    {"no": "K5", "n": "Elias Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"},
    {"no": "K6", "n": "Jonathan Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"},
    {"no": "K7", "n": "William Kent", "pl": "Caldwell Twp., Essex Co.", "cls": "P", "yr": "1810", "lv": "twp", "tk": "caldwell"}
  ];
  /* demonstration haplogroup assignments on property markers (letters) and residents; none is a real assignment */
  window.OFT_HG={'m:G':'R','m:D':'R','m:K':'EB'};/* 'm:K':'EB' = DEMONSTRATION ONLY (Michelle, 18 Dec 2026 17:50 UTC): Haplogroup E: Branch B ring on marker K (David Kint 1833); not a confirmed genetic assignment. *//* the only approved assignments (Michelle, 18 Dec 2026 07:01 UTC): marker G and marker D = Haplogroup R. Everything else is unassigned. */
  window.OFT_RINGPX=8;
  var st=document.createElement('style');st.textContent='.prevtools{position:fixed;left:12px;bottom:12px;z-index:9998;max-width:min(380px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:#fff;color:#1d1a1f;border:2px solid #7a1f2b;border-radius:10px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px #0004}.prevtools summary{cursor:pointer;padding:10px 14px;font-weight:700;min-height:40px;box-sizing:border-box;color:#7a1f2b}.prevtools .pt{padding:0 14px 12px}.prevtools fieldset{border:1px solid #d8d0d6;border-radius:6px;margin:6px 0;padding:4px 10px}.prevtools legend{font-weight:700;font-size:13px}.prevtools label{display:flex;align-items:center;gap:8px;min-height:40px}.prevtools input{width:20px;height:20px}.prevtools p{margin:6px 0;font-size:13px}';document.head.appendChild(st);
  var d=document.createElement('details');d.className='prevtools';d.innerHTML='<summary>Preview test controls</summary><div class="pt">'+
   '<p><b>Preview only.</b> Early residents come from the approved register (preview file, not the database). Haplogroup rings are preview assignments; K is a demonstration only. Tick <i>Early residents (to 1810)</i> and the Haplogroup boxes under Map Layers.</p>'+
   '<fieldset><legend>Haplogroup ring thickness</legend>'+[6,8,11].map(function(n){return '<label><input type="radio" name="pvring" value="'+n+'"'+(n===8?' checked':'')+'>'+n+' px</label>'}).join('')+'</fieldset></div>';
  document.body.appendChild(d);
  d.addEventListener('change',function(e){var t=e.target;if(t.name==='pvring'){window.OFT_RINGPX=+t.value}
    window.__resV=0;if(window.oftRedraw)window.oftRedraw()});
})();
