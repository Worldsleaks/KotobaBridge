import json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
validators={}
for kind in ['source','packet','confirmation']:
 s=json.loads((root/'schemas'/f'passage-{kind}-v1.schema.json').read_text());Draft202012Validator.check_schema(s);validators[kind]=Draft202012Validator(s)
script="""const k=require('./src/bridge.cjs'),turns=[{id:'a',speaker:'a',text:'駅はどこですか。'},{id:'b',speaker:'b',text:'駅はあそこです。'},{id:'c',speaker:'a',text:'𠮷は学生です。🐕'},{id:'d',speaker:'b',text:'本を読んでください。'}];console.log(JSON.stringify([1,2,4,8].map(n=>{const source={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:Array.from({length:n},(_,i)=>({...turns[i%4],id:'l'+i}))},packet=k.buildPassagePacket(source),confirmation={schemaVersion:'1.0.0',packetDigest:packet.packetDigest,selections:[],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0};return {source,packet,confirmation};})));"""
rows=json.loads(subprocess.check_output(['node','-e',script],cwd=root))
for row in rows:
 for kind,v in validators.items():v.validate(row[kind])
r=rows[1];s=r['source'];p=r['packet'];c=r['confirmation']
bad=[('source',{**s,'turns':[]}),('source',{**s,'turns':[s['turns'][0]]*9}),('source',{**s,'turns':[{**s['turns'][0],'speaker':'!'}]}),('source',{**s,'extra':True}),('packet',{**p,'kind':'editorial-candidate-packet'}),('packet',{**p,'review':[{'lineId':'a'}]}),('packet',{**p,'packetDigest':'A'*64}),('confirmation',{**c,'selections':[{'matchIndex':0,'candidateIndex':0}]}),('confirmation',{**c,'selections':[{'lineId':'a','matchIndex':256,'candidateIndex':0}]}),('confirmation',{**c,'createdAt':-1})]
bad.extend([
 ('source',{**s,'turns':[s['turns'][0],s['turns'][0]]}),
 ('packet',{**p,'review':p['review'][:1]}),
 ('packet',{**p,'dialogue':{**p['dialogue'],'turns':p['dialogue']['turns'][:1]}}),
 ('packet',{**p,'pack':{**p['pack'],'stats':{**p['pack']['stats'],'lines':3}}}),
 ('packet',{**p,'pack':{**p['pack'],'stats':{**p['pack']['stats'],'sourceUtf16':1025}}}),
 ('packet',{**p,'pack':{**p['pack'],'stats':{**p['pack']['stats'],'hints':513}}}),
 ('packet',{**p,'review':[p['review'][0],p['review'][0]]})
])
for kind,v in bad:assert not validators[kind].is_valid(v),(kind,v)
print('Passage schemas: four actual source/packet/confirmation triples and 17 malformed payloads')
