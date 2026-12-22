import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/compound-syntax-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
raw={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'雨が降っているから、家にいます。 昨日買った本を読みます。 駅から家まで。 「例。」'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-syntax','--stdin'],input=json.dumps(raw).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q);assert not v.is_valid(q)
reject(lambda q:q['turns'][0]['sentences'][0]['structure'].update(relation='sequence'))
reject(lambda q:q['turns'][0]['sentences'][1]['structure'].update(marker=q['turns'][0]['sentences'][0]['span']))
reject(lambda q:q['turns'][0]['sentences'][2].update(status='matched'))
reject(lambda q:q['turns'][0]['sentences'][0]['span'].update(utf16End=513))
reject(lambda q:q.update(text='private'))
print('Syntax schema validated; five corruptions rejected')
