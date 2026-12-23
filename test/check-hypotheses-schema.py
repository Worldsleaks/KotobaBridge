import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1];s=json.loads((root/'schemas/predicate-hypotheses-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s)
raw={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'昨日買った本を読みました。先生が来ると母が言いました。雨が降らなかったので出かけました。未知語。'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-hypotheses','--stdin'],input=json.dumps(raw).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q['turns'][0]['sentences']);assert not v.is_valid(q)
reject(lambda q:q[0]['hypotheses'][1].update(cueTarget=0))
reject(lambda q:q[0].update(cue=None))
reject(lambda q:q[1]['hypotheses'][0].update(cueTarget=1))
reject(lambda q:q[2].update(status='ambiguous'))
reject(lambda q:q[3].update(status='single-reviewed'))
reject(lambda q:q[0]['hypotheses'][0].update(probability=.6))
print('Hypothesis schema: six corruptions rejected')
