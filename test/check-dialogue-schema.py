"""Validate emitted dialogue outputs and reject inconsistent shape/status."""
import json, subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
schema=json.loads((root/'schemas/dialogue-analysis-v1.schema.json').read_text());Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema)
script="""const k=require('./src/bridge.cjs');const phrases=['学生です。','本を読んで、学校に行きます。','本を読みます。そして、学校に行きます。','はい。','いいえ、学生です。','「例。本を読んで、学校に行きます。」','待って、学校に行きます。','学校に行きますから、本を読みます。','私は学生ですが、友達は医者です。'];console.log(JSON.stringify([...phrases.map(text=>k.analyzeDialogue([{speaker:'a',text}])),k.analyzeDialogue([{speaker:'a',text:'駅はどこですか。'},{speaker:'b',text:'駅はあそこです。'}])]))"""
rows=json.loads(subprocess.check_output(['node','-e',script],cwd=root))
for row in rows:
 v.validate(row);assert not v.is_valid({**row,'history':[]})
 turn=row['turns'][0];unit=turn['sentences'][0]
 assert not v.is_valid({**row,'turns':[{**turn,'speaker':'a\n'}]})
 for edit in [{'status':'invented'},{'frame':None},{'status':'compound','clauses':[]},{'status':'simple','connector':{'kind':'te-link','surface':'、','span':unit['span']}}]:
  assert not v.is_valid({**row,'turns':[{**turn,'sentences':[{**unit,**edit}]}]})
print(f'dialogue schema: {len(rows)} actual payloads passed')
