import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
v=Draft202012Validator(json.loads((root/'schemas/context-disambiguation-v1.schema.json').read_text()));v.check_schema(v.schema)
source={'schemaVersion':'1.0.0','passageId':'studio.'+'a'*48,'turns':[{'id':'a','speaker':'a','text':'写真をとります。 はしです。 「服をきます。」'}]}
r=json.loads(subprocess.check_output(['node','scripts/editorial.cjs','--passage-disambiguation','--stdin'],input=json.dumps(source).encode(),cwd=root));v.validate(r)
def reject(fn):q=copy.deepcopy(r);fn(q);assert not v.is_valid(q)
reject(lambda q:q['turns'][0]['sentences'][0]['reviews'][0].update(preferredId='kb.lex.toru-take'))
reject(lambda q:q['turns'][0]['sentences'][0]['reviews'][0].update(construction='subject-need'))
reject(lambda q:q['turns'][0]['sentences'][1]['reviews'][0].update(preferredId='kb.lex.hashi-bridge'))
reject(lambda q:q['turns'][0]['sentences'][0].update(sentenceIndex=1))
reject(lambda q:q.update(text='private'))
print('Disambiguation schema validated; five invalid variants rejected')
