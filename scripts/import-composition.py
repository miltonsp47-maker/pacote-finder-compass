"""Extract original workbook sections into structured dashboard data; never modify uploads."""
import csv,json,re,glob,warnings
from pathlib import Path
import openpyxl
warnings.filterwarnings('ignore', category=UserWarning)

def text(v):
 return ' '.join(str(v).split()) if v is not None else ''

def cell_data(c):
 v=c.value
 if isinstance(v,(int,float)):
  return {'value':round(v,8),'kind':'money' if 'R$' in c.number_format else 'number'}
 return {'value':text(v),'kind':'text'}

def extract(s):
 sections=[]; current=None; financial=None
 for row in s.iter_rows(min_row=6):
  cells=[c for c in row if c.value is not None]
  if not cells:continue
  if 'SEGMENTO DA CONTA' in text(row[0].value):financial=row[0].row;break
  if len(cells)==1 and cells[0].font.bold:
   current={'title':text(cells[0].value).rstrip(':'),'rows':[],'notes':[]}
   sections.append(current)
  else:
   if current is None:
    current={'title':'Composição do pacote','rows':[],'notes':[]};sections.append(current)
   if len(cells)==1 and isinstance(cells[0].value,str) and (len(text(cells[0].value))>70 or cells[0].column==1):
    current['notes'].append(text(cells[0].value))
   else:
    current['rows'].append({'cells':{str(c.column):cell_data(c) for c in cells},'header':all(c.font.bold for c in cells)})
 account=None;incidents=None
 if financial:
  top=list(s.iter_rows(min_row=financial,max_row=financial))[0]
  account={'title':'Segmento da conta','headers':['Segmento da conta',text(top[1].value) or 'Valor'],'rows':[]}
  right=[c for c in top[4:] if c.value is not None]
  if right:incidents={'title':text(right[0].value),'headers':[],'rows':[]}
  for row in s.iter_rows(min_row=financial+1):
   if row[0].value is not None:
    account['rows'].append({'label':text(row[0].value),'amount':cell_data(row[1]),'emphasis':bool(row[0].font.bold)})
   vals=[cell_data(c) for c in row[4:] if c.value is not None]
   if vals and incidents is not None:
    if not incidents['headers']:
     incidents['headers']=[text(c.value) for c in row[4:] if c.value is not None]
    else: incidents['rows'].append(vals)
 return {'sections':sections,'account':account,'incidents':incidents}

if __name__=='__main__':
 import argparse
 parser=argparse.ArgumentParser();parser.add_argument('--catalog',required=True);parser.add_argument('--uploads',required=True);parser.add_argument('--output',required=True);args=parser.parse_args()
 packages=json.load(open(args.catalog))
 ids={(p['source_file'],p['source_sheet']):p['id'] for p in packages}
 allrows=[]
 for path in glob.glob(str(Path(args.uploads)/'*.xlsx')):
  for s in openpyxl.load_workbook(path,data_only=True):
   key=(Path(path).name,s.title)
   if key not in ids:continue
   comp=extract(s);allrows.append({'id':ids[key],'composition':json.dumps(comp,ensure_ascii=False)})
 with open(args.output,'w') as f:
  w=csv.DictWriter(f,fieldnames=['id','composition']);w.writeheader();w.writerows(allrows)
 print(f'Composição extraída: {len(allrows)} pacotes')
 p=next(r for r in allrows if r['id']==1); print(json.dumps(json.loads(p['composition']),ensure_ascii=False,indent=2))
