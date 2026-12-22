import json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def int_(a,b):return {'type':'integer','minimum':a,'maximum':b}
def rec(p):return {'type':'object','additionalProperties':False,'required':list(p),'properties':p}
def arr(item,n,minimum=0):return {'type':'array','minItems':minimum,'maxItems':n,'items':item}
maps=json.loads(subprocess.check_output(['node','-e',"const k=require('./src/bridge.cjs');console.log(JSON.stringify([k.courseMapping().conceptIds,k.editorialCoverageMapping().conceptIds]))"],cwd=root))
portable=maps[0];late=sorted(set(maps[1])-set(portable))
def ids(enum):return {**arr({'enum':enum},len(enum)),'uniqueItems':True}
word={'type':'string','pattern':'^[a-z][a-z0-9-]{0,63}$(?![\\s\\S])'}
span=rec({k:int_(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']})
sentence=rec({'span':span,'status':{'enum':['quarantined','ambiguous','supported','unrecognized']},'act':{'enum':['unknown','reply-marker','question','request','statement']},'legacyStatus':{'enum':['simple','compound','linked','reply','ambiguous','unrecognized']},'frames':{**arr(word,2),'uniqueItems':True},'lexicalConceptIds':ids(portable),'patternConceptIds':ids(late),'patternRules':{**arr(word,20),'uniqueItems':True},'ambiguousLexicalHints':int_(0,256)})
sentence['allOf']=[{'if':{'properties':{'status':{'const':'quarantined'}}},'then':{'properties':{'act':{'const':'unknown'},'frames':{'maxItems':0},'lexicalConceptIds':{'maxItems':0},'patternConceptIds':{'maxItems':0},'patternRules':{'maxItems':0},'ambiguousLexicalHints':{'const':0}}}},{'if':{'properties':{'status':{'enum':['ambiguous','unrecognized']}}},'then':{'properties':{'act':{'const':'unknown'}}}}]
link=rec({'fromTurn':int_(0,7),'fromSentence':int_(0,63),'toTurn':int_(0,7),'toSentence':int_(0,63),'kind':{'enum':['additive-marker','sequence-marker','contrast-discourse-marker','question-reply-marker','location-topic-reply','adjacent-pattern-repeat']},'sharedConceptIds':ids(late)})
link['allOf']=[{'if':{'properties':{'kind':{'const':'adjacent-pattern-repeat'}}},'then':{'properties':{'sharedConceptIds':{'minItems':1}}},'else':{'properties':{'sharedConceptIds':{'maxItems':0}}}}]
same=['additive-marker','sequence-marker','contrast-discourse-marker']
for t in range(8):
 link['allOf'].append({'if':{'properties':{'kind':{'enum':same},'fromTurn':{'const':t}}},'then':{'properties':{'toTurn':{'const':t}}}})
 if t<7:
  link['allOf'].append({'if':{'properties':{'kind':{'enum':['question-reply-marker','location-topic-reply','adjacent-pattern-repeat']},'fromTurn':{'const':t}}},'then':{'properties':{'toTurn':{'const':t+1},'toSentence':{'const':0}}}})
link['allOf'].append({'if':{'properties':{'kind':{'enum':['question-reply-marker','location-topic-reply','adjacent-pattern-repeat']}}},'then':{'properties':{'fromTurn':{'maximum':6},'toSentence':{'const':0}}}})
link['allOf'].append({'if':{'properties':{'kind':{'enum':same}}},'then':{'properties':{'fromSentence':{'maximum':62},'toSentence':{'minimum':1}}}})
turn=rec({'turnIndex':int_(0,7),'sentences':arr(sentence,64)})
s={'$schema':'https://json-schema.org/draft/2020-12/schema','title':'KotobaBridge editorial context review v1',**rec({'schemaVersion':{'const':'1.0.0'},'kind':{'const':'editorial-context-review'},'turns':{'type':'array','minItems':1,'maxItems':8,'prefixItems':[{'allOf':[turn,{'properties':{'turnIndex':{'const':i}}}]} for i in range(8)],'items':False},'links':{**arr(link,142),'uniqueItems':True},'limitations':arr({'type':'string','maxLength':512},3,3)})}
out=root/'schemas/editorial-context-v1.schema.json';encoded=json.dumps(s,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert out.read_text()==encoded
else:out.write_text(encoded)
print('Editorial context schema generated/verified')
