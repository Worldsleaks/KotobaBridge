import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**e):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**e)
def i(lo,hi):return {'type':'integer','minimum':lo,'maximum':hi}
def en(*v):return {'enum':list(v)}
def c(v):return {'const':v}
def ar(v,lo,hi):return {'type':'array','items':v,'minItems':lo,'maxItems':hi}
sp=obj({k:i(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']});ref={'$ref':'#/$defs/span'}
relations=en('reason','condition','contrast','simultaneous','before','after','sequence','noun-modification','reported-content','coordination-unspecified')
hyp=obj({'from':c(0),'to':c(1),'relation':relations,'cueTarget':en(0,1,None)})
href={'$ref':'#/$defs/hypothesis'}
def when(spec,then):return {'if':{'properties':spec},'then':{'properties':then}}
sentence=obj({'span':ref,'status':en('single-reviewed','ambiguous','unrecognized','quarantined'),'predicates':ar(ref,0,2),'ambiguity':en('temporal-attachment','subject-attachment','connector-role',None),'cue':{'oneOf':[ref,c(None)]},'hypotheses':{**ar(href,0,2),'uniqueItems':True}},allOf=[
 when({'status':c('ambiguous')},{'predicates':ar(ref,2,2),'ambiguity':en('temporal-attachment','subject-attachment','connector-role'),'cue':ref,'hypotheses':ar(href,2,2)}),
 when({'status':c('single-reviewed')},{'predicates':ar(ref,2,2),'ambiguity':c(None),'hypotheses':ar(href,1,1)}),
 when({'status':en('unrecognized','quarantined')},{'predicates':c([]),'ambiguity':c(None),'cue':c(None),'hypotheses':c([])}),
 when({'ambiguity':en('temporal-attachment','subject-attachment')},{'hypotheses':{'prefixItems':[{'properties':{'relation':c('noun-modification'),'cueTarget':c(x)}} for x in [0,1]]}}),
 when({'ambiguity':c('connector-role')},{'hypotheses':{'items':{'properties':{'cueTarget':c(None)}}}}),
 when({'cue':c(None)},{'hypotheses':{'items':{'properties':{'cueTarget':c(None)}}}})
])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'span':sp,'hypothesis':hyp,'sentence':sentence},**obj({'schemaVersion':c('1.0.0'),'kind':c('editorial-predicate-hypotheses-review'),'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[obj({'turnIndex':c(n),'sentences':ar({'$ref':'#/$defs/sentence'},0,64)}) for n in range(8)],'items':False},'limitations':ar({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/predicate-hypotheses-v1.schema.json';data=json.dumps(schema,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
