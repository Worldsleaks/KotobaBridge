import json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**extra):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**extra)
def integer(lo,hi):return dict(type='integer',minimum=lo,maximum=hi)
def arr(items,lo,hi):return dict(type='array',items=items,minItems=lo,maxItems=hi)
def const(v):return {'const':v}
def enum(v):return {'enum':v}
rows=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/grammar-register.cjs').registerInventory()))"],cwd=root))
span=obj({k:integer(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']})
variants=[]
for r in rows:
 for question in ([True] if r.get('questionOnly') else [False,True]):
  form={k:r[k] for k in ['construction','tense','polarity']};form.update({k:r['form'][k] for k in ['register','variant']});form['questionMarked']=question
  variant={'properties':{'form':const(form),'alternatives':const([] if question else r['alternatives'])}}
  if variant not in variants:variants.append(variant)
sentence=obj({'span':span,'status':enum(['matched','unrecognized','quarantined']),'form':{'type':['object','null']},'alternatives':arr({'type':'object'},0,5)},allOf=[{'if':{'properties':{'status':const('matched')}},'then':{'anyOf':variants},'else':{'properties':{'form':const(None),'alternatives':const([])}}}])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'sentence':sentence},**obj({'schemaVersion':const('1.0.0'),'kind':const('editorial-grammar-register-review'),'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[obj({'turnIndex':const(i),'sentences':arr({'$ref':'#/$defs/sentence'},0,64)}) for i in range(8)],'items':False},'limitations':arr({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/grammar-register-v1.schema.json';data=json.dumps(schema,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
print('Register schema generated/verified')
