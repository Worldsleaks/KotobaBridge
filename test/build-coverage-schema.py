"""Generate self-contained coverage report contract; relationships also checked at runtime."""
import json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def record(p):return {'type':'object','additionalProperties':False,'required':list(p),'properties':p}
def integer(m,n=0):return {'type':'integer','minimum':n,'maximum':m}
def prop(k,v):return {'properties':{k:v}}
def cond(k,v,then):return {'if':prop(k,{'const':v}),'then':{'properties':then}}
extended='--extended' in sys.argv
method='editorialCoverageMapping' if extended else 'courseMapping'
mapping=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require('./src/bridge.cjs').{method}()))"],cwd=root))
version='2.0.0' if extended else '1.0.0'
keys=['expectedEntries','candidateEntries','distinctCandidatePassages','matchedExpectedEntries','missingExpectedEntries','otherLessonExpectedEntries','otherLessonCandidateEntries']
concept=record({'conceptId':{'enum':mapping['conceptIds']},**{k:integer(16) for k in keys}})
concept['allOf']=[cond('candidateEntries',n,{'distinctCandidatePassages':integer(n,0 if n==0 else 1),'matchedExpectedEntries':integer(n)}) for n in range(17)]
for n in range(17):
 for matched in range(n+1):
  concept['allOf'].append({'if':{'properties':{'expectedEntries':{'const':n},'matchedExpectedEntries':{'const':matched}}},'then':prop('missingExpectedEntries',{'const':n-matched})})
 concept['allOf'].append(cond('expectedEntries',n,{'matchedExpectedEntries':integer(n),'missingExpectedEntries':integer(n)}))
lesson=record({'lesson':integer(12,1),'mappingStatus':{'enum':['mapped','unmapped']},'entries':integer(16),'distinctPassages':integer(16),'entriesWithReviewFlags':integer(16),'unmatchedSentences':integer(8192),'concepts':{'type':'array','maxItems':len(mapping['conceptIds']),'items':{'$ref':'#/$defs/concept'}}})
lesson['allOf']=[cond('entries',n,{'distinctPassages':integer(n,0 if n==0 else 1),'entriesWithReviewFlags':integer(n),'concepts':{'items':{'properties':{k:integer(n) for k in keys[:5]}}},**({'unmatchedSentences':{'const':0}} if not n else {})}) for n in range(17)]
# A concept's distinct passages cannot exceed all distinct passages in its lesson.
lesson['allOf'] += [cond('distinctPassages',n,{'concepts':{'items':prop('distinctCandidatePassages',integer(n))}}) for n in range(17)]
rows=[]
for n in range(1,13):
 ids=[c for c in mapping['conceptIds'] if int(c[4:6])==n]
 rows.append({'allOf':[{'$ref':'#/$defs/lesson'},{'properties':{'lesson':{'const':n},'mappingStatus':{'const':'mapped' if ids else 'unmapped'},'concepts':{'minItems':len(ids),'maxItems':len(ids),**({'prefixItems':[prop('conceptId',{'const':c}) for c in ids]} if ids else {}),'items':False}}}]})
schema={'$schema':'https://json-schema.org/draft/2020-12/schema','title':'KotobaBridge editorial coverage v2' if extended else 'KotobaBridge corpus coverage v1',**record({'schemaVersion':{'const':version},'kind':{'const':'editorial-corpus-coverage-v2' if extended else 'editorial-corpus-coverage'},'corpusId':{'type':'string','pattern':r'^[a-z][a-z0-9._-]{0,63}$(?![\s\S])'},'mappingVersion':{'const':mapping['mappingVersion']},'curriculum':{'const':mapping['curriculum']},'entries':integer(16,1),'distinctPassages':integer(16,1),'lessons':{'type':'array','minItems':12,'maxItems':12,'prefixItems':rows,'items':False},'limitations':{'type':'array','minItems':4,'maxItems':4,'items':{'type':'string','maxLength':256}}}),'$defs':{'concept':concept,'lesson':lesson}}
schema['allOf']=[cond('entries',n,{'distinctPassages':integer(n,1),'lessons':{'items':{'properties':{'entries':integer(n),'concepts':{'items':{'properties':{k:integer(n) for k in keys}}}}}}}) for n in range(1,17)]
# The corpus bound applies to each lesson's local and other-lesson counts.
for n in range(1,17):
 local=[cond('entries',m,{'concepts':{'items':{'properties':{k:integer(n-m) for k in keys[-2:]}}}}) for m in range(n+1)]
 schema['allOf'].append(cond('entries',n,{'lessons':{'items':{'allOf':local}}}))
 schema['allOf'].append(cond('distinctPassages',n,{'lessons':{'items':prop('distinctPassages',integer(n))}}))
out=root/'schemas'/('editorial-coverage-v2.schema.json' if extended else 'corpus-coverage-v1.schema.json');encoded=json.dumps(schema,ensure_ascii=False,separators=(',',':'))+'\n'
if '--check' in sys.argv:assert out.read_text()==encoded
else:out.write_text(encoded)
print('Coverage schema generated/verified')

if extended:
 source=json.loads((root/'schemas/corpus-source-v1.schema.json').read_text())
 source['title']='KotobaBridge editorial coverage source v2'
 source['properties']['schemaVersion']={'const':'2.0.0'}
 expected=source['properties']['entries']['items']['properties']['expectedConceptIds']
 expected['maxItems']=len(mapping['conceptIds']);expected['items']={'enum':mapping['conceptIds']}
 out=root/'schemas/editorial-coverage-source-v2.schema.json'
 encoded=json.dumps(source,ensure_ascii=False,indent=2)+'\n'
 if '--check' in sys.argv:assert out.read_text()==encoded,out.name
 else:out.write_text(encoded)
