import json,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
m=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./src/bridge.cjs').integratedManifest()))"],cwd=root))
def obj(p,**extra):return dict(type='object',additionalProperties=False,required=list(p),properties=p,**extra)
def c(x):return {'const':x}
def i(lo,hi):return {'type':'integer','minimum':lo,'maximum':hi}
def en(v):return {'enum':v}
def ar(v,lo,hi):return {'type':'array','items':v,'minItems':lo,'maxItems':hi,'uniqueItems':True}
def st(lo,hi):return dict(type='string',minLength=lo,maxLength=hi)
ids=en(m['conceptIds']);version={**st(5,20),'pattern':r'^[0-9]{1,6}\.[0-9]{1,6}\.[0-9]{1,6}$'}
digest={**st(64,64),'pattern':'^[0-9a-f]{64}$'}
uid={**st(36,36),'pattern':'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'}
base='https://worldsleaks.github.io/KotobaBridge/schemas/'
manifest=obj({k:c(v) for k,v in m.items() if k not in ('engineVersion','conceptIds','limits')})
manifest['properties'].update(engineVersion=version,conceptIds=ar(ids,29,29),limits=obj({'selections':c(12),'handoffBytes':c(4096)}));manifest['required']=list(manifest['properties'])
span=obj({k:i(0,512) for k in ['utf16Start','utf16End','codePointStart','codePointEnd']})
candidate=obj({'index':i(0,2047),'turnIndex':i(0,7),'span':span,'source':en(['lexical','reviewed-clause','reviewed-variant']),'conceptId':ids,'rule':st(1,128),'label':st(1,1024)})
packet=obj({'schemaVersion':c('1.0.0'),'kind':c('integrated-learning-packet'),'packetDigest':digest,'passageDigest':digest,'manifest':{'$ref':base+'integrated-learning-manifest-v1.schema.json'},'candidates':ar(candidate,0,2048),'exposedConceptIds':ar(ids,0,29)})
handoff=obj({'schemaVersion':c('1.0.0'),'kind':c('integrated-reading-context'),'engineVersion':version,'curriculum':c(m['curriculum']),'curriculumVersion':c('1.0.0'),'mappingVersion':c('3.0.0'),'requestId':uid,'createdAt':i(0,9007199254740991),'focusConceptIds':ar(ids,1,12),'exposedConceptIds':ar(ids,1,29)})
for name,schema in [('integrated-learning-manifest-v1',manifest),('integrated-learning-packet-v1',packet),('integrated-reading-context-v1',handoff)]:
 name+='.schema.json';p=root/'schemas'/name;out=json.dumps({'$schema':'https://json-schema.org/draft/2020-12/schema','$id':base+name,**schema},separators=(',',':'))+'\n'
 if '--check' in sys.argv:assert p.read_text()==out
 else:p.write_text(out)
