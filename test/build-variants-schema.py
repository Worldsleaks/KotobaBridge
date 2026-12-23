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
f=obj({'kind':en('i-adjective','na-adjective','preference','comparison','discourse-relation'),'topic':{'type':'string','pattern':'^[a-z-]+$','maxLength':48},'feature':{'type':'string','pattern':'^[a-z-]+$','maxLength':48},'polarity':en('affirmative','negative'),'tense':en('past','nonpast'),'direction':en(None,'a','b'),'register':en('plain','polite','mixed'),'construction':en('predicate','explicit-preference','comparison-standard-first','comparison-focus-first','compound','two-sentence')},allOf=[
 when({'kind':c('comparison')},{'direction':en('a','b'),'construction':en('comparison-standard-first','comparison-focus-first')}),
 when({'kind':{'not':c('comparison')}},{'direction':c(None)}),
 when({'kind':en('i-adjective','na-adjective')},{'construction':c('predicate')}),
 when({'kind':c('preference')},{'construction':c('explicit-preference')}),
 when({'kind':c('discourse-relation')},{'construction':en('compound','two-sentence')})
])
unit=obj({'refs':{**ar({'$ref':'#/$defs/location'},1,2),'uniqueItems':True},'status':en('reviewed','unrecognized','quarantined'),'frame':{'oneOf':[{'$ref':'#/$defs/frame'},c(None)]}},allOf=[
 when({'status':c('reviewed')},{'frame':{'$ref':'#/$defs/frame'}}),
 when({'status':en('unrecognized','quarantined')},{'frame':c(None),'refs':ar({'$ref':'#/$defs/location'},1,1)}),
 when({'frame':{'type':'object','properties':{'construction':c('two-sentence')}}},{'refs':ar({'$ref':'#/$defs/location'},2,2)}),
 when({'frame':{'type':'object','properties':{'construction':{'not':c('two-sentence')}}}},{'refs':ar({'$ref':'#/$defs/location'},1,1)})
])
link=obj({'from':i(0,127),'to':i(0,127),'status':en('same-reviewed-content','polarity-change','tense-change','reversed-direction','multiple-differences'),'differences':{**ar(en('polarity','tense','direction'),0,3),'uniqueItems':True},'formChanges':{**ar(en('register','construction'),0,2),'uniqueItems':True}},allOf=[
 when({'status':c('same-reviewed-content')},{'differences':c([])}),when({'status':c('polarity-change')},{'differences':c(['polarity'])}),when({'status':c('tense-change')},{'differences':c(['tense'])}),when({'status':c('reversed-direction')},{'differences':c(['direction'])}),when({'status':c('multiple-differences')},{'differences':ar(en('polarity','tense','direction'),2,3)})
])
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$defs':{'span':sp,'location':loc,'frame':f,'unit':unit,'link':link},**obj({'schemaVersion':c('1.0.0'),'kind':c('editorial-discourse-variants-review'),'units':ar({'$ref':'#/$defs/unit'},0,128),'comparisons':{**ar({'$ref':'#/$defs/link'},0,127),'uniqueItems':True},'limitations':ar({'type':'string','maxLength':512},3,3)})}
p=root/'schemas/discourse-variants-v1.schema.json';data=json.dumps(schema,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert p.read_text()==data
else:p.write_text(data)
