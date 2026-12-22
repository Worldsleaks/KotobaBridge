import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/semantic-scope-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
raw={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'雨が降らなかったので出かけました。明日は試験だから勉強しなければなりません。未知語。'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-semantics','--stdin'],input=json.dumps(raw).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q);assert not v.is_valid(q)
reject(lambda q:q['turns'][0]['sentences'][0]['predicates'][0].update(cue=None))
reject(lambda q:q['turns'][0]['sentences'][1]['predicates'][1].update(polarity='negative'))
reject(lambda q:q['turns'][0]['sentences'][0]['predicates'][1].update(role='dependent-or-first'))
reject(lambda q:q['turns'][0]['sentences'][2].update(status='matched'))
reject(lambda q:q.update(text='private'))
print('Semantic schema validated; five corruptions rejected')
