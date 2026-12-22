import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];v=Draft202012Validator(json.loads((root/'schemas/grammar-register-v1.schema.json').read_text()));v.check_schema(v.schema)
source={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'学生じゃないです。 水を飲んだ。 学生ですか。 「学生だ。」'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-register','--stdin'],input=json.dumps(source).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q);assert not v.is_valid(q)
reject(lambda q:q['turns'][0]['sentences'][0]['form'].update(polarity='affirmative'))
reject(lambda q:q['turns'][0]['sentences'][0]['alternatives'][0].update(surface='学生です'))
reject(lambda q:q['turns'][0]['sentences'][2].update(alternatives=q['turns'][0]['sentences'][0]['alternatives']))
reject(lambda q:q['turns'][0]['sentences'][3].update(status='matched'))
reject(lambda q:q.update(text='private'))
print('Register schema validated; five invalid variants rejected')
