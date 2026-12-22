import json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
def validator(name):
    schema=json.loads((root/'schemas'/name).read_text());Draft202012Validator.check_schema(schema);return Draft202012Validator(schema)
p=validator('editorial-packet-v1.schema.json');c=validator('editorial-confirmation-v1.schema.json')
script="""const k=require('./src/bridge.cjs');console.log(JSON.stringify(['駅はどこですか。','𠮷は学校に行きました。','x'.repeat(512)].map(text=>{const s={schemaVersion:'1.0.0',packId:'studio.'+'a'.repeat(48),lines:[{id:'line',text}]},p=k.buildEditorialPacket(s);return [p,{schemaVersion:'1.0.0',packetDigest:p.packetDigest,selections:[],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0}]})));"""
rows=json.loads(subprocess.check_output(['node','-e',script],cwd=root))
for packet,confirmation in rows:
    p.validate(packet);c.validate(confirmation)
p0,c0=rows[0]
for bad in [{**p0,'packetDigest':'A'*64},{**p0,'learnerState':{}},{**p0,'pack':{**p0['pack'],'packId':'not-studio'}},{**p0,'pack':{**p0['pack'],'lines':p0['pack']['lines']*2}}]:assert not p.is_valid(bad)
for bad in [{**c0,'packetDigest':'0'*63},{**c0,'selections':[{'matchIndex':256,'candidateIndex':0}]},{**c0,'requestId':'x'},{**c0,'createdAt':-1},{**c0,'source':'game'}]:assert not c.is_valid(bad)
print('Editorial schemas: 3 packet/confirmation pairs, 9 invalid payloads')
