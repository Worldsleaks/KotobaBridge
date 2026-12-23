import json,copy,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
from referencing import Registry,Resource
root=Path(__file__).resolve().parents[1]
names=['integrated-learning-manifest-v1','integrated-learning-packet-v1','integrated-reading-context-v1'];ss=[json.loads((root/'schemas'/(n+'.schema.json')).read_text()) for n in names]
for s in ss:Draft202012Validator.check_schema(s)
registry=Registry().with_resources([(s['$id'],Resource.from_contents(s)) for s in ss]);vs=[Draft202012Validator(s,registry=registry) for s in ss]
script="""const k=require('./src/bridge.cjs'),raw={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text:'日本へ行きたいです。これは何ですか？'}]},p=k.buildLearningPacket(raw),h=k.learningHandoff(raw,{schemaVersion:'1.0.0',packetDigest:p.packetDigest,candidateIndices:[p.candidates.find(q=>q.conceptId==='g1.l11.desire').index],requestId:'51000000-0000-4000-8000-000000000001',createdAt:0});console.log(JSON.stringify([k.integratedManifest(),p,h]));"""
data=json.loads(subprocess.check_output(['node','-e',script],cwd=root))
for a,v in zip(data,vs):v.validate(a)
def reject(i,fn):a=copy.deepcopy(data[i]);fn(a);assert not vs[i].is_valid(a)
reject(0,lambda x:x['conceptIds'].pop());reject(0,lambda x:x.update(mappingVersion='1.0.0'))
reject(1,lambda x:x['candidates'][0].update(source='inferred'));reject(1,lambda x:x['candidates'][0].update(index=2048));reject(1,lambda x:x.update(packetDigest='bad'))
reject(2,lambda x:x.update(focusConceptIds=[]));reject(2,lambda x:x.update(sourceText='leak'));reject(2,lambda x:x.update(requestId='bad'))
print('Integrated manifest, packet and private handoff: eight schema corruption controls passed')
