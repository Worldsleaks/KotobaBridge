'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{spawnSync}=require('node:child_process'),{registerInventory}=require('../src/grammar-register.cjs');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
t('0.21 all authored contrast forms match and preserve tense,purpose,polarity',async()=>{
 const forms=registerInventory(),by=new Map(forms.map(x=>[x.form.surface,x]));a.equal(forms.length,224);
 for(const x of forms){
  const raw=source('𠮷。 '+x.form.surface+'。'),r=kb.analyzeGrammarRegister(raw),s=r.turns[0].sentences[1];
  a.equal(s.status,'matched',x.form.surface);a.equal(s.form.register,x.form.register);a.equal(s.form.variant,x.form.variant);a.equal(s.form.tense,x.tense);a.equal(s.form.polarity,x.polarity);a.equal(s.form.construction,x.construction);a.equal(s.span.utf16Start-s.span.codePointStart,1);
  a.deepEqual(s.alternatives,x.alternatives);for(const q of s.alternatives){const v=by.get(q.surface);a.equal(v.tense,x.tense);a.equal(v.polarity,x.polarity);a.equal(v.construction,x.construction);a.equal(v.form.register,q.register);}
 }
 const raw=source('学生じゃないです。 水を飲んだ。'),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzeGrammarRegister,kb.analyzeGrammarRegister);a.equal(esm.default.analyzeGrammarRegister,kb.analyzeGrammarRegister);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-register','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.analyzeGrammarRegister(raw));
});
t('0.21 not a social appropriateness verdict, quotes, unsupported forms and questions abstain from rewrites',()=>{
 const raw=source('学生ですか。 本を読みます？ 本を読んでください。 先生がいらっしゃいます。 私が参ります。','未知語です。 学生ですもの。 「学生だ。」','「例。','学生です。','」','学生です。');
 const r=kb.analyzeGrammarRegister(raw);a.ok(r.turns[0].sentences.every(s=>s.status==='matched'&&s.alternatives.length===0));a.equal(r.turns[0].sentences[0].form.questionMarked,true);a.equal(r.turns[0].sentences[1].form.questionMarked,true);a.equal(r.turns[0].sentences[3].form.register,'honorific-form');a.equal(r.turns[0].sentences[4].form.register,'humble-form');
 a.equal(r.turns[1].sentences[0].status,'unrecognized');a.equal(r.turns[1].sentences[1].status,'unrecognized');a.equal(r.turns[3].sentences[0].status,'quarantined');a.equal(r.turns[5].sentences[0].form.register,'polite');
 a.throws(()=>kb.analyzeGrammarRegister(source('学生です。'.repeat(65))),/budget/);a.throws(()=>kb.analyzeGrammarRegister(source('\ud800')));
});
