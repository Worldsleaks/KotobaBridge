from pathlib import Path
import json
import subprocess
from jsonschema import Draft202012Validator

ROOT=Path(__file__).resolve().parents[1]
schema=json.loads((ROOT/'schemas/practice-handoff-v1.schema.json').read_text())
Draft202012Validator.check_schema(schema)
v=Draft202012Validator(schema)
script=r"""
const k=require('./src/bridge.cjs'),meta={requestId:'00000000-0000-4000-8000-000000000001',createdAt:1700000000000,source:'reader'};
const text='駅はどこですか。',r=k.analyzeCourse(text),link=r.links.find(x=>x.conceptIds.includes('g1.l02.location'));
console.log(JSON.stringify([k.contextHandoff(text,[],meta),k.contextHandoff(text,[{matchIndex:link.matchIndex,candidateIndex:link.candidateIndex}],meta)]));
"""
rows=json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT))
for r in rows:
    v.validate(r)
    v.validate({**r,"source":"game"})
    assert not v.is_valid({**r,"history":[]})
    assert not v.is_valid({**r,"context":{**r["context"],"conceptIds":["g1.l99.fake"]}})
print("Handoff schema: reader, game, empty and linked requests valid; private and unknown fields rejected")
