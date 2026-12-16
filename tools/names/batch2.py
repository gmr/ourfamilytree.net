# Proposed additions for Michelle's review (16 Dec 2026): A4, the 46-record review and secondary-source marks.
# usage: python3 batch2.py   (reads rows-batch1.json, writes rows-batch2.json and batch2-changes.json). NOT loaded anywhere.
import json
rows=json.load(open('rows-batch1.json'))
log=[]
def find(r,g):
    ws=[w for w in rows if w.get('r','').startswith(r) and w.get('g')==g and 'h' not in w and not w.get('u')]
    assert len(ws)==1,(r,g,len(ws));return ws[0]
def setp(r,g,p,t,note):
    w=find(r,g);before=dict(w);w['p']=p;w['t']=t;log.append({'kind':'change','record':r,'name':g,'before':before,'after':dict(w),'item':note})
def add(r,w,item,after=None):
    w=dict(w);w['r']=r
    if after:
        i=max(i for i,x in enumerate(rows) if x.get('r','').startswith(after))+1
        rows.insert(i,w)
    else:rows.append(w)
    log.append({'kind':'add','record':r,'after':w,'item':item})
EDEA='edea480a-b75d-48c4-8584-d828103f2a2e'
# --- A4 (edea480a): live today; Michelle decided Agnes = research reference with citations
add(EDEA,{'g':'Helmer','p':'former','t':'Helmer Kent Sr. plantation','uk':'a4-helmer'},'A4: Helmer Kent, former owner (named in the place wording)',after=EDEA)
add(EDEA,{'g':'Agnes','p':'lotholder','b':'o','uk':'a4-agnes-ref','c':{'k':'documented in other records','c':'Morris Deeds O 187 (12 May 1807): Lot 3 bounded SW by Agnes Palmer "alias Agnes Kent"; Morris Deeds F 178 (24 Mar 1802): Lot 5 beside "Agnes Kent\'s lot"; Morris marriage index, Liber B p. 133: Agnes Kent m. Daniel Palmer (record s0c41f80e47135dec; compiler\'s note "Helmer dau")','u':'https://www.familysearch.org/ark:/61903/3:1:3Q9M-CSGD-J8MN?i=103&cat=124224','n':'Not wording from this record. The 1795 division record is the expected source for the Lot 4 allotment; its Lot 4 line is not readable in the copy checked here.'}},'A4: Agnes Kent as research reference (other records)',after=EDEA)
# --- 46-record review: proposed rows
setp('s4376d04eef5ca8aa','David','neighbour','Heirs of David Kent [Kint]','#14 boundary only')
for g in ('George','John','Sarah Ann','William'):
    setp('se0d7594db61812ef',g,'heir','heirs Mary Jane (m. John Vreeland Jr), William, John, Sarah Ann, George Kent','#6 named heirs')
setp('se0d7594db61812ef','Isaac','former','Isaac Kent, late of Caldwell, died seized of four lots','#6 former owner')
setp('sae04503c62d856a4','David Jr.','witness','witness in Vanwinkle v. Cook','#7 witness')
setp('ebf6ab01-b870-44e7','Elisha','named','book debts as follows: John Phillips, Zacharia Baldwin, Caleb Ward, Elisha Kent','#22 named in a list of debts')
for g in ('Edmund','Erasmus'):
    setp('4f5de6c1-7a8d-4255',g,'devisee','divided between Edmund Kent, Erasmus Kent, Richard Vickory','#23 legatee in the will of William Chandler')
setp('849bdd5d-77fb-4caf','David','devisee','my beloved Daughter Mary and David Kint my son in law','#36 devisee')
add('849bdd5d-77fb-4caf-b70b-99d3c062d846',{'g':'David','p':'executor','t':'Executors: Joseph Gould and David Kint','uk':'exec'},'#36 executor of the will of John Freeman',after='849bdd5d-77fb-4caf')
setp('s964aaf51fc3ebc6b','Rynear','former',"Rynear Kent's executors",'#45 former owner (his executors convey)')
BF='bf1ba92d-e616-4cb3-b03e-3e7dedc75db8'
add(BF,{'g':'John','sp':['Kint'],'p':'former','t':'bought of John Kint & Elizabeth his wife by deed of 7 Dec 1798','uk':'bf-john'},'#30 John Kint, former owner of Lot 7 (recited)')
add(BF,{'w':1,'h':'Kent, Elizabeth (____), wife of John Kent','s':'Kent, Elizabeth','g':'Elizabeth','sp':['Kint'],'t':'bought of John Kint & Elizabeth his wife by deed of 7 Dec 1798','uk':'bf-elizabeth'},'#30 Elizabeth, wife (recited)')

# --- Michelle's decisions of 16 Dec 23:34 UTC: more roles (Administrator, Chain bearer, Remainderman, Heir, Executor)
add('s613b803f57a2dd77',{'g':'Peggy','p':'heir','t':'Richard Lewis, Peggy Kent, Betsey Kent, Sarah M. Wheeler and Polly Vancey/Vaney, heirs of Benjamin Lewis','uk':'heir-peggy'},'#1 Peggy Kent, named as an heir in the 1810 patent',after='s613b803f57a2dd77')
add('s613b803f57a2dd77',{'g':'Betsey','p':'heir','t':'Richard Lewis, Peggy Kent, Betsey Kent, Sarah M. Wheeler and Polly Vancey/Vaney, heirs of Benjamin Lewis','uk':'heir-betsey'},'#1 Betsey Kent, named as an heir in the 1810 patent',after='s613b803f57a2dd77')
setp('s87cf993fa23ebc2f','Daniel','administrator','Daniel Kent, administrator of Ferdinand Mulliner deceased','#15 administrator')
setp('sdc9d321675212f80','Isaac','administrator','Isaac Kent co-administrator (with Henry Tindle, Cornelius Day) of John J. Snidle','#17 co-administrator')
setp('53611f31-fe70-49b9','Erasmus','executor','Erasmus Kent, Executor','#24 executor (newspaper notice)')
setp('3b8c925f-702b-481a','John De/D.','executor','John De/D. Kent, executor of John Delant, Esq.','#27 executor')
add('b2a5e6f0-ea5c-47bc-bcd8-0ea24a44b339',{'g':'Jacob','p':'chainbearer','b':'o','uk':'chain','c':{'k':'documented in another record','c':"Euphemia Leonard's 1787 tract, the survey S8-284 (Andrew Bell, Second Mountain), as described in this record's note",'n':"Wording taken from the note about a different survey, not from this mortgage: Jacob Kent was a sworn chain bearer there."}},'#25 chain bearer on another survey (externally sourced)',after='b2a5e6f0-ea5c')
setp('70372a48-bb1b-4244','Abraham','remainderman','remainder to William Price and Abraham Kent','#32 remainderman')
# --- the baptism, marriage and tax-list entries, names as recorded
PL='s72f799711a6b8897'
M='"Helemigh & Sara" Kint marry at Pompton Plains'
B='"Hellemach & Sara Cook" Kent baptize Helmer at Parsippany'
add(PL,{'g':'Helemigh','sp':['Kint'],'t':M,'uk':'pl-1'},'baptism/marriage: Helemigh (Kint), marriage 1781')
add(PL,{'g':'Sara','sp':['Kint'],'t':M,'uk':'pl-2'},'baptism/marriage: Sara (Kint), marriage 1781')
add(PL,{'g':'Maria','sn':{'st':'e','s':'Kint','k':'wording of this record','b':'The record writes only "daughter Maria baptized" after "Helemigh & Sara" Kint; the surname is supplied from the parents as written.'},'t':'daughter Maria baptized 16 Apr 1781','uk':'pl-3'},'baptism: Maria, surname supplied [Kint]')
add(PL,{'g':'Hellemach','sp':['Kent'],'t':B,'uk':'pl-4'},'baptism/marriage: Hellemach (Kent), baptism 1786')
add(PL,{'g':'Sara Cook','sp':['Kent'],'t':B,'uk':'pl-5'},'baptism: "Sara Cook" Kent as written, 1786')
add(PL,{'g':'Helmer','sn':{'st':'e','s':'Kent','k':'wording of this record','b':'The record writes only "baptize Helmer" after "Hellemach & Sara Cook" Kent; the surname is supplied from the parents as written.'},'t':'baptize Helmer at Parsippany','uk':'pl-6'},'baptism: Helmer, surname supplied [Kent]')
add('514540c0-1850-4ee9-b873-daa6be35d28e',{'g':'Jacob Jun.','sp':['Kint'],'t':'Jacob Kint Jun','uk':'tax-jun'},'tax ratable 1810: Jacob Kint Jun as written')
# --- secondary-source marks (the record says it is a secondary source)
SS={'Find a Grave':['s7203451c4aa7debc','s564d44b6c4289b76','s59759797c91cfa13','s5185f0635d83184b','s15af1d3c62e9d27a','sde1b7ceaa81e9a1a','sd7e53186a7cc74b2','s21faaac915fc24ff','s42a2fa9c5c62ed64'],
 'published county or local history':['s278eb1ff61d1b6ad','sf7ee258d37e3db0f','b768558e-54cf-4941','20241e2a-444e-4b00','7067c90a-0e1e-4257','0c85c706-b9e8-4e68'],
 'secondary index (The American Genealogist, Apr 1958); underlying record not seen':['s6267e136a266e4a6'],
 'published transcription of a church register':['b4beef9c-21ed-4bec','2f49e3cd-23e0-4eef'],
 'published index of Morris County marriages':['sf1d28d7f123afa97']}
for kind,ids in SS.items():
    for pre in ids:
        ws=[w for w in rows if w.get('r','').startswith(pre)]
        assert ws,pre
        for w in ws:
            w['ss']={'k':kind};log.append({'kind':'secondary','record':w['r'],'name':w.get('g') or w.get('h'),'ss':kind})
json.dump(rows,open('rows-batch2.json','w'))
json.dump(log,open('batch2-changes.json','w'),indent=1)
print(len(rows),'rows;',len(log),'changes;',sum(1 for l in log if l['kind']=='secondary'),'secondary marks')
