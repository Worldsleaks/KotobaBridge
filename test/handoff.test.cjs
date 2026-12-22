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
test('0.8.1 bounded strict wire parsing preserves both sources and canonical order',async()=>{
 const e=kb.contextHandoff('駅はどこですか。',[],metadata);
 for(const source of ['reader','game']){
   const v={...e,source};
   assert.deepEqual(kb.parsePracticeHandoff(JSON.stringify(v)),v);
   assert.deepEqual(kb.parsePracticeHandoff(Buffer.from(JSON.stringify(v))),v);
 }
 const v={...e,context:{...e.context,selectionCount:2,conceptIds:['g1.l02.location','g1.l01.identity']}};
 const canonical=kb.parsePracticeHandoff(JSON.stringify(v));
 assert.deepEqual(canonical.context.conceptIds,['g1.l01.identity','g1.l02.location']);
 assert.equal(kb.HANDOFF_MAX_BYTES,4096);assert.equal((await import('../index.js')).parsePracticeHandoff,kb.parsePracticeHandoff);
});
test('0.8.1 fails closed on malformed wire, aliases, context and privacy; errors exclude content',()=>{
 const e=kb.contextHandoff('駅はどこですか。',[],metadata),s=JSON.stringify(e);
 const bad=[s.replace('"kind":','"kind":"practice-context","kind":'),s.replace('"kind":','"\\u006bind":"practice-context","kind":'),
 s.replace('"selectionCount":0','"selectionCount":0,"selectionCount":0'),
 s.replace('"createdAt":1700000000000','"createdAt":1e999'),s.slice(0,-1)+',}',s+'{}',
 '\ufeff'+s,' '.repeat(4097),Buffer.alloc(4097),Buffer.from([0xc0,0x80]),new Uint16Array(8),e,
 JSON.stringify({...e,history:'private-person'}),JSON.stringify({...e,context:{...e.context,selectionCount:1}}),
 JSON.stringify({...e,context:{...e.context,conceptIds:['g1.l02.location']}}),
 JSON.stringify({...e,context:{...e.context,selectionCount:2,conceptIds:['g1.l02.location','g1.l02.location']}}),
 JSON.stringify({...e,context:{...e.context,selectionCount:1,conceptIds:['g1.l02.location','g1.l01.identity','g1.l03.polite-verbs']}})];
 for(const v of bad)assert.throws(()=>kb.parsePracticeHandoff(v),err=>err instanceof TypeError&&!err.message.includes('private-person'));
 assert.deepEqual(kb.parsePracticeHandoff(s+' '.repeat(4096-Buffer.byteLength(s))),e);
});
