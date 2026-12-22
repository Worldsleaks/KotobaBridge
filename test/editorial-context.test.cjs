'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
t('0.19 explicit cross-turn marker, repeated pattern and same-turn discourse; exact local spans',async()=>{
 const raw=source('水を飲みたいですか。','はい。水を飲みたいです。 そして、海に行くつもりです。','海に行くつもりです。');
 const r=kb.analyzeEditorialContext(raw);a.deepEqual(r.links.map(l=>l.kind),['additive-marker','question-reply-marker','adjacent-pattern-repeat']);
 a.equal(r.turns[0].sentences[0].act,'question');a.equal(r.turns[1].sentences[0].act,'reply-marker');a.deepEqual(r.turns[1].sentences[2].patternConceptIds,['g1.l10.intention']);
 a.deepEqual(r.links[2].sharedConceptIds,['g1.l10.intention']);
 for(const [i,t] of r.turns.entries())for(const s of t.sentences){const text=raw.turns[i].text;a.ok(text.slice(s.span.utf16Start,s.span.utf16End).trim());a.equal([...text.slice(0,s.span.utf16Start)].length,s.span.codePointStart);}
 a.equal((await import('@worldsleaks/kotobabridge')).analyzeEditorialContext,kb.analyzeEditorialContext);
 a.deepEqual(r,kb.analyzeEditorialContext(raw));
 a.ok(!JSON.stringify(r).includes('飲みたい'));a.ok(!JSON.stringify(r).includes('"speaker"'));
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-context','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),r);
});
t('0.19 conservative quotation, no semantic guess, no cross-turn connector, explicit limits',()=>{
 for(const r of [
  source('「水を飲みたいですか。」','はい。'),
  source('何か未知語？','はい。'),
  source('水を飲みたいですか。','はい？'),
  source('水を飲みたいですか。','そして、海に行くつもりです。'),
  source('水を飲みたいですか。 そして、海に行くつもりです。'),
  source('本を読んでください。 そして、海に行くつもりです。'),
  source('「水を飲みたいです。」 そして、海に行くつもりです。')
 ])a.deepEqual(kb.analyzeEditorialContext(r).links,[]);
 const raw=source('水を飲みたいですか。','はい。');raw.turns[1].speaker=raw.turns[0].speaker;a.deepEqual(kb.analyzeEditorialContext(raw).links,[]);
 const quoted=kb.analyzeEditorialContext(source('「水を飲みたいですか。」'));a.ok(quoted.turns[0].sentences.every(s=>s.status==='quarantined'&&s.lexicalConceptIds.length===0&&s.patternConceptIds.length===0));
 const astral=source('𠮷。 水を飲みたいです。');const s=kb.analyzeEditorialContext(astral).turns[0].sentences[1];a.equal(s.span.utf16Start-s.span.codePointStart,1);
 a.throws(()=>kb.analyzeEditorialContext(source('本。'.repeat(65))),/budget/);
 a.throws(()=>kb.analyzeEditorialContext(source('本。'.repeat(64),'本。'.repeat(64),'本。')),/budget/);
 a.throws(()=>kb.analyzeEditorialContext(source('\ud800')));
});
t('0.20.1 bounded compound replies with late patterns and false-positive controls',()=>{
 for(const text of ['はい、水を飲みたいです。','いいえ、水を飲みたくないです。','はい、海に行くつもりです。']){
  const r=kb.analyzeEditorialContext(source('水を飲みたいですか。',text));a.equal(r.turns[1].sentences[0].act,'reply-marker');a.ok(r.links.some(q=>q.kind==='question-reply-marker'));a.equal(r.turns[1].sentences[0].patternConceptIds.length,1);
 }
 for(const text of ['はい、水を飲みたいですか。','はい、水を飲みたいです？','はい、未知語を飲みたいです。','はい、「水を飲みたいです」。','はい、水を飲みたいですのです。','はい、本を読んでください。','はい、いいえ、水を飲みたいです。']){
  const r=kb.analyzeEditorialContext(source('水を飲みたいですか。',text));a.ok(!r.links.some(q=>q.kind==='question-reply-marker'),text);
 }
});
t('0.20.1 varied bounded sources preserve link locality and exact offsets',()=>{
 const texts=['駅はどこですか。','はい、ここです。','𠮷　カタカナ！？','「これは本です。」','食べませんでした。','大きくて、きれいです。','！？','もう一度お願いします。','水を飲みたいですか。','はい、水を飲みたいです。','海に行くつもりです。','水を飲みたいです。 そして、海に行くつもりです。','「はい。','そして、海に行くつもりです。','はい、水を飲みたいです？','本を読んでください。'];
 for(let i=0;i<256;i++){
  const raw=source(...Array.from({length:1+i%8},(_,j)=>texts[(i+j*7+Math.floor(i/16))%texts.length]));const r=kb.analyzeEditorialContext(raw);
  for(const [ti,turn] of r.turns.entries())for(const s of turn.sentences){const text=raw.turns[ti].text;a.equal([...text.slice(0,s.span.utf16End)].length,s.span.codePointEnd);a.ok(s.span.utf16End>s.span.utf16Start);}
  for(const l of r.links){const x=r.turns[l.fromTurn].sentences[l.fromSentence],y=r.turns[l.toTurn].sentences[l.toSentence];a.ok(x&&y);a.equal(x.status,'supported');a.equal(y.status,'supported');if(l.fromTurn===l.toTurn){a.equal(l.toSentence,l.fromSentence+1);a.equal(x.act,'statement');}else{a.equal(l.toTurn,l.fromTurn+1);a.equal(l.fromSentence,r.turns[l.fromTurn].sentences.length-1);a.equal(l.toSentence,0);}if(l.kind==='question-reply-marker'){a.equal(x.act,'question');a.equal(y.act,'reply-marker');}if(l.kind==='adjacent-pattern-repeat')a.deepEqual(l.sharedConceptIds,x.patternConceptIds.filter(id=>y.patternConceptIds.includes(id)));}
 }
});
