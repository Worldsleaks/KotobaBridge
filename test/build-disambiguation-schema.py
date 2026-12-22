import json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**extra):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**extra)
def integer(lo,hi):return dict(type='integer',minimum=lo,maximum=hi)
def arr(items,lo,hi):return dict(type='array',items=items,minItems=lo,maxItems=hi)
def const(v):return {'const':v}
def enum(v):return {'enum':v}
rules=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/context-disambiguation.cjs').reviewedRuleInventory()))"],cwd=root))
span=obj({k:integer(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']})
id_={'type':'string','minLength':1,'maxLength':64}
hint=obj({'span':span,'candidateIds':{**arr(id_,2,64),'uniqueItems':True},'status':enum(['preferred','overlapping','unresolved']),'preferredId':{'type':['string','null'],'maxLength':64},'rule':{'type':['string','null'],'maxLength':64},'construction':enum([None,'object-verb','destination-verb','location-existence','subject-need','subject-adjective'])},
 allOf=[{'if':{'properties':{'status':const('preferred')}},'then':{'oneOf':[{'properties':{k:const(v) for k,v in r.items()}} for r in rules]},'else':{'properties':{k:const(None) for k in ['preferredId','rule','construction']}}}])
sentence=obj({'sentenceIndex':integer(0,63),'span':span,'status':enum(['quarantined','grammar-ambiguous','contextual-preference','unresolved','no-ambiguous-hints']),'reviews':arr(hint,0,256)},allOf=[
 {'if':{'properties':{'status':enum(['quarantined','no-ambiguous-hints'])}},'then':{'properties':{'reviews':{'maxItems':0}}}},
 {'if':{'properties':{'status':const('contextual-preference')}},'then':{'properties':{'reviews':{'contains':{'properties':{'status':const('preferred')}}}}}},
 {'if':{'properties':{'status':enum(['unresolved','grammar-ambiguous'])}},'then':{'properties':{'reviews':{'items':{'properties':{'status':enum(['overlapping','unresolved'])}}}}}}
,{'if':{'properties':{'status':const('unresolved')}},'then':{'properties':{'reviews':{'minItems':1}}}}])
turn=obj({'turnIndex':integer(0,7),'sentences':{'type':'array','minItems':0,'maxItems':64,'prefixItems':[{'allOf':[sentence,{'properties':{'sentenceIndex':const(i)}}]} for i in range(64)],'items':False}})
# Avoid duplicating the sentence definition in each positional schema.
for x in turn['properties']['sentences']['prefixItems']:x['allOf'][0]={'$ref':'#/$defs/sentence'}
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'sentence':sentence,'turn':turn},**obj({'schemaVersion':const('1.0.0'),'kind':const('editorial-context-disambiguation'),'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[{'allOf':[{'$ref':'#/$defs/turn'},{'properties':{'turnIndex':const(i)}}]} for i in range(8)],'items':False},'limitations':arr({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/context-disambiguation-v1.schema.json';data=json.dumps(schema,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
print('Disambiguation schema generated/verified')
