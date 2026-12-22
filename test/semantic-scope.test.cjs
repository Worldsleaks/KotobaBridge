'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{semanticInventory}=require('../src/semantic-scope.cjs'),{spawnSync}=require('node:child_process');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
const slice=(text,s)=>s===null?null:text.slice(s.utf16Start,s.utf16End);
t('0.23 exact authored predicates and cues use original Unicode spans',async()=>{
 const entries=semanticInventory();a.equal(entries.length,62);
 for(const e of entries){const text='𠮷。　'+e.surface+'。',s=kb.analyzeSemanticScope(source(text)).turns[0].sentences[1];a.equal(s.status,'matched',e.surface);a.equal(s.relation,e.relation);
  for(const [i,x] of [e.left,e.right].entries()){const q=s.predicates[i];a.equal(slice(text,q.region),x.prefix+x.predicate);a.equal(slice(text,q.predicate),x.predicate);a.equal(slice(text,q.cue),x.cue);for(const key of ['tense','polarity','modality'])a.equal(q[key],x[key]);for(const sp of [q.region,q.predicate,q.cue].filter(Boolean)){a.equal(sp.utf16Start-sp.codePointStart,1);a.equal(sp.utf16End-sp.codePointEnd,1);}}
 }
 const raw=source(entries[0].surface),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzeSemanticScope,kb.analyzeSemanticScope);a.equal(esm.default.analyzeSemanticScope,kb.analyzeSemanticScope);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-semantics','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.analyzeSemanticScope(raw));
});
t('0.23 independent semantic goldens: local negation, modality and conditional morphology',()=>{
 const rows=[
 ['雨が降らなかったので出かけました',[['negative','past','unmarked','なかった'],['affirmative','past','unmarked',null]]],
 ['雨が降っているので出かけません',[['affirmative','nonpast','unmarked',null],['negative','nonpast','unmarked','ません']]],
 ['明日は試験だから勉強しなければなりません',[['affirmative','nonpast','unmarked',null],['affirmative','nonpast','obligation','なければなりません']]],
 ['ここは病院だから大きな声で話してはいけません',[['affirmative','nonpast','unmarked',null],['affirmative','nonpast','prohibition','てはいけません']]],
 ['雨が降らなかったら公園に行きます',[['negative','conditional','unmarked','なかったら'],['affirmative','nonpast','unmarked',null]]],
 ['学校に行く前に朝ご飯を食べました',[['affirmative','nonpast','unmarked',null],['affirmative','past','unmarked',null]]]
 ];
 for(const [text,expected] of rows){const s=kb.analyzeSemanticScope(source(text)).turns[0].sentences[0];a.equal(s.status,'matched',text);a.deepEqual(s.predicates.map(q=>[q.polarity,q.tense,q.modality,slice(text,q.cue)]),expected);}
});
t('0.23 unknown, quote, soft newline and nested structures abstain',()=>{
 const s=semanticInventory()[0].surface;
 for(const text of ['未知語'+s,s+'と思います','「'+s+'」','もし\n'+s,s+'か','行かなくてもいいです','雨が降ったらと言いました'])a.ok(kb.analyzeSemanticScope(source(text+'。')).turns[0].sentences.every(q=>q.status!=='matched'&&q.relation===null&&q.predicates.length===0),text);
 a.equal(kb.analyzeSemanticScope(source('「例。',s+'。','」',s)).turns[1].sentences[0].status,'quarantined');
 a.throws(()=>kb.analyzeSemanticScope(source('あ。'.repeat(65))),/budget/);a.throws(()=>kb.analyzeSemanticScope(source('\ud800')));
});

t('0.23.1 scope contrasts: negative permission is not prohibition; possibility is not assertion',()=>{
 const rows=[
 ['明日は休みだから早く起きなくてもいいです','negative','permission','なくてもいいです'],
 ['ここは病院だから大きな声で話してはいけません','affirmative','prohibition','てはいけません'],
 ['明日早いので早く寝ないといけません','affirmative','obligation','ないといけません'],
 ['空が曇っているので明日は雨が降るかもしれません','affirmative','possibility','かもしれません'],
 ['電車が遅れているので間に合わないかもしれません','negative','possibility','ないかもしれません']
 ];
 for(const [text,polarity,modality,cue] of rows){
  const s=kb.analyzeSemanticScope(source(text)).turns[0].sentences[0];a.equal(s.status,'matched',text);a.equal(s.predicates[1].polarity,polarity);a.equal(s.predicates[1].modality,modality);a.equal(slice(text,s.predicates[1].cue),cue);
  for(const end of ['？',' ?','。！？','か'])a.equal(kb.analyzeSemanticScope(source(text+end)).turns[0].sentences[0].status,'unrecognized',text+end);
 }
 for(const s of ['明日は休みだから早く起きたくないです','明日は休みだから早く起きなくてはいけませんか','雨が降るかもしれないと言いました'])a.equal(kb.analyzeSemanticScope(source(s)).turns[0].sentences[0].status,'unrecognized');
 const s=kb.analyzeSemanticScope(source('時間がなかったら本を読みません')).turns[0].sentences[0];a.equal(s.predicates[0].tense,'conditional');a.equal(s.predicates[0].polarity,'negative');
});
t('0.23.1 exhaustive malformed and question mutations never claim scoped meaning',()=>{
 let count=0;for(const e of semanticInventory())for(const bad of ['未知語'+e.surface,e.surface+'と思います','「'+e.surface+'」',e.surface+'か',e.surface+'？','もし\n'+e.surface,e.surface+'ですでした',e.left.prefix+e.left.predicate+'未知'+e.link+e.separator+e.right.prefix+e.right.predicate]){
  a.ok(kb.analyzeSemanticScope(source(bad+'。')).turns[0].sentences.every(q=>q.status!=='matched'&&q.predicates.length===0),bad);count++;
 }a.equal(count,496);
});
