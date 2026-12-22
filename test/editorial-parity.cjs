'use strict';
const a=require('node:assert/strict'),path=require('node:path'),kb=require('../src/bridge.cjs'),old=require(path.resolve(process.argv[2],'src','bridge.cjs'));
a.equal(kb.VERSION,'0.19.1');a.ok(['0.13.1','0.14.0','0.14.1','0.15.0','0.15.1'].includes(old.VERSION));
const phrases=['駅はどこですか','これは新しい時計です','本を読んでください','学校に行きました','大きいです','良かったです','ありがとう','何ですか','𠮷は学生です'];
let packs=0,choices=0;
const normalized=({engineVersion,...rest})=>rest;
for(const left of phrases)for(const right of phrases)for(const sep of ['。','、','\n']){
 const text=left+sep+right+'。',source={schemaVersion:'1.0.0',packId:'studio.'+'a'.repeat(48),lines:[{id:'line',text}]},p=kb.buildEditorialPacket(source);
 a.deepEqual(normalized(p.pack),normalized(old.buildGamePack(source)));packs++;
 for(const hint of p.pack.lines[0].hints)for(const [i,c] of hint.candidates.entries())if(c.conceptIds.length){
  const selections=[{matchIndex:hint.index,candidateIndex:i}],metadata={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};
  a.deepEqual(kb.editorialHandoff(source,{schemaVersion:'1.0.0',packetDigest:p.packetDigest,selections,requestId:metadata.requestId,createdAt:0}),old.contextHandoff(text,selections,metadata));choices++;
 }
}
console.log(JSON.stringify({editorialPacks:packs,linkedHandoffs:choices}));
