'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge');
const metadata={requestId:'00000000-0000-4000-8000-000000000001',createdAt:0,source:'reader'};
const indexOf=c=>({matchIndex:c.matchIndex,candidateIndex:c.candidateIndex});
t('0.13 reader session exposes exact frozen choice metadata and parity for all mapped candidates',async()=>{
 const esm=await import('@worldsleaks/kotobabridge');a.equal(esm.createReaderSession,kb.createReaderSession);a.equal(esm.READER_SESSION_VERSION,'1.0.0');
 const fixtures=['駅はどこですか。','ここで本を読んでもいいですか。','𠮷は学校に行きました。','これは新しい時計です。','本を読んでいます。','ありがとうございます。','はしを食べます。',''];
 for(const text of fixtures){
  const session=kb.createReaderSession(Buffer.from(text)),reader=kb.analyzeReader(text);
  a.deepEqual(session.view,reader);a.equal(session.choices.length,reader.course.links.length);
  a.ok(Object.isFrozen(session)&&Object.isFrozen(session.view)&&Object.isFrozen(session.choices)&&Object.isFrozen(session.view.course.analysis.matches));
  for(const [i,c] of session.choices.entries()){
   const l=reader.course.links[i],m=reader.course.analysis.matches[l.matchIndex],cand=m.candidates[l.candidateIndex];
   a.deepEqual(indexOf(c),indexOf(l));a.equal(c.surface,text.slice(c.span.utf16Start,c.span.utf16End));a.equal(c.candidateId,cand.id);a.equal(c.reading,cand.surfaceReading);a.deepEqual(c.conceptIds,l.conceptIds);
   a.ok(Object.isFrozen(c)&&Object.isFrozen(c.span)&&Object.isFrozen(c.conceptIds));
   const h=session.handoff([c],metadata);a.deepEqual(h,kb.contextHandoff(text,[indexOf(c)],metadata));a.deepEqual(kb.parsePracticeHandoff(JSON.stringify(h)),h);
   a.deepEqual(session.annotate([c]),kb.analyzeReader(text,{furigana:'selected',selections:[indexOf(c)]}));
   for(const key of ['candidateId','surface','span','reading','sourceId','text'])a.ok(!JSON.stringify(h).includes('"'+key+'"'));
  }
  a.deepEqual(session.handoff([],metadata),kb.contextHandoff(text,[],metadata));
 }
});
t('0.13 handles fail closed across text revisions, copied objects and identical sessions',()=>{
 const first=kb.createReaderSession('これは本です。'),second=kb.createReaderSession('それは本です。'),reopened=kb.createReaderSession('これは本です。');
 const pick=first.choices[0];a.equal(pick.surface,'これ');a.equal(second.choices[0].surface,'それ');a.deepEqual(indexOf(pick),indexOf(second.choices[0]));
 for(const target of [second,reopened]){a.throws(()=>target.handoff([pick],metadata),TypeError);a.throws(()=>target.annotate([pick]),TypeError);}
 for(const raw of [{...pick},JSON.parse(JSON.stringify(pick)),indexOf(pick),null,1,new Proxy(pick,{})]){
  a.throws(()=>first.handoff([raw],metadata),TypeError);a.throws(()=>first.annotate([raw]),TypeError);
 }
 a.throws(()=>{pick.candidateIndex=2;},TypeError);a.throws(()=>pick.conceptIds.push('fake'),TypeError);a.throws(()=>{first.view.course.links[0].conceptIds[0]='fake';},TypeError);
 const h=first.handoff([pick],metadata);h.context.conceptIds.length=0;a.equal(first.handoff([pick],metadata).context.conceptIds.length,1);
});
t('0.13 retains strict input/selection bounds, snapshots bytes, rejects accessors and overlaps',()=>{
 const input=Buffer.from('ここで本を読んでもいいですか。'),s=kb.createReaderSession(input);input.fill(0);a.equal(s.view.segments.map(x=>x.surface).join(''),'ここで本を読んでもいいですか。');
 let reads=0;const traps=[];Object.defineProperty(traps,'0',{enumerable:true,get(){reads++;throw Error('must not read');}});
 for(const bad of [traps,Array(1),Array(13).fill(s.choices[0]),[{...s.choices[0]}]])a.throws(()=>s.handoff(bad,metadata),TypeError);
 a.equal(reads,0);a.throws(()=>s.handoff([s.choices[0],s.choices[0]],metadata),RangeError);a.throws(()=>s.annotate([s.choices[0],s.choices[0]]),RangeError);
 for(const bad of [new Uint16Array(2),Buffer.from([0xc0,0x80]),'\ud800','a'.repeat(kb.MAX_UTF16+1)])a.throws(()=>kb.createReaderSession(bad));
 const long='x'.repeat(kb.MAX_UTF16);a.equal(kb.createReaderSession(long).view.segments.map(x=>x.surface).join(''),long);
 a.throws(()=>kb.createReaderSession('学生です。'.repeat(4000)),RangeError); // inherited dense result bound
 a.throws(()=>s.handoff([],{...metadata,source:'game'}),TypeError);
});
t('0.13.1 cancellation invalidates retained callbacks and cannot reopen or affect other sessions',()=>{
 const text='駅はどこですか。',s=kb.createReaderSession(text),other=kb.createReaderSession(text);
 const c=s.choices[0],ann=s.annotate,handoff=s.handoff,close=s.close;
 const before=ann([c]),h=handoff([c],metadata);
 a.equal(before.course,s.view.course);a.ok(Object.isFrozen(before.course));
 close();close();
 for(const handles of [[],[c]]){a.throws(()=>ann(handles),/closed/);a.throws(()=>handoff(handles,metadata),/closed/);}
 a.deepEqual(other.handoff([other.choices[0]],metadata),h);
 a.deepEqual(before,other.annotate([other.choices[0]]));
 a.deepEqual(other.view,s.view); // close is cancellation, not deletion
});
t('0.13.1 reuses one immutable analysis for repeated bounded choice projections',()=>{
 const text='𠮷は学校に行きました。'.repeat(100),s=kb.createReaderSession(text),selection=s.choices.filter(c=>c.surface==='行きました').slice(0,12);
 a.equal(selection.length,12);const indices=selection.map(indexOf),reference=kb.analyzeReader(text,{furigana:'selected',selections:indices}),h=kb.contextHandoff(text,indices,metadata);
 for(let i=0;i<100;i++){
  const out=s.annotate(selection);a.equal(out.course,s.view.course);a.deepEqual(out,reference);a.deepEqual(s.handoff(selection,metadata),h);
 }
 s.close();a.throws(()=>s.annotate(selection),TypeError);
});
