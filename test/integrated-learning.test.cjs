'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{clauseInventory}=require('../src/integrated-learning.cjs'),{spawnSync}=require('node:child_process');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'s'+i,speaker:i%2?'b':'a',text}))});
const packet=(...texts)=>kb.buildLearningPacket(source(...texts)),review=p=>p.candidates.filter(c=>c.source!=='lexical');
const confirm=(p,ids)=>({schemaVersion:'1.0.0',packetDigest:p.packetDigest,candidateIndices:ids,requestId:'51000000-0000-4000-8000-000000000001',createdAt:100});
t('0.27 exact authored structural inventory, all original spans, negative boundary mutation matrix',()=>{
 const inv=clauseInventory();a.ok(inv.length>=60);a.equal(kb.integratedManifest().conceptIds.length,29);
 for(const {surface,conceptId,rule} of inv){
  const suffix=surface.endsWith('か')?'？':'。',raw='𠮷。'+surface+suffix,p=packet(raw),c=review(p).find(c=>c.conceptId===conceptId&&c.rule===rule);
  a.ok(c,surface);a.equal(raw.slice(c.span.utf16Start,c.span.utf16End),surface);a.equal(c.span.utf16Start-c.span.codePointStart,1);
  for(const bad of ['？'+surface+'。','「'+surface+'」',surface+'と思います。',surface+'！？','未知'+surface+'。']){
   a.ok(!review(packet(bad)).some(x=>x.rule===rule),bad);
  }
 }
 for(const s of ['私はお茶が好きです。','電車のほうがバスより速いです。'])a.ok(review(packet(s)).some(c=>c.source==='reviewed-variant'),s);
});
t('0.27 complete reading confirmation, ambiguity, focus versus all known exposures, stale and private wire',async()=>{
 const raw=source('この店は高いです。私はお茶が好きです。','明日、本を読むつもりです。日本へ行きたいです。','明日は休みなんです。薬を飲まなくてはいけません。'),p=kb.buildLearningPacket(raw);
 a.deepEqual(p,kb.buildLearningPacket(JSON.parse(JSON.stringify(raw))));a.deepEqual(p.candidates.map(c=>c.index),p.candidates.map((_,i)=>i));
 const focus=['g1.l05.likes','g1.l10.intention','g1.l11.desire'],idx=focus.map(id=>review(p).find(c=>c.conceptId===id).index),c=confirm(p,idx),h=kb.learningHandoff(raw,c);
 a.deepEqual(h.focusConceptIds,focus);a.ok(h.exposedConceptIds.includes('g1.l12.explanation'));a.ok(h.exposedConceptIds.includes('g1.l12.obligation'));a.ok(h.exposedConceptIds.includes('g1.l05.i-adjectives'));
 a.ok(!/日本|packetDigest|candidate|span|label|s0/.test(JSON.stringify(h)));a.deepEqual(h,kb.learningHandoff(raw,{...c,candidateIndices:idx.slice().reverse()}));
 const changed={...raw,turns:raw.turns.map((t,i)=>i===0?{...t,speaker:'c'}:t)};a.throws(()=>kb.learningHandoff(changed,c),/stale/);
 for(const bad of [[],[idx[0],idx[0]],[2047],Array(1),[NaN]])a.throws(()=>kb.learningHandoff(raw,{...c,candidateIndices:bad}));
 for(const bad of [c.packetDigest+'\n','a'.repeat(64)])a.throws(()=>kb.learningHandoff(raw,{...c,packetDigest:bad}));
 const lex=p.candidates.filter(x=>x.rule==='kb.lex.takai-high'||x.rule==='kb.lex.takai-price');a.equal(lex.length,2);a.ok(lex.every(x=>typeof x.label==='string'&&x.label));a.throws(()=>kb.learningHandoff(raw,confirm(p,lex.map(x=>x.index))),/Conflicting/);
 let reads=0;const trap={...c};Object.defineProperty(trap,'candidateIndices',{enumerable:true,get(){reads++;throw Error('do not read')}});a.throws(()=>kb.learningHandoff(raw,trap));a.equal(reads,0);
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.buildLearningPacket,kb.buildLearningPacket);a.equal(esm.learningHandoff,kb.learningHandoff);
 const cli=(mode,input)=>spawnSync(process.execPath,['scripts/editorial.cjs',mode,'--stdin'],{input:JSON.stringify(input),encoding:'utf8'});
 for(const [mode,input,expected] of [['--passage-learning-packet',raw,p],['--passage-learning-handoff',{source:raw,confirmation:c},h]]){const out=cli(mode,input);a.equal(out.status,0,out.stderr);a.deepEqual(JSON.parse(out.stdout),expected);}
 a.equal(cli('--passage-learning-handoff',{source:changed,confirmation:c}).status,2);
});
