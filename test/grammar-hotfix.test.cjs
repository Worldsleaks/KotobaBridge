'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const positives=[
 ['よくないです。','i-adjective-predicate','よくない','i-adjective-predicate'],
 ['今日はよかったです。','i-adjective-predicate','よかった','i-adjective-predicate'],
 ['これはよくなかったです。','i-adjective-predicate','よくなかった','i-adjective-predicate'],
 ['良くないですか。','i-adjective-predicate','良くない','i-adjective-predicate'],
 ['私は本を読んでもいいですか。','te-permission','私','topic-nominal'],
 ['私は学校に行ってもいいですか。','te-permission','に','destination-particle'],
 ['学生はここで食べてはいけません。','te-prohibition','食べて','te-verb'],
 ['私は今学校に行っています。','te-iru','今','time-word'],
 ['駅へ来ています。','te-iru','へ','destination-particle'],
 ['家に帰っていませんでした。','te-iru','いませんでした','te-iru-ending'],
 ['学校に 行って います か。','te-iru','か','question-particle'],
 ['友達も図書館で本を読んでもいいですか。','te-permission','も','additive-particle'],
 ['学生は公園で走ってはいけません。','te-prohibition','走って','te-verb'],
 ['家に帰っていましたか。','te-iru','帰って','te-verb']
];
const negative=['高いです。','やさしくないです。','はしです。','私は本を読んでください。','本を読んでくださいか。','私は学校を行っています。','学校に勉強しています。','ここで行ってください。','駅へ来ていますよ。','よかったでした。','私はいいでした。','学生はここで食べてはいけませんから。','私は学校に行っていますと書きます。','学校に行って、食べています。'];
function spans(text,row){
 assert.equal(text.slice(row.span.utf16Start,row.span.utf16End),[...text].slice(row.span.codePointStart,row.span.codePointEnd).join(''));
 let at=row.span.utf16Start;for(const role of row.frame?.roles??[]){
  assert.match(text.slice(at,role.span.utf16Start),/^[ \t　]*$/u);assert.equal(text.slice(role.span.utf16Start,role.span.utf16End),role.surface);
  assert.equal([...text].slice(role.span.codePointStart,role.span.codePointEnd).join(''),role.surface);at=role.span.utf16End;
 }if(row.frame)assert.equal(at,row.span.utf16End);
}
test('0.10.1: reviewed alias equivalence and natural same-frame topic/destination variants retain exact spans',()=>{
 for(const [text,frame,surface,role] of positives){const r=kb.analyzeGrammarV2(text);assert.equal(r.sentences.length,1,text);assert.equal(r.sentences[0].frame?.id,frame,text);assert.ok(r.sentences[0].frame.roles.some(x=>x.surface===surface&&x.role===role),text);spans(text,r.sentences[0]);assert.equal(kb.analyzeGrammar(text).sentences[0].frame,null,text);assert.deepEqual(kb.contextRequest(text,[]).conceptIds,[]);}
 for(const text of ['よくないです。','よかったです。','よくなかったです。']){const m=kb.analyzeRich(text).matches[0];assert.equal(m.status,'ambiguous');assert.equal(m.candidates.length,2);assert.ok(m.candidates.every(x=>x.id==='kb.lex.ii'));}
 for(const text of negative)assert.ok(kb.analyzeGrammarV2(text).sentences.every(x=>x.frame===null),text);
});
test('0.10.1: quote scope and offset stress, no new v1 recognition',()=>{
 for(const [text,frame] of positives)for(const [open,close] of [['「','」'],['｢','｣'],['〝','〟'],['［','］'],['"','"'],['“','”']]){
  const t='𠮷。'+open+'例。'+text+'終'+close+'。'+text;const v2=kb.analyzeGrammarV2(t).sentences;
  assert.equal(v2.filter(x=>x.frame!==null).length,1,t);assert.equal(v2.at(-1).frame.id,frame,t);v2.forEach(r=>spans(t,r));assert.ok(kb.analyzeGrammar(t).sentences.every(x=>x.frame===null),t);
 }
 const phrase='よくなかったです。',t=phrase.repeat(Math.floor(4000/phrase.length));assert.ok(kb.analyzeGrammarV2(t).sentences.every(r=>r.frame?.id==='i-adjective-predicate'));
});
