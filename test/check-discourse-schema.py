import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/discourse-context-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
raw={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'昨日、田中さんと山田さんに会いました。その人は先生です。何を飲みましたか？'},{'id':'b','speaker':'b','text':'お茶です。'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-discourse','--stdin'],input=json.dumps(raw).encode(),cwd=root));v.validate(r)
assert r['pairs'][0]['status']=='ambiguous' and r['pairs'][-1]['relation']=='answer-fragment'
def reject(fn):q=copy.deepcopy(r);fn(q['pairs']);assert not v.is_valid(q)
reject(lambda q:q[0].update(candidates=[q[0]['candidates'][0]]))
reject(lambda q:q[0].update(cue=None))
reject(lambda q:q[0].update(relation='reason'))
reject(lambda q:q[-1].update(scope='within-turn'))
reject(lambda q:q[1].update(status='reviewed'))
reject(lambda q:q[-1].update(confidence=.8))
print('Discourse schema: six corruptions rejected')
