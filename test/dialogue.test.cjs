'use strict';
const test=require('node:test'),a=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const one=text=>kb.analyzeDialogue([{speaker:'a',text}]).turns[0].sentences;
const cases=[['私は学生ですが、友達は医者です。','contrast-marker',['identity','identity']],['公園は静かですが、学校は大きいです。','contrast-marker',['na-adjective-predicate','i-adjective-predicate']],['本を読みますから、図書館へ行きます。','reason-marker',['direct-object','destination']],['本を読んで、学校に行きます。','te-link',['te-dependent','destination']],['学校へ行って、家に帰ります。','te-link',['te-dependent','destination']],['ここで休んで、本を読みます。','te-link',['te-dependent','direct-object']],['図書館で本を読みます、そして学校に行きます。','additive-marker',['action-location','destination']],['本を読みます、それから家に帰ります。','sequence-marker',['direct-object','destination']],['学校へ行きます、でも本を読みません。','contrast-discourse-marker',['destination','direct-object']],['待って、学校に行きます。','te-link',['te-dependent','destination']]];
function exact(text,s,surface){a.equal(text.slice(s.utf16Start,s.utf16End),[...text].slice(s.codePointStart,s.codePointEnd).join(''));if(surface!==undefined)a.equal(text.slice(s.utf16Start,s.utf16End),surface);}
function verify(text,row){exact(text,row.span);const units=[...row.clauses,...(row.connector?[row.connector]:[])].sort((a,b)=>a.span.utf16Start-b.span.utf16Start);let at=row.span.utf16Start;for(const u of units){a.match(text.slice(at,u.span.utf16Start),/^[ \t　]*$/u);exact(text,u.span,u.surface);a.ok(u.span.utf16End>u.span.utf16Start);at=u.span.utf16End;if(u.frame){let p=u.span.utf16Start;for(const role of u.frame.roles){a.match(text.slice(p,role.span.utf16Start),/^[ \t　]*$/u);exact(text,role.span,role.surface);p=role.span.utf16End;}a.equal(p,u.span.utf16End);}}if(units.length)a.equal(at,row.span.utf16End);}
test('0.11: ten reviewed two-clause combinations, exact UTF-16/code-point spans, separate API',async()=>{
 const esm=await import('../index.js');a.equal(esm.analyzeDialogue,kb.analyzeDialogue);a.equal(kb.DIALOGUE_SCHEMA_VERSION,'1.0.0');a.equal(kb.analyzeDependent,undefined);
 for(const [text,kind,ids] of cases){const rows=one(text);a.equal(rows.length,1,text);a.equal(rows[0].status,'compound',text);a.equal(rows[0].connector.kind,kind,text);a.deepEqual(rows[0].clauses.map(c=>c.frame.id),ids,text);verify(text,rows[0]);a.equal(kb.analyzeGrammarV2(text).sentences[0].frame,null,text);a.deepEqual(kb.contextRequest(text,[]).conceptIds,[]);}
 for(const [marker,kind] of [['そして','additive-marker'],['それから','sequence-marker'],['でも','contrast-discourse-marker']]){const text='本を読みます。'+marker+'、学校に行きます。',rows=one(text);a.equal(rows[0].status,'simple');a.equal(rows[1].status,'linked');a.equal(rows[1].connector.kind,kind);rows.forEach(r=>verify(text,r));a.equal(one(marker+'、学校に行きます。')[0].status,'unrecognized');}
});
test('0.11: explicit adjacent exchange markers, not semantic correctness',()=>{
 const input=[{speaker:'a',text:'駅はどこですか。'},{speaker:'b',text:'駅はあそこです。'},{speaker:'b',text:'学生ですか。'},{speaker:'a',text:'はい、学生です。'},{speaker:'a',text:'医者ですか。'},{speaker:'b',text:'いいえ。'}];
 const r=kb.analyzeDialogue(input);a.deepEqual(r.exchanges.map(x=>[x.questionTurn,x.replyTurn,x.kind]),[[0,1,'location-topic-reply'],[2,3,'explicit-reply-marker'],[4,5,'explicit-reply-marker']]);
 for(const [i,t] of r.turns.entries()){a.equal(t.text,input[i].text);t.sentences.forEach(s=>verify(t.text,s));}
 for(const [q,reply,speaker] of [['駅はどこですか。','学校はあそこです。','b'],['駅はどこですか。','駅はあそこです？','b'],['駅はどこですか。','はい。','b'],['学生ですか。','はい？','b'],['学生ですか。','はい、学生です？','b'],['学生ですか。','はい。','a'],['学生ですか。ありがとう。','はい。','b'],['学生です。','はい。','b']])a.deepEqual(kb.analyzeDialogue([{speaker:'a',text:q},{speaker,text:reply}]).exchanges,[],q+reply);
});
test('0.11: no partial recognition inside scope or unsupported multi-clause sentences',()=>{
 for(const text of ['学校を行って、本を読みます。','はしを食べて、学校へ行きます。','本を読んで、学校に行って、家に帰ります。','本を読みますか、学校に行きます。','本を読みますから、未知の文。','「例。本を読んで、学校に行きます。」','はい、未知の文。','そして、学校に行きます。','学生です？そして、学校に行きます。','ありがとう。そして、学校に行きます。'])a.ok(one(text).every(r=>!['compound','linked','reply'].includes(r.status)),text);
 for(const [text] of cases)for(const [l,r] of [['「','」'],['｢','｣'],['〝','〟'],['［','］'],['"','"']]){const full='𠮷。'+l+'例。'+text+'終'+r+'。'+text,units=one(full);a.equal(units.filter(u=>u.status==='compound').length,1,full);units.forEach(u=>verify(full,u));}
});
test('0.11: bounded strict data records, no getters, mutation or leaked partial state',()=>{
 const good={speaker:'a',text:'学生です。'},badGetter={speaker:'a'};let read=0;Object.defineProperty(badGetter,'text',{enumerable:true,get(){read++;return '学生です。';}});
 for(const x of [[],Array(1),Array(33).fill(good),[badGetter],[{...good,history:[]}],[{...good,speaker:'a\n'}],[{...good,text:'\ud800'}],[{...good,text:'あ'.repeat(1001)}],Array(5).fill({...good,text:'本'.repeat(1000)}),[{...good,text:'　'}]])a.throws(()=>kb.analyzeDialogue(x));a.equal(read,0);
 const t={speaker:'a',text:'学生です。'},r=kb.analyzeDialogue([t]);r.turns[0].sentences[0].clauses[0].frame.roles[0].surface='changed';a.equal(kb.analyzeDialogue([t]).turns[0].sentences[0].clauses[0].frame.roles[0].surface,'学生');a.deepEqual(t,{speaker:'a',text:'学生です。'});
 const phrase='本を読んで、学校に行きます。',text=phrase.repeat(Math.floor(1000/phrase.length));a.ok(kb.analyzeDialogue(Array(4).fill({speaker:'a',text})).turns.every(t=>t.sentences.every(r=>r.status==='compound')));
});
test('0.11.1: request endings cannot become independent assertions by attaching conjunctions',()=>{
 for(const t of ['本を読んでくださいから、学校に行きます。','本を読んでくださいが、学校に行きます。','本を読んでください、そして学校に行きます。','本を読んでください。そして、学校に行きます。','はい、本を読んでください。'])
  a.ok(one(t).every(s=>!['compound','linked','reply'].includes(s.status)),t);
 // Statement + request is not the same as a malformed request suffix.
 const positive=one('本を読みますから、待ってください。');
 a.equal(positive[0].status,'compound');a.equal(positive[0].clauses[1].frame.id,'te-request');
 a.equal(kb.analyzeGrammarV2('本を読んでください。').sentences[0].frame.id,'te-request');
});
test('0.11.1: punctuation runs cannot manufacture reply or discourse assertions',()=>{
 for(const punctuation of ['?','？','!?','！？','。？','！ ？','。\r\n？','！　？','？！','!?。']){
  for(const marker of ['はい','いいえ','はい、学生です','いいえ、学生です']){
   a.ok(one(marker+punctuation).every(s=>s.status!=='reply'),marker+punctuation);
   a.deepEqual(kb.analyzeDialogue([{speaker:'a',text:'学生ですか。'},{speaker:'b',text:marker+punctuation}]).exchanges,[]);
  }
  for(const marker of ['そして','それから','でも'])a.ok(one('学生です'+punctuation+marker+'、学校に行きます。').every(s=>s.status!=='linked'),punctuation);
  a.deepEqual(kb.analyzeDialogue([{speaker:'a',text:'駅はどこですか。'},{speaker:'b',text:'駅はあそこです'+punctuation}]).exchanges,[]);
 }
 for(const punctuation of ['。','！','!','。\n','。　'])a.equal(one('学生です'+punctuation+'そして、学校に行きます。')[1].status,'linked');
});
test('0.11.1: a location exchange requires matching literal topic は, not additive も',()=>{
 for(const [q,r] of [['駅はどこですか。','駅もあそこです。'],['駅もどこですか。','駅はあそこです。'],['駅もどこですか。','駅もあそこです。']])
  a.deepEqual(kb.analyzeDialogue([{speaker:'a',text:q},{speaker:'b',text:r}]).exchanges,[]);
 a.equal(kb.analyzeDialogue([{speaker:'a',text:'駅 は どこですか。'},{speaker:'b',text:'駅はあそこです。'}]).exchanges.length,1);
});
test('0.11.1: package self-reference resolves identical APIs for CJS, ESM and default import',async()=>{
 const esm=await import('@worldsleaks/kotobabridge'),cjs=require('@worldsleaks/kotobabridge');
 a.equal(esm.default,cjs);a.deepEqual(Object.keys(esm).filter(k=>k!=='default').sort(),Object.keys(cjs).sort());
 for(const key of Object.keys(cjs))a.equal(esm[key],cjs[key],key);
 for(const key of ['dialogue-schema','grammar-schema','grammar-v2-schema','context-schema','practice-handoff-schema']){
  const schema=require('@worldsleaks/kotobabridge/'+key);a.equal(schema.$schema,'https://json-schema.org/draft/2020-12/schema');
 }
});
