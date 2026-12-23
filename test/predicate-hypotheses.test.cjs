'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process'),{semanticInventory}=require('../src/semantic-scope.cjs');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
const gold=[
 ['昨日買った本を読みました','買った','読みました','昨日','temporal-attachment',['noun-modification','noun-modification']],
 ['昨日来た友達に会いました','来た','会いました','昨日','temporal-attachment',['noun-modification','noun-modification']],
 ['明日来る人に電話します','来る','電話します','明日','temporal-attachment',['noun-modification','noun-modification']],
 ['母が作った料理を食べました','作った','食べました','母が','subject-attachment',['noun-modification','noun-modification']],
 ['先生が読んだ本を持ってきました','読んだ','持ってきました','先生が','subject-attachment',['noun-modification','noun-modification']],
 ['太郎が買った本を読みました','買った','読みました','太郎が','subject-attachment',['noun-modification','noun-modification']],
 ['先生が来ると母が言いました','来る','言いました','と','connector-role',['reported-content','condition']],
 ['父が来ると母が言った','来る','言った','と','connector-role',['reported-content','condition']],
 ['音楽を聞いて勉強しました','聞いて','勉強しました','て','connector-role',['sequence','simultaneous']],
 ['雨が降って出かけませんでした','降って','出かけませんでした','て','connector-role',['reason','coordination-unspecified']]
];
const run=text=>kb.analyzePredicateHypotheses(source(text)).turns[0].sentences;
t('0.24 ten independent ambiguity goldens and Unicode offsets',async()=>{
 for(const [s,p,q,c,kind,relations] of gold){
  const text='𠮷。　'+s+'。',row=run(text)[1],slice=x=>text.slice(x.utf16Start,x.utf16End);
  a.equal(row.status,'ambiguous');a.equal(row.ambiguity,kind);a.deepEqual(row.predicates.map(slice),[p,q]);a.equal(slice(row.cue),c);a.deepEqual(row.hypotheses.map(h=>h.relation),relations);a.deepEqual(row.hypotheses.map(h=>h.cueTarget),kind==='connector-role'?[null,null]:[0,1]);
  for(const sp of [...row.predicates,row.cue]){a.equal(sp.utf16Start-sp.codePointStart,1);a.equal(sp.utf16End-sp.codePointEnd,1);}
 }
 const raw=source(gold[0][0]),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzePredicateHypotheses,kb.analyzePredicateHypotheses);a.equal(esm.default.analyzePredicateHypotheses,kb.analyzePredicateHypotheses);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-hypotheses','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.analyzePredicateHypotheses(raw));
});
t('0.24 every existing scoped annotation projects exactly; unsupported text abstains',()=>{
 for(const e of semanticInventory()){const q=run(e.surface)[0];a.equal(q.status,'single-reviewed',e.surface);a.equal(q.hypotheses[0].relation,e.relation);a.equal(q.cue,null);a.equal(q.predicates.length,2);}
 for(const [s] of gold)for(const bad of ['未知'+s,s+'と思います','「'+s+'」','もし\n'+s,s+'か',s+'？',s+'ですでした'])a.ok(run(bad).every(q=>q.hypotheses.length===0),bad);
 a.equal(kb.analyzePredicateHypotheses(source('「例。',gold[0][0],'」')).turns[1].sentences[0].status,'quarantined');
 a.throws(()=>run('あ。'.repeat(65)),/budget/);a.throws(()=>run('\ud800'));
});
module.exports={gold,source,run};
t('0.24.1 explicit alternative contrasts and conservative orphan question punctuation',()=>{
 const controls=[
 ['明日来る人に、今日電話します','今日','noun-modification',1],
 ['今日、明日来る人に電話します','今日','noun-modification',1],
 ['母が、私が作った料理を食べます','母が','noun-modification',1],
 ['私が、母が作った料理を食べます','母が','noun-modification',0],
 ['先生が来たと母が言いました','と','reported-content',null],
 ['先生が来るって母が言いました','って','reported-content',null]
 ];
 for(const [text,cue,relation,cueTarget] of controls){const q=run(text)[0];a.equal(q.status,'single-reviewed',text);a.equal(text.slice(q.cue.utf16Start,q.cue.utf16End),cue);a.deepEqual(q.hypotheses,[{from:0,to:1,relation,cueTarget}]);}
 const surfaces=[...gold.map(q=>q[0]),...controls.map(q=>q[0]),...semanticInventory().map(q=>q.surface)];
 let n=0;for(const s of surfaces){for(const end of ['\n？','\r\n？','。\n？','\n。？','　\n ?']){a.ok(run(s+end).every(q=>q.hypotheses.length===0),s+end);n++;}
  // A real subsequent question must not invalidate prior evidence.
  a.ok(run(s+'。\n別の文？')[0].hypotheses.length>0,s);
 }a.equal(n,390);
});
t('0.24.1 malformed disambiguating controls remain uninterpreted',()=>{
 for(const s of ['明日来る人に、今日電話します','今日、明日来る人に電話します','母が、私が作った料理を食べます','私が、母が作った料理を食べます','先生が来たと母が言いました','先生が来るって母が言いました'])
 for(const bad of ['未知'+s,s+'と思います','「'+s+'」','もし\n'+s,s+'か',s+'？',s+'ですでした'])a.ok(run(bad).every(q=>q.hypotheses.length===0),bad);
});
