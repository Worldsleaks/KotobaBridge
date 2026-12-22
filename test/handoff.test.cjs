'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const metadata={requestId:'00000000-0000-4000-8000-000000000001',createdAt:1700000000000,source:'reader'};
test('0.8 handoff uses exact explicit candidate mapping and opaque host request identity',async()=>{
 const text='駅はどこですか。',r=kb.analyzeCourse(text),link=r.links.find(x=>x.conceptIds.includes('g1.l02.location'));
 const selected=[{matchIndex:link.matchIndex,candidateIndex:link.candidateIndex}],e=kb.contextHandoff(text,selected,metadata);
 assert.deepEqual(e,{schemaVersion:'1.0.0',kind:'practice-context',...metadata,curriculum:'kanaforge-genki-aligned-g1',curriculumVersion:'1.0.0',context:kb.contextRequest(text,selected)});
 assert.deepEqual(e.context.conceptIds,['g1.l02.location']);
 assert.ok(!JSON.stringify(e).includes(text));
 assert.deepEqual(kb.contextHandoff('ありがとうございます。',[],metadata).context.conceptIds,[]);
 assert.throws(()=>kb.contextHandoff(text,[...selected,...selected],metadata));
 const esm=await import('../index.js');assert.equal(esm.contextHandoff,kb.contextHandoff);assert.equal(esm.HANDOFF_SCHEMA_VERSION,'1.0.0');
});
test('0.8 handoff rejects invalid metadata and no-link selections; metadata accessors untouched',()=>{
 let touched=0;const bad={...metadata};Object.defineProperty(bad,'createdAt',{enumerable:true,get(){touched++;return 1;}});
 for(const m of [{},bad,{...metadata,source:'game'},{...metadata,requestId:'person@example.com'},{...metadata,requestId:metadata.requestId+'\n'},
  {...metadata,createdAt:-1},{...metadata,createdAt:1.5},{...metadata,createdAt:Number.MAX_SAFE_INTEGER+1},{...metadata,history:[]}]){
  assert.throws(()=>kb.contextHandoff('駅はどこですか。',[],m),TypeError);
 }
 assert.equal(touched,0);assert.throws(()=>kb.contextHandoff('はし', [{matchIndex:0,candidateIndex:0}],metadata));
});
