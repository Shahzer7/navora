"""Run with the same CSV and PDF as universities.py. Re-read PDF text using page searches."""
import csv, json, sys, fitz
data=json.load(open('universities.json'))
by_id={x['UNITID']:x for x in data}
assert len(by_id)==len(data)==200
with open(sys.argv[1]) as source:
 for record in csv.DictReader(source):
  u=by_id.pop(record['UNITID'],None)
  if u is None:continue
  for key in u.keys() & record.keys():assert u[key]==record[key]
  assert set(u['fields'])=={k[-2:] for k,v in record.items() if k.startswith('PCIP') and v!='NA' and float(v)>0}
assert not by_id
pdf=fitz.open(sys.argv[2])
checked=0
for u in data:
 if 'grid' not in u:continue
 page=pdf[u['page']-1]
 hits=[h for h in page.search_for(u['member']) if h.x0<75]
 for hit in hits:
  y=(hit.y0+hit.y1)/2
  values=['']*11
  for x,t,right,b,s,*_ in page.get_text('words'):
   if abs((t+b)/2-y)>8:continue
   for i,center in enumerate([126,155,184,213,242,271,336,410,650,705,733]):
    if abs((x+right)/2-center)<13:values[i]+=s
  if values==u['grid']:break
 else:
  print('Review',u['INSTNM'],u['member'],u['grid'],values)
  continue
 checked+=1
print(len(data), 'Scorecard records and',checked,'Common App rows matched')
assert checked==sum('grid'in u for u in data)
