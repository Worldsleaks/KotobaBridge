import copy,json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/editorial-context-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
source={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'水を飲みたいですか。'},{'id':'b','speaker':'b','text':'はい。水を飲みたいです。 そして、海に行くつもりです。'},{'id':'c','speaker':'c','text':'海に行くつもりです。'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-context','--stdin'],input=json.dumps(source).encode(),cwd=root));v.validate(r)
def mutate(f):q=copy.deepcopy(r);f(q);assert not v.is_valid(q)
mutate(lambda q:q['turns'][1].update(turnIndex=0))
mutate(lambda q:q['turns'][0]['sentences'][0].update(status='quarantined'))
mutate(lambda q:q['links'][-1].update(sharedConceptIds=[]))
mutate(lambda q:q['links'][0].update(sharedConceptIds=['g1.l10.intention']))
mutate(lambda q:q.update(text='private'))
mutate(lambda q:q['links'][0].update(toTurn=2))
mutate(lambda q:q['links'][1].update(toSentence=1))
print('Context schema: actual report and seven rejected variants')
