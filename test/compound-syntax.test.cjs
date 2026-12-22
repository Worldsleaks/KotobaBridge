'use strict';
const t=require('node:test'),a=require('node:assert/strict'),kb=require('@worldsleaks/kotobabridge'),{syntaxInventory}=require('../src/compound-syntax.cjs'),{spawnSync}=require('node:child_process');
const source=(...texts)=>({schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:texts.map((text,i)=>({id:'t'+i,speaker:'s'+i,text}))});
const slice=(text,s)=>s===null?'':text.slice(s.utf16Start,s.utf16End);
t('0.22 all authored structures exactly partition original regions and preserve UTF-16/code-point indices',async()=>{
 const rows=syntaxInventory();a.equal(rows.length,74);a.equal(new Set(rows.map(r=>r.relation)).size,8);
 for(const x of rows){const text='𠮷。　'+x.surface+'。',s=kb.analyzeCompoundSyntax(source(text)).turns[0].sentences[1];a.equal(s.status,'matched',x.surface);a.equal(s.structure.kind,x.kind);a.equal(s.structure.relation,x.relation);a.equal(slice(text,s.span),x.surface);
 for(const key of ['left','marker','separator','right']){const q=s.structure[key];a.equal(slice(text,q),x[key]);if(q){a.equal(q.utf16Start-q.codePointStart,1);a.equal(q.utf16End-q.codePointEnd,1);}}
 a.equal(['left','marker','separator','right'].map(k=>slice(text,s.structure[k])).join(''),x.surface);
 }
 const raw=source(rows[0].surface),esm=await import('@worldsleaks/kotobabridge');a.equal(esm.analyzeCompoundSyntax,kb.analyzeCompoundSyntax);a.equal(esm.default.analyzeCompoundSyntax,kb.analyzeCompoundSyntax);
 const wire=spawnSync(process.execPath,['scripts/editorial.cjs','--passage-syntax','--stdin'],{input:JSON.stringify(raw),encoding:'utf8'});a.equal(wire.status,0,wire.stderr);a.deepEqual(JSON.parse(wire.stdout),kb.analyzeCompoundSyntax(raw));
});
t('0.22 isolated particles, unfamiliar nested patterns and quoted cross-turn scope abstain',()=>{
 for(const s of ['駅から家まで','先生が来ます','日本語と英語','本を読んでいます','寒いから','もし雨が降ったら家にいます','昨日買った本を読みますもの','雨が降っているから家にいますが出かけます'])a.equal(kb.analyzeCompoundSyntax(source(s)).turns[0].sentences[0].status,'unrecognized',s);
 const full=syntaxInventory()[0].surface,r=kb.analyzeCompoundSyntax(source('「例。',full+'。','」',full));a.equal(r.turns[1].sentences[0].status,'quarantined');a.equal(r.turns[3].sentences[0].status,'matched');
 a.throws(()=>kb.analyzeCompoundSyntax(source('あ。'.repeat(65))),/budget/);a.throws(()=>kb.analyzeCompoundSyntax(source('\ud800')));a.equal(kb.analyzeCompoundSyntax(source('あ'.repeat(193))).turns[0].sentences[0].status,'quarantined');
});
