import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**e):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**e)
def i(lo,hi):return {'type':'integer','minimum':lo,'maximum':hi}
def en(*v):return {'enum':list(v)}
def c(v):return {'const':v}
def ar(v,lo,hi):return {'type':'array','items':v,'minItems':lo,'maxItems':hi}
sp=obj({k:i(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']});ref={'$ref':'#/$defs/span'}
pred=obj({'role':en('dependent-or-first','matrix-or-second'),'region':ref,'predicate':ref,'tense':en('nonpast','past','dependent','conditional'),'polarity':en('affirmative','negative'),'modality':en('unmarked','permission','prohibition','obligation','desire','possibility'),'cue':{'oneOf':[ref,c(None)]}},allOf=[
 {'if':{'properties':{'modality':c('unmarked'),'polarity':c('affirmative')}},'then':{'properties':{'cue':c(None)}},'else':{'properties':{'cue':ref}}},
 {'if':{'properties':{'modality':en('permission','prohibition','obligation','desire','possibility')}},'then':{'properties':{'polarity':c('affirmative')}}}])
relations=en('reason','condition','contrast','simultaneous','before','after','sequence','noun-modification')
sentence=obj({'span':ref,'status':en('matched','unrecognized','quarantined'),'relation':{'oneOf':[relations,c(None)]},'predicates':ar({'$ref':'#/$defs/predicate'},0,2)},allOf=[{'if':{'properties':{'status':c('matched')}},'then':{'properties':{'relation':relations,'predicates':{'minItems':2,'prefixItems':[{'properties':{'role':c(role)}} for role in ['dependent-or-first','matrix-or-second']]}}},'else':{'properties':{'relation':c(None),'predicates':c([])}}}])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'span':sp,'predicate':pred,'sentence':sentence},**obj({'schemaVersion':c('1.0.0'),'kind':c('editorial-semantic-scope-review'),'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[obj({'turnIndex':c(n),'sentences':ar({'$ref':'#/$defs/sentence'},0,64)}) for n in range(8)],'items':False},'limitations':ar({'type':'string','maxLength':512},4,4)})}
p=root/'schemas/semantic-scope-v1.schema.json';data=json.dumps(schema,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
print('Semantic schema generated/verified')
