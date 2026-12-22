import copy,json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
def validator(n):
 s=json.loads((root/'schemas'/n).read_text());Draft202012Validator.check_schema(s);return Draft202012Validator(s)
vs=validator('editorial-coverage-source-v2.schema.json');vr=validator('editorial-coverage-v2.schema.json')
source={'schemaVersion':'2.0.0','corpusId':'test','entries':[{'id':'one','lesson':11,'expectedConceptIds':['g1.l11.desire'],'source':{'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'s','text':'水を飲みたいです。'}]}}]}
vs.validate(source)
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--corpus-coverage-v2','--stdin'],input=json.dumps(source).encode(),cwd=root));vr.validate(r)
assert not validator('corpus-source-v1.schema.json').is_valid(source)
assert not validator('corpus-coverage-v1.schema.json').is_valid(r)
def mutate(f):q=copy.deepcopy(r);f(q);assert not vr.is_valid(q)
mutate(lambda q:q.update(schemaVersion='1.0.0'))
mutate(lambda q:q.update(mappingVersion='1.0.0'))
mutate(lambda q:q['lessons'][10].update(mappingStatus='unmapped'))
mutate(lambda q:q['lessons'][10]['concepts'].pop())
mutate(lambda q:q['lessons'][10]['concepts'][0].update(conceptId='g1.l12.advice'))
mutate(lambda q:q['lessons'][10]['concepts'][0].update(otherLessonCandidateEntries=1))
print('Editorial v2 schemas: actual source/report, v1 isolation and six rejected reports')
