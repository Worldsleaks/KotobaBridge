'use strict';
const test=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{execFileSync}=require('node:child_process'),path=require('node:path');
test('0.12 consumer manifest matches actual wire contracts, and is detached',async()=>{
 const esm=await import('@worldsleaks/kotobabridge'),m=kb.consumerManifest();
 a.equal(esm.consumerManifest,kb.consumerManifest);a.equal(m.engineVersion,kb.VERSION);a.equal(m.schemaVersion,kb.CONSUMER_MANIFEST_VERSION);
 a.deepEqual(m.mapping,kb.courseMapping());a.equal(m.limits.handoffBytes,kb.HANDOFF_MAX_BYTES);
 const text='駅はどこですか。',metadata={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};
 const source={schemaVersion:'1.0.0',packId:'manifest-proof',lines:[{id:'one',text}]};
 const actual={course:kb.analyzeCourse(text).schemaVersion,contextRequest:kb.contextRequest(text,[]).schemaVersion,practiceHandoff:kb.contextHandoff(text,[],metadata).schemaVersion,reader:kb.analyzeReader(text).schemaVersion,gamePack:kb.buildGamePack(source).schemaVersion,grammarV1:kb.analyzeGrammar(text).schemaVersion,grammarV2:kb.analyzeGrammarV2(text).schemaVersion,dialogue:kb.analyzeDialogue([{speaker:'a',text}]).schemaVersion};
 a.deepEqual(m.contracts,actual);
 a.deepEqual(JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'../cli.cjs'),'--consumer-manifest'],{encoding:'utf8'})),m);
 a.equal(require('@worldsleaks/kotobabridge/consumer-manifest-schema').properties.kind.const,m.kind);
 m.mapping.conceptIds.length=0;m.contracts.reader='0.0.0';m.limits.handoffBytes=0;
 a.deepEqual(kb.consumerManifest().contracts,actual);a.equal(kb.consumerManifest().mapping.conceptIds.length,13);a.equal(kb.consumerManifest().limits.handoffBytes,4096);
});
test('0.12 manifest contains metadata only, cannot grant credit and CLI rejects mixed modes',()=>{
 const m=kb.consumerManifest(),s=JSON.stringify(m);
 for(const field of ['sourceText','answer','history','learnerId','requestId','credit','token','span','credential'])a.ok(!s.includes('"'+field+'"'),field);
 a.deepEqual(Object.keys(m).sort(),['contracts','curriculumVersion','engine','engineVersion','kind','limits','mapping','schemaVersion']);
 a.throws(()=>execFileSync(process.execPath,[path.join(__dirname,'../cli.cjs'),'--consumer-manifest','--text','学生です'],{stdio:'pipe'}));
});
test('0.12.1 consumer manifest strict wire parser preserves unknown valid versions and never aliases',async()=>{
 const esm=await import('@worldsleaks/kotobabridge'),m=kb.consumerManifest(),s=JSON.stringify(m);
 a.equal(esm.parseConsumerManifest,kb.parseConsumerManifest);a.equal(esm.CONSUMER_MANIFEST_MAX_BYTES,8192);
 for(const input of [s,Buffer.from(s),new Uint8Array(Buffer.from('xx'+s+'yy')).subarray(2,2+Buffer.byteLength(s)),s+' '.repeat(8192-s.length)])a.deepEqual(kb.parseConsumerManifest(input),m);
 const future={...m,engineVersion:'999999.999999.999999',curriculumVersion:'2.0.0',mapping:{...m.mapping,mappingVersion:'2.0.0'},contracts:{...m.contracts,reader:'3.0.0'},limits:{handoffBytes:1048576}};
 a.deepEqual(kb.parseConsumerManifest(JSON.stringify(future)),future);
 const detached=kb.parseConsumerManifest(s);detached.mapping.conceptIds.length=0;detached.contracts.reader='0.0.0';a.deepEqual(kb.parseConsumerManifest(s),m);
});
test('0.12.1 rejects ambiguous, oversized or malformed wire representations',()=>{
 const m=kb.consumerManifest(),s=JSON.stringify(m);
 const invalid=[m,null,new DataView(new ArrayBuffer(8)),new Uint16Array(8),Buffer.from([0xc0,0x80]),'\ufeff'+s,s+' garbage',s+' '.repeat(8193-s.length),' '.repeat(8193),s.replace('"engineVersion":','"engineVersion":"0.0.0","engineVersion":'),s.replace('"engine":','"eng\\u0069ne":"kotobabridge","engine":'),s.replace('"reader":','"reader":"9.0.0","reader":'),s.replace('kotobabridge','\ud800')];
 for(const input of invalid)a.throws(()=>kb.parseConsumerManifest(input),undefined,String(input).slice(0,40));
 for(const bad of [{...m,schemaVersion:'2.0.0'},{...m,engineVersion:'1.0.0\n'},{...m,engineVersion:'1234567.0.0'},{...m,history:[]},{...m,mapping:{...m.mapping,conceptIds:[]}},{...m,mapping:{...m.mapping,conceptIds:['x','x']}},{...m,mapping:{...m.mapping,conceptIds:['a\n']}},{...m,contracts:{...m.contracts,reader:undefined}},{...m,limits:{handoffBytes:0}},{...m,limits:{handoffBytes:1.5}},{...m,limits:{handoffBytes:1048577}}])a.throws(()=>kb.parseConsumerManifest(JSON.stringify(bad)));
});
