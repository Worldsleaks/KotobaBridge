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
t('0.14.1 confirmation validates metadata before rebuilding and projects exactly one trusted pack',()=>{
 const {createEditorialAPI}=require('../src/editorial.cjs');
 let builds=0;
 const api=createEditorialAPI(s=>{builds++;return kb.buildGamePack(s);});
 const s=source('駅はどこですか。これは新しい時計です。'),p=api.buildEditorialPacket(s);
 const choices=p.pack.lines[0].hints.flatMap(h=>h.candidates.flatMap((c,i)=>c.conceptIds.length?[{matchIndex:h.index,candidateIndex:i}]:[]));
 a.ok(choices.length>1);const c=confirmation(p,[choices[0]]);
 builds=0;a.throws(()=>api.editorialHandoff(s,{...c,requestId:'invalid'}),TypeError);a.equal(builds,0);
 a.throws(()=>api.editorialHandoff(s,{...c,createdAt:-1}),TypeError);a.equal(builds,0);
 a.deepEqual(api.editorialHandoff(s,c),kb.contextHandoff(s.lines[0].text,c.selections,{requestId:c.requestId,createdAt:0,source:'reader'}));a.equal(builds,1);
 a.throws(()=>api.editorialHandoff(s,{...c,selections:[choices[0],choices[0]]}),RangeError);a.equal(builds,2);
});
t('0.14.1 editorial wire rejects rounded, negative-zero and exponent numeric aliases',()=>{
 const s=source('ここです。数字 0e0 と 9007199254740991.1'),p=kb.buildEditorialPacket(s),choice=p.pack.lines[0].hints.find(h=>h.surface==='ここ');
 const c={...confirmation(p,[{matchIndex:choice.index,candidateIndex:0}]),createdAt:Number.MAX_SAFE_INTEGER};
 const run=input=>spawnSync(process.execPath,['scripts/editorial.cjs','--handoff','--stdin'],{input,encoding:'utf8'});
 const good=JSON.stringify({source:s,confirmation:c}),r=run(good);a.equal(r.status,0,r.stderr);a.equal(JSON.parse(r.stdout).createdAt,Number.MAX_SAFE_INTEGER);
 for(const wire of [good.replace('"createdAt":9007199254740991','"createdAt":9007199254740991.1'),good.replace('"createdAt":9007199254740991','"createdAt":9007199254740992'),good.replace('"createdAt":9007199254740991','"createdAt":-0'),good.replace('"candidateIndex":0','"candidateIndex":0e0'),good.replace('"candidateIndex":0','"candidateIndex":1e-999'),good.replace('"candidateIndex":0','"candidateIndex":0.0')]){
  const rejected=run(wire);a.equal(rejected.status,2,wire);a.equal(rejected.stdout,'');
 }
});
t('0.14.1 exact Unicode, mixed text, whitespace and disjoint multi-choice parity',()=>{
 for(const line of [' ここです。\r\nあそこです。 ','𠮷さんは学生です。🐕ここです。','ＡＢＣ「これは本です」','か\u3099 です。そこです。','カタカナと 123。','映画を見ました。ご飯を食べます。','ここ、そこ、あそこ。','新しい本です。大きい犬です。','「ここ」です。','こんにちは！\n図書館はどこですか。']){
  const s=source(line),p=kb.buildEditorialPacket(s),hints=p.pack.lines[0].hints;
  a.equal(p.pack.lines[0].text,line);const selections=[],spans=[];
  for(const h of hints){a.equal(line.slice(h.span.utf16Start,h.span.utf16End),h.surface);const i=h.candidates.findIndex(c=>c.conceptIds.length);
   if(i>=0&&!spans.some(x=>x.utf16Start<h.span.utf16End&&h.span.utf16Start<x.utf16End)){selections.push({matchIndex:h.index,candidateIndex:i});spans.push(h.span);}
  }
  const c=confirmation(p,selections);a.deepEqual(kb.editorialHandoff(s,c),kb.contextHandoff(line,selections,{requestId:c.requestId,createdAt:0,source:'reader'}));
  a.throws(()=>kb.editorialHandoff(source(line+' '),c),/stale/);
 }
});
