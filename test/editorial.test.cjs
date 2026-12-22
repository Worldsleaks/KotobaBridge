'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const source=(text='駅はどこですか。',token='a'.repeat(48))=>({schemaVersion:'1.0.0',packId:'studio.'+token,lines:[{id:'line',text}]});
const confirmation=(p,selections=[])=>({schemaVersion:'1.0.0',packetDigest:p.packetDigest,selections,requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
t('0.14 Studio packet exact original pack and explicit minimal handoff parity',async()=>{
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.buildEditorialPacket,kb.buildEditorialPacket);a.equal(esm.EDITORIAL_SCHEMA_VERSION,'1.0.0');
 for(const text of ['駅はどこですか。','𠮷は学校に行きました。','これは新しい自転車です。','ここで本を読んでもいいですか。','ありがとうございます。','何ですか。','x'.repeat(512),'𠮷'.repeat(256)]){
  const s=source(text),p=kb.buildEditorialPacket(s);a.deepEqual(p.pack,kb.buildGamePack(s));a.deepEqual(p,kb.buildEditorialPacket(JSON.parse(JSON.stringify(s))));a.match(p.packetDigest,/^[0-9a-f]{64}$/);
  for(const hint of p.pack.lines[0].hints)for(const [i,c] of hint.candidates.entries()){
   const pairs=[{matchIndex:hint.index,candidateIndex:i}],confirm=confirmation(p,pairs);
   if(c.conceptIds.length){
    const out=kb.editorialHandoff(s,confirm);a.deepEqual(out,kb.contextHandoff(text,pairs,{requestId:confirm.requestId,createdAt:0,source:'reader'}));a.deepEqual(kb.parsePracticeHandoff(JSON.stringify(out)),out);
    for(const k of ['packetDigest','packId','surface','span','text','candidateId'])a.ok(!JSON.stringify(out).includes('"'+k+'"'));
   }else a.throws(()=>kb.editorialHandoff(s,confirm),RangeError);
  }
  a.equal(kb.editorialHandoff(s,confirmation(p)).context.selectionCount,0);
 }
});
t('0.14 stale digest and changed revision refuse, imported mutable packet claims have no authority',()=>{
 const s=source(),p=kb.buildEditorialPacket(s),i=p.pack.lines[0].hints.find(h=>h.surface==='どこ').index,sel=[{matchIndex:i,candidateIndex:0}],c=confirmation(p,sel);
 a.throws(()=>kb.editorialHandoff(source('駅はここですか。'),c),/stale/);
 a.throws(()=>kb.editorialHandoff(source(s.lines[0].text,'b'.repeat(48)),c),/stale/);
 a.throws(()=>kb.editorialHandoff(s,{...c,packetDigest:'0'.repeat(64)}),/stale/);
 p.pack.lines[0].hints[i].candidates[0].conceptIds=['g1.l01.identity'];
 a.deepEqual(kb.editorialHandoff(s,c).context.conceptIds,['g1.l02.location']);
 a.throws(()=>kb.editorialHandoff(s,{...c,selections:[...sel,...sel]}),RangeError);
 for(const bad of [{...c,source:'game'},{...c,selections:[{matchIndex:999,candidateIndex:0}]},{...c,createdAt:-1},{...c,requestId:'nope'},{...c,packetDigest:'A'.repeat(64)}])a.throws(()=>kb.editorialHandoff(s,bad));
});
t('0.14 source budget, exact fields and CLI duplicate-safe UTF-8 wire',()=>{
 const s=source(),p=kb.buildEditorialPacket(s),c=confirmation(p),run=(mode,input)=>spawnSync(process.execPath,['scripts/editorial.cjs',mode,'--stdin'],{input,encoding:'utf8'});
 for(const raw of [source('x'.repeat(513)),source('𠮷'.repeat(257)),source('\ud800'),source('a\ufeff'),source(' '),{...s,extra:true},{...s,packId:'x'},{...s,lines:[s.lines[0],s.lines[0]]},{...s,lines:[{...s.lines[0],hint:'a'}]},{...s,lines:Array(1)}])a.throws(()=>kb.buildEditorialPacket(raw));
 let reads=0;const traps=[];Object.defineProperty(traps,'0',{enumerable:true,get(){reads++;throw Error('must not read');}});a.throws(()=>kb.buildEditorialPacket({...s,lines:traps}),TypeError);a.equal(reads,0);
 const packet=run('--packet',JSON.stringify(s));a.equal(packet.status,0);a.deepEqual(JSON.parse(packet.stdout),p);
 const request=run('--handoff',JSON.stringify({source:s,confirmation:c}));a.equal(request.status,0);a.deepEqual(JSON.parse(request.stdout),kb.editorialHandoff(s,c));
 for(const bad of [Buffer.from([0xc0,0x80]),'{"schemaVersion":"1.0.0","\\u0073chemaVersion":"1.0.0"}',' '.repeat(16385),'['.repeat(15)+']'.repeat(15),JSON.stringify({...s,private:'never echo this'})]){const r=run('--packet',bad);a.equal(r.status,2);a.equal(r.stdout,'');a.ok(!r.stderr.includes('never echo this'));}
});
