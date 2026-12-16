import json,sys
rows=json.load(open('rows-initial.json'))
NEW='Swine Field, Essex County: the place named in NJ Supreme Court No. 29971, Parker v. Simon Kent (1766–1770). The position on the map is approximate.'
log=[]
def find(r,g):return [w for w in rows if w.get('r')==r and w.get('g')==g and 'h' not in w]
# 1 devisees (row 13)
for g in ('Mary','David'):
    ws=find('s3b7be3580b8f2ee6',g);assert len(ws)==1,(g,len(ws))
    ws[0]['p']='devisee';ws[0]['t']='the lot John Freeman devised to Mary Kent & David Kent her husband';log.append(('devisee','s3b7be3580b8f2ee6',g))
# 2 allottee
ws=find('9b3ea5ef-bea6-4fc3-97bb-7f4d4c43e509','Anna');assert len(ws)==1
ws[0]['p']='allottee';ws[0]['t']='Lot No 3 allotted to Anna Kent';log.append(('allottee','9b3ea5ef','Anna'))
# the alias wording on this deed is the compiler's note about the 12 May 1807 deed (O 187), not this deed's own wording
assert ws[0].get('f')=='alias Anna Kent',ws[0]
del ws[0]['f'];ws[0]['o']='alias Anna Kent (the compiler\u2019s note on this deed, citing the 12 May 1807 deed, O 187)';log.append(('other-record-wording','9b3ea5ef','Anna'))
# 3 workbook references
src={'k':"compiler's workbook list",'c':'Morris Co. workbook (Timeline), entries with no book or page','n':'Underlying record not seen.'}
n=0
for w in rows:
    if w.get('r')=='bc7ef8d5-052e-4a8c-ace7-45adb495bf77' and 'h' not in w:
        w['b']='o';w['c']=src;n+=1;log.append(('workbook-reference','bc7ef8d5',w['g']))
assert n==8,n
# 4 Swine Field note tied to the 1766 record
sw=[w for w in rows if w.get('k')=='note'];assert len(sw)==1
w=sw[0];assert w['id']=='swine'
w.clear();w.update({'k':'note','id':'swine','r':'s3583dee9bb96fa7f','g':'Simon','uk':'swine','t':'now or late in the tenure & occupation of Simon Kent',
  'ov':{'k':'Court record (marker note)','dt':'1766–1770','x':NEW,'t':NEW,'pl':'Swine Field','so':'NJ Supreme Court No. 29971'}})
log.append(('swine-note','s3583dee9bb96fa7f','Simon'))
json.dump(rows,open('rows-batch1.json','w'),separators=(',',':'),ensure_ascii=False)
open('rows-batch1.js','w').write('const NAMEROWS='+json.dumps(rows,separators=(',',':'),ensure_ascii=False)+';\n')
json.dump(log,open('batch1-log.json','w'),indent=1)
print(len(rows),len(log))
