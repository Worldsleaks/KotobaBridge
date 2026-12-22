import json
import subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
schema=json.loads((root/'schemas/grammar-analysis-v1.schema.json').read_text())
Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema)
rows=json.loads(subprocess.check_output(['node','-e',"""const k=require('./src/bridge.cjs');console.log(JSON.stringify(['私は学生です。','𠮷。駅はどこですか。','公園に犬がいます。','ありがとう。',''].map(k.analyzeGrammar)))"""],cwd=root))
for r in rows:
 v.validate(r)
 assert not v.is_valid({**r,'history':[]})
 if r['sentences']:
  invalid={**r,'sentences':[{**r['sentences'][0],'status':'matched','frame':None}]}
  assert not v.is_valid(invalid)
print('grammar schema: 5 actual payloads passed')
