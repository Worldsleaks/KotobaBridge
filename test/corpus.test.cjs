'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const entry=(id,text,lesson=2,expected=['g1.l02.location'])=>({id,lesson,expectedConceptIds:expected,source:{schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text}]}});
const corpus=entries=>({schemaVersion:'1.0.0',corpusId:'example',entries});
t('0.16 descriptive corpus flags, scope, absent expected, exact duplicate and aggregate parity',async()=>{
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.auditCorpus,kb.auditCorpus);
 const source=corpus([entry('first','駅はどこですか。',1),entry('second','駅はどこですか。',2),entry('third','！？',2),entry('fourth','新しい本です。',5,['g1.l02.location'])]),r=kb.auditCorpus(source);
 a.deepEqual(r,kb.auditCorpus(JSON.parse(JSON.stringify(source))));a.equal(r.totals.entries,4);a.equal(r.totals.entriesWithReviewFlags,4);
 a.deepEqual(r.entries[0].laterLessonCandidateIds,['g1.l02.location']);a.equal(r.entries[1].duplicateOf,'first');
 a.ok(r.entries[2].flags.includes('no-analyzed-sentences'));a.ok(r.entries[2].flags.includes('no-linked-hints'));
 a.deepEqual(r.entries[3].absentExpectedConceptIds,['g1.l02.location']);
 for(const [i,e] of source.entries.entries()){
  const p=kb.buildPassagePacket(e.source),q=r.entries[i],ids=[...new Set(p.pack.lines.flatMap(l=>l.hints.flatMap(h=>h.candidates.flatMap(c=>c.conceptIds))))].sort();
  a.deepEqual(q.candidateConceptIds,ids);a.equal(q.counts.hints,p.pack.stats.hints);
 }
 for(const field of Object.keys(r.entries[0].counts))a.equal(r.totals[field],r.entries.reduce((n,q)=>n+q.counts[field],0));
 const out=JSON.stringify(r);for(const privateKey of ['駅','新しい','"packetDigest"','"passageId"','"speaker"','"text"','"requestId"']){ if(privateKey==='text')continue;a.ok(!out.includes(privateKey==='requestId'?'"requestId"':privateKey));}
});
t('0.16 no automatic approval, invalid input fails atomically and upfront global budget',()=>{
 const first=entry('a','ここです。'),invalid=[corpus([]),corpus([first,first]),corpus([{...first,lesson:0}]),corpus([{...first,expectedConceptIds:['g1.fake']}]),corpus([{...first,expectedConceptIds:['g1.l02.location','g1.l02.location']}]),corpus(Array(1)),corpus([{...first,source:{...first.source,turns:[{id:'a',speaker:'a',text:'\ud800'}]}}]),corpus(Array.from({length:17},(_,i)=>entry('e'+i,'ここです。')))];
 for(const s of invalid)a.throws(()=>kb.auditCorpus(s));
 let calls=0;const api=require('../src/corpus.cjs').createCorpusAPI(s=>{calls++;return kb.buildPassagePacket(s);},kb.courseMapping);
 const big=corpus(Array.from({length:6},(_,i)=>({...entry('e'+i,'x'),source:{...first.source,turns:Array.from({length:3},(_,j)=>({id:'l'+j,speaker:'a',text:'𠮷'.repeat(256)}))}})));
 a.throws(()=>api.auditCorpus(big),/budget/);a.equal(calls,0);
 const max=corpus(Array.from({length:16},(_,i)=>entry('e'+i,'𠮷'.repeat(256),12,[])));
 a.equal(kb.auditCorpus(max).totals.sourceUtf16,8192);
});
t('0.16 corpus audit wire rejects duplicate keys, rounded lesson, oversized and source echo',()=>{
 const s=corpus([entry('a','ここです。')]),run=input=>spawnSync(process.execPath,['scripts/editorial.cjs','--corpus-audit','--stdin'],{input,encoding:'utf8'}),wire=JSON.stringify(s);
 const result=run(wire);a.equal(result.status,0,result.stderr);a.deepEqual(JSON.parse(result.stdout),kb.auditCorpus(s));
 for(const bad of [wire.replace('"lesson":2','"lesson":2e0'),wire.replace('"corpusId":"example"','"corpusId":"example","corpusId":"example"'),Buffer.from([0xc0,0x80]),' '.repeat(131073),JSON.stringify({...s,private:'never echo this'})]){const r=run(bad);a.equal(r.status,2);a.equal(r.stdout,'');a.ok(!r.stderr.includes('never echo this'));}
});
t('0.18.0 late invalid source rejects before the first passage analysis',()=>{
 let calls=0;const api=require('../src/corpus.cjs').createCorpusAPI(s=>{calls++;return kb.buildPassagePacket(s);},kb.courseMapping);
 const first=entry('first','これは本です。'),second=entry('second','ここです。');
 const rows=(...texts)=>texts.map((text,i)=>({id:'t'+i,speaker:'s',text}));
 for(const turns of [rows(' '),rows('\ud800'),rows('\u0000'),rows('\ufeff本'),rows('あ'.repeat(513)),rows(...Array(7).fill('あ'.repeat(512))),[{id:'a',speaker:'s',text:'本'},{id:'a',speaker:'s',text:'駅'}]]){
  a.throws(()=>api.auditCorpus(corpus([first,{...second,source:{...second.source,turns}}])));a.equal(calls,0);
 }
 const good=corpus([first,{...second,source:{...second.source,turns:rows('駅はどこですか。','はい、ここです。','𠮷　カタカナ。')}}]);
 a.deepEqual(api.auditCorpus(good),kb.auditCorpus(good));a.equal(calls,2);
});
t('0.18.0 complex mixed-turn duplicate scope and aggregate invariants',()=>{
 const make=(i,texts,lesson)=>({...entry('e'+i,'x',lesson,[]),source:{schemaVersion:'1.0.0',passageId:'studio.'+String(i).padStart(48,'0'),turns:texts.map((text,j)=>({id:'t'+j,speaker:'s'+(i+j),text}))}});
 const text=['駅はどこですか。','はい、ここです。','𠮷\r\nカタカナ！？'];
 const source=corpus([make(1,text,1),make(2,text,2),make(3,[...text].reverse(),12),make(4,['！？','本です。'],2)]);
 const r=kb.auditCorpus(source);a.deepEqual(r.entries.map(e=>e.duplicateOf),[null,'e1',null,null]);
 a.ok(r.entries[0].laterLessonCandidateIds.includes('g1.l02.location'));a.ok(!r.entries[1].laterLessonCandidateIds.includes('g1.l02.location'));
 for(const e of r.entries){a.ok(e.counts.linkedHints<=e.counts.hints);a.ok(e.counts.unmatchedSentences<=e.counts.sentences);a.ok(e.counts.ambiguousHints<=e.counts.hints);a.ok(e.counts.exchanges<e.counts.turns);}
 a.deepEqual(r.candidateConceptIds,[...new Set(r.entries.flatMap(e=>e.candidateConceptIds))].sort());
 const many=corpus(Array.from({length:16},(_,i)=>make(i,['本','駅'],12)));a.equal(kb.auditCorpus(many).totals.turns,32);
 many.entries[0].source.turns.push({id:'extra',speaker:'s',text:'本'});a.throws(()=>kb.auditCorpus(many),/budget/);
});
