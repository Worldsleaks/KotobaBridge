'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src','bridge.cjs'));
a.equal(kb.VERSION,'0.19.1');a.ok(['0.14.1','0.15.0','0.15.1'].includes(old.VERSION));
const phrases=['駅はどこですか。','駅はここです。','これは新しい時計です。','学校に行きました。','たのしかったです。','ここで本を読んでもいいですか。','𠮷は学生です。🐕','わかりません。','ありがとうございます。'];
const normalized=({engineVersion,...rest})=>rest;
let packets=0,selections=0,confirmations=0;
for(const left of phrases)for(const right of phrases)for(const speaker of ['a','b']){
 const source={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text:left},{id:'b',speaker,text:right}]},p=kb.buildPassagePacket(source);
 const pack=old.buildGamePack({schemaVersion:'1.0.0',packId:source.passageId,lines:source.turns.map(({id,text})=>({id,text}))});
 a.deepEqual(normalized(p.pack),normalized(pack));a.deepEqual(normalized(p.dialogue),normalized(old.analyzeDialogue(source.turns.map(({speaker,text})=>({speaker,text})))));packets++;
 if(old.buildPassagePacket){const before=old.buildPassagePacket(source);a.deepEqual(p.review,before.review);a.deepEqual(normalized(p.pack),normalized(before.pack));a.deepEqual(normalized(p.dialogue),normalized(before.dialogue));a.notEqual(p.packetDigest,before.packetDigest);}
 const selected=[],expected=new Set(),meta={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};
 for(const line of p.pack.lines){
  const local=[],spans=[];
  for(const h of line.hints){const i=h.candidates.findIndex(c=>c.conceptIds.length);if(i<0||spans.some(x=>x.utf16Start<h.span.utf16End&&h.span.utf16Start<x.utf16End))continue;
   local.push({matchIndex:h.index,candidateIndex:i});selected.push({lineId:line.id,matchIndex:h.index,candidateIndex:i});spans.push(h.span);
  }
  for(const id of old.contextHandoff(line.text,local,meta).context.conceptIds)expected.add(id);
 }
 const c={schemaVersion:'1.0.0',packetDigest:p.packetDigest,selections:selected,requestId:meta.requestId,createdAt:0};
 const out=kb.passageHandoff(source,c);a.deepEqual(out.context.conceptIds,[...expected].sort());a.equal(out.context.selectionCount,selected.length);a.deepEqual(kb.parsePracticeHandoff(JSON.stringify(out)),out);selections+=selected.length;confirmations++;
}
console.log(JSON.stringify({packets,confirmations,selections,exactPackAndDialogueParity:true}));
