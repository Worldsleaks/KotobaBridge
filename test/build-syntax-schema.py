import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**extra):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**extra)
def integer(lo,hi):return dict(type='integer',minimum=lo,maximum=hi)
def arr(items,lo,hi):return dict(type='array',items=items,minItems=lo,maxItems=hi)
def const(v):return {'const':v}
def enum(v):return {'enum':v}
sp=obj({k:integer(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']})
ref={'$ref':'#/$defs/span'}
nullable={'oneOf':[ref,{'type':'null'}]}
structure=obj({'kind':enum(['subordination','coordination','relative']),'relation':enum(['reason','condition','contrast','simultaneous','before','after','sequence','noun-modification']),'left':ref,'marker':nullable,'separator':nullable,'right':ref},allOf=[
 {'if':{'properties':{'kind':const('relative')}},'then':{'properties':{'relation':const('noun-modification'),'marker':const(None),'separator':const(None)}}},
 {'if':{'properties':{'kind':const('coordination')}},'then':{'properties':{'relation':enum(['contrast','sequence']),'marker':ref}}},
 {'if':{'properties':{'kind':const('subordination')}},'then':{'properties':{'relation':enum(['reason','condition','simultaneous','before','after']),'marker':ref}}}])
sentence=obj({'span':ref,'status':enum(['matched','unrecognized','quarantined']),'structure':{'type':['object','null']}},allOf=[{'if':{'properties':{'status':const('matched')}},'then':{'properties':{'structure':{'$ref':'#/$defs/structure'}}},'else':{'properties':{'structure':const(None)}}}])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'span':sp,'structure':structure,'sentence':sentence},**obj({'schemaVersion':const('1.0.0'),'kind':const('editorial-compound-syntax-review'),'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[obj({'turnIndex':const(i),'sentences':arr({'$ref':'#/$defs/sentence'},0,64)}) for i in range(8)],'items':False},'limitations':arr({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/compound-syntax-v1.schema.json';data=json.dumps(schema,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
print('Syntax schema generated/verified')
