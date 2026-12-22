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
