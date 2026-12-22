import copy,json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
s=json.loads((root/'schemas/corpus-coverage-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
source={'schemaVersion':'1.0.0','corpusId':'test','entries':[{'id':'one','lesson':2,'expectedConceptIds':['g1.l02.location'],'source':{'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'s','text':'駅はどこですか。'}]}}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--corpus-coverage','--stdin'],input=json.dumps(source).encode(),cwd=root));v.validate(r)
def mutate(f):
 q=copy.deepcopy(r);f(q);assert not v.is_valid(q)
mutate(lambda q:q['lessons'].pop())
mutate(lambda q:q['lessons'][11].update(mappingStatus='mapped'))
mutate(lambda q:q['lessons'][0].update(lesson=2))
mutate(lambda q:q['lessons'][1].update(distinctPassages=2))
mutate(lambda q:q['lessons'][1]['concepts'][1].update(missingExpectedEntries=2))
mutate(lambda q:q['lessons'][1]['concepts'][1].update(conceptId='g1.l01.identity'))
mutate(lambda q:q.update(text='private'))
mutate(lambda q:q['lessons'][1]['concepts'][1].update(otherLessonCandidateEntries=1))
mutate(lambda q:q['lessons'][1]['concepts'][1].update(otherLessonExpectedEntries=1))
src=copy.deepcopy(source);src['entries'].append(copy.deepcopy(src['entries'][0]));src['entries'][1]['id']='two'
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--corpus-coverage','--stdin'],input=json.dumps(src).encode(),cwd=root));v.validate(r)
mutate(lambda q:q['lessons'][1]['concepts'][1].update(distinctCandidatePassages=2))
mutate(lambda q:q['lessons'][1].update(distinctPassages=2))
print('Coverage schema: two real reports and eleven rejected variants')
