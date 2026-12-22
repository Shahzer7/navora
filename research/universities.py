import sys,csv,json,fitz,re,collections
a=[r for r in csv.DictReader(open(sys.argv[1])) if r['CCBASIC'] in ('15','16','17') and r['ADM_RATE']!='NA' and r['C150_4']!='NA' and r['CONTROL']!='3' and r['STABBR'] not in ('PR','GU','VI')]
a.sort(key=lambda r:(-float(r['C150_4']),r['INSTNM']))
a=a[:200]
def norm(n):return re.sub('[^a-z0-9]','',n.lower().replace('&','and').removeprefix('the ').removesuffix('-main campus'))
rows={}
for p in fitz.open(sys.argv[2]):
 w=p.get_text('words')
 for d in p.get_drawings():
  r=d['rect']
  if r.width<750 or r.y0<93 or not 10<r.height<60:continue
  def cell(l,h):return ' '.join(t for x,y,z,b,t,*_ in w if l<=(x+z)/2<h and r.y0<(y+b)/2<r.y1)
  name=cell(16,75)
  if name and cell(75,110) in ('Coed','Women','Men'):
   rows.setdefault(norm(name),[]).append((name,p.number+1,[cell(x-14,x+14) for x in (126,155,184,213,242,271,336,410,650,705,733)]))
alias=dict(zip('Columbia University in|Michigan-Ann|Maryland-College|Tulane|Virginia Polytechnic|Pittsburgh-Pittsburgh|Pennsylvania State|Texas A&M University-College|Rutgers University-New|Miami University-Oxford|Missouri-Columbia|University at Buffalo'.split('|'),'Columbia University|University of Michigan|University of Maryland|Tulane University|Virginia Tech|University of Pittsburgh|Penn State|Texas A&M University|Rutgers University|Miami University (Ohio)|University of Missouri|SUNY University at Buffalo'.split('|')))
campuses=dict(zip('173160 151351 209612 228246 154235 195809 196079 196097 228778 228787 174914 227863'.split(),
 'betheluniversitymn versitybloomingtonflags pacificuniversityoregon outhernmethodistunivers stambroseuniversity stjohnsuniversityny unybinghamtonuniversi unystonybrookuniversi euniversityoftexasataus euniversityoftexasatda niversityofstthomasmn ersityofstthomashou'.split()))
out=[]
for r in a:
 n=r['INSTNM']
 k=norm(next((v for j,v in alias.items() if j in n),n))
 # Reviewed clipped PDF labels. Skip ambiguous campuses.
 labels=[label for label in rows if len(label)>=19 and label in norm(n) and label not in ('ainstituteoftechnology','universityofpennsylvania','universityofmaryland')]
 if k not in rows and len(labels)==1 and 'Marymount' not in n:k=labels[0]
 if n=='Loyola Marymount University':k='oyolamarymountuniversit'
 rec={f:r[f] for f in 'UNITID INSTNM CITY STABBR INSTURL CONTROL C150_4 ADM_RATE UGDS TUITIONFEE_OUT SATVR25 SATVR50 SATVR75 SATMT25 SATMT50 SATMT75'.split()}
 rec['fields']=[i[4:] for i in r if i.startswith('PCIP') and r[i]!='NA' and float(r[i])>0]
 k=campuses.get(r['UNITID'],k)
 if len(rows.get(k,[]))==1:
  name,page,vals=rows[k][0]
  rec.update(member=name,page=page,grid=vals)
 out.append(rec)
matched=[x['member'] for x in out if 'member'in x]
assert len(set(matched))==len(matched)
assert len(set(x['UNITID'] for x in out))==200
json.dump(out,open('universities.json','w'),indent=1)
