'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
const cases=[['写真をとります','toru-photo','object-verb'],['しゃしんをとる','toru-photo','object-verb'],['服をきる','kiru-wear','object-verb'],['ふくをきます','kiru-wear','object-verb'],['紙をきる','kiru-cut','object-verb'],['やさいをきる','kiru-cut','object-verb'],['色をかえる','kaeru-change','object-verb'],['家にかえる','kaeru-return','destination-verb'],['がっこうにかえる','kaeru-return','destination-verb'],['ここにいる','iru-exist','location-existence'],['へやにいる','iru-exist','location-existence'],['お金がいる','iru-need','subject-need'],['おちゃがあついです','atsui-touch','subject-adjective']];
t('0.20 authored whole-clause preferences, exact offsets and unchanged old candidate set',async()=>{
 for(const [text,preferred,construction] of cases){
  const raw=source('𠮷。 '+text+'。'),p=kb.buildPassagePacket(raw),r=kb.disambiguateContext(raw),s=r.turns[0].sentences[1],h=s.reviews[0];
  a.equal(s.status,'contextual-preference',text);a.equal(h.preferredId,'kb.lex.'+preferred);a.equal(h.construction,construction);a.ok(h.candidateIds.includes(h.preferredId));a.equal(h.span.utf16Start-h.span.codePointStart,1);
  a.deepEqual(h.candidateIds,p.pack.lines[0].hints.find(q=>q.span.utf16Start===h.span.utf16Start&&q.span.utf16End===h.span.utf16End).candidates.map(c=>c.id).sort());
  a.deepEqual(r,kb.disambiguateContext(raw));a.ok(!JSON.stringify(r).includes(text));
 }
 const raw=source(cases[0][0]+'。'),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.disambiguateContext,kb.disambiguateContext);a.equal(esm.default.disambiguateContext,kb.disambiguateContext);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-disambiguation','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.disambiguateContext(raw));
});
t('0.20 no implicit speaker, unknown object, quoted content, partial substring or overlap resolution',()=>{
 for(const text of ['はしです。','はしで食べます。','きる。','とる。','ここでいる。','服がきる。','未知語をとる。','これは写真をとります。','写真をとるといいます。','「写真をとります。」','写真をとりますか。','写真をとります  から。','きょうはあついです。','写真をとる'.repeat(27)]){
  const r=kb.disambiguateContext(source(text));a.ok(!r.turns.flatMap(t=>t.sentences).flatMap(s=>s.reviews).some(h=>h.status==='preferred'),text);
 }
 const cross=kb.disambiguateContext(source('写真です。','とる。'));a.ok(cross.turns[1].sentences[0].reviews.every(h=>h.preferredId===null));
 a.throws(()=>kb.disambiguateContext(source('本。'.repeat(65))),/budget/);
 a.throws(()=>kb.disambiguateContext(source('\ud800')));
});
