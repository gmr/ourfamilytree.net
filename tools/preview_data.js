/* PREVIEW ONLY (never on the live site). Changes nothing in the database: it edits this page's in-memory copy of
   the data so the new features can be seen before any record is changed.
   1. Two Caldwell deeds: the "image: https://..." link written at the end of the citation is moved into the new
      deed link field (index 5), the way the approved link migration would do it.
   2. Record 80917154: the name wording approved for it (given names "Sarah Payne (late Sarah Kent) & Helmer",
      surname "Kent"), so the Name Index change can be seen. */
(function(){
  function moveLink(id){var i=RID.D.indexOf(id);if(i<0)return;var d=D[i];if(d.length>5)return;
    var m=/^(.*?);\s*image:\s*(https:\/\/\S+)$/.exec(d[2]);if(!m)return;d[2]=m[1];d.push(m[2]);}
  moveLink('scfa677866d3803bc');moveLink('s08619459f81f3cf1');
  var t=RID.T.indexOf('80917154-aa45-4d91-8501-0daa4632756a');
  if(t>=0){TLR[t][7]='Sarah Payne (late Sarah Kent) & Helmer';TLR[t][8]='Kent';}
})();
