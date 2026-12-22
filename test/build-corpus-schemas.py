"""Generate bounded self-contained corpus source/report schemas."""
import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(n):return json.loads((root/'schemas'/n).read_text())
def record(p):return {'type':'object','additionalProperties':False,'required':list(p),'properties':p}
def integer(m,n=0):return {'type':'integer','minimum':n,'maximum':m}
def array(items,m,n=0):return {'type':'array','minItems':n,'maxItems':m,'items':items}
def schema(title,body):return {'$schema':'https://json-schema.org/draft/2020-12/schema','title':title,**body}
source=read('passage-source-v1.schema.json');source.pop('$schema');source.pop('title')
lineid=source['properties']['turns']['items']['properties']['id']
concept=read('editorial-packet-v1.schema.json')['properties']['pack']['properties']['lines']['items']['properties']['hints']['items']['properties']['candidates']['items']['properties']['conceptIds']['items']
concepts={**array(concept,13),'uniqueItems':True}
src=record({'schemaVersion':{'const':'1.0.0'},'corpusId':lineid,'entries':{**array(record({'id':lineid,'lesson':integer(12,1),'expectedConceptIds':concepts,'source':source}),16,1),'uniqueItems':True}})
flags=['no-linked-hints','lexical-ambiguity','overlapping-hints','unmatched-sentences','no-analyzed-sentences','expected-concept-not-candidate','later-lesson-candidate','repeated-passage']
def counts(n,utf16):
 return {'turns':integer(n,1),'sourceUtf16':integer(utf16,1),'hints':integer(256*n),'candidates':integer(512*n),'linkedHints':integer(256*n),'ambiguousHints':integer(256*n),'overlappingHints':integer(256*n),'sentences':integer(utf16),'unmatchedSentences':integer(utf16),'exchanges':integer(n-1)}
entry=record({'entryId':lineid,'lesson':integer(12,1),'counts':record(counts(8,3072)),'expectedConceptIds':concepts,'candidateConceptIds':concepts,'absentExpectedConceptIds':concepts,'laterLessonCandidateIds':concepts,'duplicateOf':{'anyOf':[lineid,{'type':'null'}]},'flags':{**array({'enum':flags},8),'uniqueItems':True}})
report=record({'schemaVersion':{'const':'1.0.0'},'kind':{'const':'editorial-corpus-audit'},'corpusId':lineid,'totals':record({'entries':integer(16,1),'entriesWithReviewFlags':integer(16),**counts(32,8192)}),'candidateConceptIds':concepts,'entries':{**array(entry,16,1),'uniqueItems':True},'limitations':array({'type':'string','maxLength':256},3,3)})
report['allOf']=[{'if':{'properties':{'totals':{'properties':{'entries':{'const':n}}}}},'then':{'properties':{'entries':{'minItems':n,'maxItems':n},'totals':{'properties':{'entriesWithReviewFlags':{'maximum':n}}}}}} for n in range(1,17)]
for kind,obj in [('source',src),('audit',report)]:
 p=root/'schemas'/f'corpus-{kind}-v1.schema.json';encoded=json.dumps(schema('KotobaBridge corpus '+kind+' v1',obj),ensure_ascii=False,indent=2)+'\n'
 if '--check' in sys.argv:assert p.read_text()==encoded,p.name
 else:p.write_text(encoded)
print('Corpus schemas generated/verified')
