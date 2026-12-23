import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def obj(p,**e):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**e)
def i(lo,hi):return {'type':'integer','minimum':lo,'maximum':hi}
def en(*v):return {'enum':list(v)}
def c(v):return {'const':v}
def ar(v,lo,hi):return {'type':'array','items':v,'minItems':lo,'maxItems':hi}
def when(spec,then):return {'if':{'properties':spec},'then':{'properties':then}}
sp=obj({k:i(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']});ref={'$ref':'#/$defs/span'}
loc=obj({'turnIndex':i(0,7),'sentenceIndex':i(0,63),'span':ref})
relations=['reason','contrast','sequence','anaphoric-reference','explicit-reference','place-reference','reply-affirmation','reply-denial','answer-fragment','omitted-object']
pair=obj({'from':{'$ref':'#/$defs/location'},'to':{'$ref':'#/$defs/location'},'scope':en('within-turn','between-turns'),'status':en('reviewed','ambiguous','unrecognized','quarantined'),'relation':en(*relations,None),'cue':{'oneOf':[ref,c(None)]},'candidates':{**ar(ref,0,2),'uniqueItems':True}},allOf=[
 when({'status':c('reviewed')},{'relation':en(*relations),'cue':ref,'candidates':ar(ref,1,1)}),
 when({'status':c('ambiguous')},{'relation':c('anaphoric-reference'),'cue':ref,'candidates':ar(ref,2,2)}),
 when({'status':en('unrecognized','quarantined')},{'relation':c(None),'cue':c(None),'candidates':c([])}),
 when({'relation':en('reply-affirmation','reply-denial','answer-fragment','omitted-object')},{'scope':c('between-turns')})
])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'span':sp,'location':loc,'pair':pair},**obj({'schemaVersion':c('1.0.0'),'kind':c('editorial-discourse-context-review'),'pairs':{**ar({'$ref':'#/$defs/pair'},0,127),'uniqueItems':True},'limitations':ar({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/discourse-context-v1.schema.json';data=json.dumps(schema,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
