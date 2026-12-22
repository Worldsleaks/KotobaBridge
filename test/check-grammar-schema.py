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

v2schema=json.loads((root/'schemas/grammar-analysis-v2.schema.json').read_text())
Draft202012Validator.check_schema(v2schema);v2=Draft202012Validator(v2schema)
extended=json.loads(subprocess.check_output(['node','-e',"""const k=require('./src/bridge.cjs');console.log(JSON.stringify(['これは新しいです。','公園は静かです。','本を読んでください。','本を読んでもいいですか。','公園で走ってはいけません。','学校で勉強しています。','駅はどこですか。','はしを食べています。','これはよくなかったです。','私は学校に行っています。','学生はここで食べてはいけません。'].map(k.analyzeGrammarV2)))"""],cwd=root))
for r in extended:
 v2.validate(r)
 assert not v.is_valid(r)
 assert not v2.is_valid({**r,'history':[]})
 if r['sentences'][0]['frame']:
  assert not v2.is_valid({**r,'sentences':[{**r['sentences'][0],'frame':None}]})
print('grammar v2 schema: 11 actual payloads passed; strict v1 stays separate')
