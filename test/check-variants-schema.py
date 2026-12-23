import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/discourse-variants-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
raw={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'この店は高いです。この店は高い。この店は高くない。雨が降っています。だから、家にいます。未知語。'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-variants','--stdin'],input=json.dumps(raw).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q);assert not v.is_valid(q)
reject(lambda q:q['units'][0].update(frame=None))
reject(lambda q:q['units'][0]['frame'].update(direction='a'))
reject(lambda q:q['units'][3].update(refs=q['units'][3]['refs'][:1]))
reject(lambda q:q['units'][4].update(status='reviewed'))
reject(lambda q:q['comparisons'][1].update(differences=[]))
reject(lambda q:q['comparisons'][0].update(probability=.8))
print('Variants schema: six corruptions rejected')
