import json,subprocess
from pathlib import Path
from jsonschema import Draft202012Validator
root=Path(__file__).resolve().parents[1]
v={}
for kind in ['source','audit']:
 s=json.loads((root/'schemas'/f'corpus-{kind}-v1.schema.json').read_text());Draft202012Validator.check_schema(s);v[kind]=Draft202012Validator(s)
script="""const k=require('./src/bridge.cjs'),source={schemaVersion:'1.0.0',corpusId:'example',entries:['駅はどこですか。','駅はここです。','！？','駅はどこですか。'].map((text,i)=>({id:'e'+i,lesson:2,expectedConceptIds:['g1.l02.location'],source:{schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text}]}}))};console.log(JSON.stringify({source,report:k.auditCorpus(source)}));"""
r=json.loads(subprocess.check_output(['node','-e',script],cwd=root));s=r['source'];p=r['report']
v['source'].validate(s);v['audit'].validate(p)
bad=[('source',{**s,'entries':[]}),('source',{**s,'entries':[s['entries'][0]]*17}),('source',{**s,'entries':[{**s['entries'][0],'lesson':13}]}),('source',{**s,'entries':[{**s['entries'][0],'expectedConceptIds':['unknown']}]}),('audit',{**p,'kind':'approved-corpus'}),('audit',{**p,'totals':{**p['totals'],'entries':3}}),('audit',{**p,'entries':[{**p['entries'][0],'flags':['approved']}]}),('audit',{**p,'entries':[{**p['entries'][0],'rawText':'private'}]}),('audit',{**p,'totals':{**p['totals'],'turns':33}})]
for kind,b in bad:assert not v[kind].is_valid(b),(kind,b)
print('Corpus schemas: source/report and nine rejected variants')
