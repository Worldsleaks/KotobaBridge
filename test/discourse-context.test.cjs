'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process');
const source=(...turns)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:turns.map(([text,speaker],i)=>({id:'t'+i,speaker,text}))});
const gold=[
 ['雨が降っています','だから、家にいます','reason','だから',['雨が降っています'],false],
 ['この店は高いです','でも、便利です','contrast','でも',['この店は高いです'],false],
 ['駅に着きました','それから、切符を買いました','sequence','それから',['駅に着きました'],false],
 ['昨日、本を買いました','その本を読みました','anaphoric-reference','その本',['本'],false],
 ['昨日、田中さんに会いました','その人は先生です','anaphoric-reference','その人',['田中さん'],false],
 ['昨日、田中さんと山田さんに会いました','その人は先生です','anaphoric-reference','その人',['田中さん','山田さん'],false],
 ['私は図書館に行きました','そこで本を読みました','place-reference','そこで',['図書館'],false],
 ['田中さんは学生ですか','はい、そうです','reply-affirmation','はい',['田中さんは学生ですか'],true],
 ['田中さんは学生ですか','いいえ、違います','reply-denial','いいえ',['田中さんは学生ですか'],true],
 ['田中さんはどこですか','図書館です','answer-fragment','図書館',['どこ'],true],
 ['何を飲みましたか','お茶です','answer-fragment','お茶',['何'],true],
 ['どこで昼ご飯を食べましたか','学校で食べました','omitted-object','食べました',['昼ご飯'],true]
];
const run=raw=>kb.analyzeDiscourseContext(raw).pairs;
const slice=(raw,ref,span)=>raw.turns[ref.turnIndex].text.slice(span.utf16Start,span.utf16End);
t('0.25 exact adjacent discourse goldens, local original Unicode spans and ESM/CLI',async()=>{
 for(const [left,right,relation,cue,candidates,exchange] of gold){
  const raw=exchange?source(['𠮷。'+left+'？','a'],[right+'。','b']):source(['𠮷。'+left+'。'+right+'。','a']);
  const q=run(raw).at(-1);a.equal(q.status,candidates.length===2?'ambiguous':'reviewed');a.equal(q.relation,relation);a.equal(slice(raw,q.to,q.cue),cue);a.deepEqual(q.candidates.map(c=>slice(raw,q.from,c)),candidates);a.equal(q.candidates[0].utf16Start-q.candidates[0].codePointStart,1);
  a.equal(q.scope,exchange?'between-turns':'within-turn');
  if(!exchange)a.equal(run(source([left+'。','a'],[right+'。','a']))[0].relation,relation);
 }
 const raw=source(['何を飲みましたか？','a'],['お茶です。','b']),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzeDiscourseContext,kb.analyzeDiscourseContext);a.equal(esm.default.analyzeDiscourseContext,kb.analyzeDiscourseContext);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-discourse','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.analyzeDiscourseContext(raw));
});
t('0.25 no guessed reference from near match, speaker mismatch, intervening turn, quotation or soft lines',()=>{
 let n=0;
 for(const [l,r,, , ,exchange] of gold){
  const raw=(a,b)=>exchange?source([a+'？','a'],[b+'。','b']):source([a+'。'+b+'。','a']);
  for(const x of [raw('未知'+l,r),raw(l+'と思います',r),raw(l,'未知'+r),raw(l,r+'か'),raw(l,'「'+r+'」'),source([l+'。','a'],['未知。','b'],[r+'。','c']),source([l+'。','a'],[r+'。',exchange?'a':'b'])]){
   a.ok(run(x).every(q=>q.relation===null&&q.candidates.length===0),JSON.stringify(x));n++;
  }
  a.ok(run(source([l+'\n'+r,'a'])).every(q=>q.relation===null));
 }
 a.equal(n,84);a.throws(()=>run(source(['あ。'.repeat(65),'a'])),/budget/);a.throws(()=>run(source(['\ud800','a'])));
});
module.exports={gold,source,run};
