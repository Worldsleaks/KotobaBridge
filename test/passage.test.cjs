'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const source=(turns=[{id:'q',speaker:'a',text:'駅はどこですか。'},{id:'r',speaker:'b',text:'駅はあそこです。'}])=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns});
const confirm=(p,selections=[])=>({schemaVersion:'1.0.0',packetDigest:p.packetDigest,selections,requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
const pick=(p,lineId,surface)=>{const h=p.pack.lines.find(l=>l.id===lineId).hints.find(h=>h.surface===surface);return {lineId,matchIndex:h.index,candidateIndex:h.candidates.findIndex(c=>c.conceptIds.length)};};
t('0.15 passage preserves original turn text, explicit dialogue context and independent local offsets',async()=>{
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.buildPassagePacket,kb.buildPassagePacket);
 const s=source(),p=kb.buildPassagePacket(s);a.deepEqual(p,kb.buildPassagePacket(JSON.parse(JSON.stringify(s))));
 a.deepEqual(p.pack,kb.buildGamePack({schemaVersion:'1.0.0',packId:s.passageId,lines:s.turns.map(({id,text})=>({id,text}))}));
 a.deepEqual(p.dialogue,kb.analyzeDialogue(s.turns.map(({speaker,text})=>({speaker,text}))));
 a.deepEqual(p.dialogue.exchanges,[{questionTurn:0,questionSentence:0,replyTurn:1,replySentence:0,kind:'location-topic-reply'}]);
 for(const [i,l] of p.pack.lines.entries()){
  a.equal(l.text,s.turns[i].text);for(const h of l.hints)a.equal(l.text.slice(h.span.utf16Start,h.span.utf16End),h.surface);
  a.equal(p.review[i].lineId,l.id);a.equal(p.review[i].linkedHints,l.hints.filter(h=>h.candidates.some(c=>c.conceptIds.length)).length);
 }
 const selections=[pick(p,'q','どこ'),pick(p,'r','あそこ')],h=kb.passageHandoff(s,confirm(p,selections));
 a.equal(h.context.selectionCount,2);a.deepEqual(h.context.conceptIds,['g1.l02.location']);a.deepEqual(kb.parsePracticeHandoff(JSON.stringify(h)),h);
 a.ok(!JSON.stringify(h).includes('駅'));a.ok(!JSON.stringify(h).includes('lineId'));a.ok(!JSON.stringify(h).includes('packetDigest'));
 a.deepEqual(kb.passageHandoff(s,confirm(p)).context.conceptIds,[]);
});
t('0.15 repeated text at identical local offsets remains independent; within-line duplicates are refused',()=>{
 const s=source([{id:'a',speaker:'a',text:'ここです。'},{id:'b',speaker:'b',text:'ここです。'}]),p=kb.buildPassagePacket(s);
 const a1=pick(p,'a','ここ'),b1=pick(p,'b','ここ');a.equal(a1.matchIndex,b1.matchIndex);
 a.equal(kb.passageHandoff(s,confirm(p,[a1,b1])).context.selectionCount,2);
 a.throws(()=>kb.passageHandoff(s,confirm(p,[a1,a1])),RangeError);
 for(const bad of [{...a1,lineId:'unknown'},{...a1,candidateIndex:63},{...a1,matchIndex:255}])a.throws(()=>kb.passageHandoff(s,confirm(p,[bad])),RangeError);
 for(const bad of [{...a1,conceptIds:['g1.l02.location']},{...a1,matchIndex:1.5}])a.throws(()=>kb.passageHandoff(s,confirm(p,[bad])),TypeError);
 const single=kb.buildEditorialPacket({schemaVersion:'1.0.0',packId:s.passageId,lines:[{id:'line',text:'ここです。'}]});
 a.throws(()=>kb.passageHandoff(s,{...confirm(p),packetDigest:single.packetDigest}),/stale/);
});
t('0.15 revision, speaker, order, ID, exact text bound to digest; copied packet cannot change handoff',()=>{
 const s=source(),p=kb.buildPassagePacket(s),c=confirm(p,[pick(p,'q','どこ')]);
 for(const changed of [{...s,passageId:'studio.'+'b'.repeat(48)},source([...s.turns].reverse()),source([{...s.turns[0],speaker:'b'},s.turns[1]]),source([{...s.turns[0],id:'q2'},s.turns[1]]),source([{...s.turns[0],text:s.turns[0].text+' '},s.turns[1]])])a.throws(()=>kb.passageHandoff(changed,c),/stale/);
 p.pack.lines[0].hints[c.selections[0].matchIndex].candidates[0].conceptIds=['g1.l01.identity'];p.dialogue.exchanges.length=0;
 a.deepEqual(kb.passageHandoff(s,c).context.conceptIds,['g1.l02.location']);
 let builds=0;const api=require('../src/passage.cjs').createPassageAPI(x=>{builds++;return kb.buildGamePack(x);},kb.analyzeDialogue);
 a.throws(()=>api.passageHandoff(s,{...c,requestId:'bad'}),TypeError);a.equal(builds,0);
 a.deepEqual(api.passageHandoff(s,c),kb.passageHandoff(s,c));a.equal(builds,1);
});
t('0.15 bounded source, Unicode and CLI rejects malformed data without echoing source',()=>{
 const s=source(),p=kb.buildPassagePacket(s),run=(mode,input)=>spawnSync(process.execPath,['scripts/editorial.cjs',mode,'--stdin'],{input,encoding:'utf8'});
 for(const bad of [source([]),source(Array(9).fill(s.turns[0])),source([s.turns[0],s.turns[0]]),source([{...s.turns[0],id:'q\n'}]),source([{...s.turns[0],speaker:'a\n'}]),source([{...s.turns[0],text:'x'.repeat(513)}]),source(Array.from({length:7},(_,i)=>({id:'l'+i,speaker:'a',text:'x'.repeat(512)}))),source([{...s.turns[0],text:'\ud800'}]),source([{...s.turns[0],text:'a\ufeff'}]),source(Array(1)),{...s,extra:true}])a.throws(()=>kb.buildPassagePacket(bad));
 let reads=0;const trap={...s.turns[0]};Object.defineProperty(trap,'text',{enumerable:true,get(){reads++;throw Error('not read');}});a.throws(()=>kb.buildPassagePacket(source([trap])));a.equal(reads,0);
 const max=source(Array.from({length:6},(_,i)=>({id:'l'+i,speaker:'a',text:'𠮷'.repeat(256)})));a.equal(kb.buildPassagePacket(max).pack.stats.sourceUtf16,3072);
 const wire=JSON.stringify(s),resp=run('--passage-packet',wire);a.equal(resp.status,0,resp.stderr);a.deepEqual(JSON.parse(resp.stdout),p);
 const c=confirm(p,[pick(p,'q','どこ')]),good=JSON.stringify({source:s,confirmation:c}),out=run('--passage-handoff',good);a.equal(out.status,0,out.stderr);a.deepEqual(JSON.parse(out.stdout),kb.passageHandoff(s,c));
 for(const bad of [good.replace('"createdAt":0','"createdAt":0e0'),good.replace('"schemaVersion":"1.0.0"','"schemaVersion":"1.0.0","schemaVersion":"1.0.0"'),Buffer.from([0xc0,0x80]),' '.repeat(32769)]){const r=run('--passage-handoff',bad);a.equal(r.status,2);a.equal(r.stdout,'');}
});
t('0.21.1 complex passage cross-turn offsets, punctuation and exact source invariants',()=>{
 const phrases=['ここです。','𠮷は学生です。🐕','  あそこです。\r\n','か\u3099 です。','「ここ」です。','？！？','これは新しい時計です。','駅はどこですか。','はい、学生です。'];
 let packets=0;
 for(const left of phrases)for(const right of phrases){
  const s=source([{id:'first',speaker:'a',text:left},{id:'second',speaker:'b',text:right}]),p=kb.buildPassagePacket(s),sels=[];
  a.equal(p.pack.lines.length,p.dialogue.turns.length);a.equal(p.review.length,p.pack.stats.lines);
  for(const [i,l] of p.pack.lines.entries()){
   a.equal(l.text,s.turns[i].text);a.equal(p.dialogue.turns[i].text,l.text);a.equal(p.review[i].lineId,l.id);
   for(const h of l.hints){a.equal(l.text.slice(h.span.utf16Start,h.span.utf16End),h.surface);a.equal([...l.text.slice(0,h.span.utf16Start)].length,h.span.codePointStart);}
   const h=l.hints.find(h=>h.candidates.some(c=>c.conceptIds.length));if(h)sels.push({lineId:l.id,matchIndex:h.index,candidateIndex:h.candidates.findIndex(c=>c.conceptIds.length)});
  }
  const out=kb.passageHandoff(s,confirm(p,sels));a.equal(out.context.selectionCount,sels.length);a.deepEqual(kb.parsePracticeHandoff(JSON.stringify(out)),out);packets++;
 }
 a.equal(packets,81);
});
