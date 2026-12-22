'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const authored=[
 ['これは新しいです。','i-adjective-predicate','新しい','i-adjective-predicate'],
 ['本はおもしろくないです。','i-adjective-predicate','おもしろくない','i-adjective-predicate'],
 ['犬は小さかったです。','i-adjective-predicate','小さかった','i-adjective-predicate'],
 ['これは新しくなかったです。','i-adjective-predicate','新しくなかった','i-adjective-predicate'],
 ['寒いです。','i-adjective-predicate','寒い','i-adjective-predicate'],
 ['公園は静かです。','na-adjective-predicate','静か','na-adjective-predicate'],
 ['公園は静かじゃありません。','na-adjective-predicate','じゃありません','copula'],
 ['きれいでした。','na-adjective-predicate','きれい','na-adjective-predicate'],
 ['本を読んでください。','te-request','読んで','te-verb'],
 ['お茶を飲んでください。','te-request','飲んで','te-verb'],
 ['待ってください。','te-request','ください','request-ending'],
 ['学校に行ってください。','te-request','に','destination-particle'],
 ['ここで休んでください。','te-request','で','action-location-particle'],
 ['本を読んでもいいですか。','te-permission','もいいです','permission-ending'],
 ['ここで話してもいいですか。','te-permission','か','question-particle'],
 ['図書館で本を読んでもいいです。','te-permission','本','object-nominal'],
 ['ここで食べてはいけません。','te-prohibition','はいけません','prohibition-ending'],
 ['公園で走ってはいけません。','te-prohibition','走って','te-verb'],
 ['図書館で話してはいけません。','te-prohibition','図書館','place'],
 ['食べています。','te-iru','食べて','te-verb'],
 ['学校で勉強しています。','te-iru','勉強して','te-verb'],
 ['本を読んでいます。','te-iru','います','te-iru-ending'],
 ['今 本を読んでいます。','te-iru','今','time-word'],
 ['私は今本を読んでいます。','te-iru','は','topic-particle'],
 ['水を飲んでいませんでした。','te-iru','いませんでした','te-iru-ending'],
 ['本を読んでいませんでしたか。','te-iru','か','question-particle'],
 ['ここで食べていませんでした。','te-iru','食べて','te-verb']
];
const negative=['これは高いです。','よくないです。','本を読んでくださいか。','これは新しいでした。',
 '公園は静かなです。','本を読んででした。','本を読んでいますよ。','本を読みますください。',
 'はしを食べています。','駅を行ってください。','学校で猫がいます。','今、食べています。',
 '私は学生ですから。','田中さんは元気です。','学校に行ってもいいですかね。','私は読むいます。',
 '「例。食べています。終」','｢例。本を読んでください。｣','本を読んでくださいと書きます。','学校に勉強しています。'];
function verify(text,row){
 const cp=[...text];
 assert.equal(text.slice(row.span.utf16Start,row.span.utf16End),cp.slice(row.span.codePointStart,row.span.codePointEnd).join(''));
 let at=row.span.utf16Start;
 for(const role of row.frame?.roles??[]){
  assert.match(text.slice(at,role.span.utf16Start),/^[ \t　]*$/u);
  assert.equal(text.slice(role.span.utf16Start,role.span.utf16End),role.surface);
  assert.equal(cp.slice(role.span.codePointStart,role.span.codePointEnd).join(''),role.surface);
  at=role.span.utf16End;
 }
 if(row.frame)assert.equal(at,row.span.utf16End);
}
test('0.10 v2: 27 original complete clauses, exact role and span, opt-in and no credit',async()=>{
 const esm=await import('../index.js');
 assert.equal(esm.GRAMMAR_SCHEMA_VERSION,'1.0.0');assert.equal(esm.GRAMMAR_V2_SCHEMA_VERSION,'2.0.0');assert.equal(esm.analyzeGrammarV2,kb.analyzeGrammarV2);
 for(const [text,frame,surface,role] of authored){
  const before=kb.contextRequest(text,[]),r=kb.analyzeGrammarV2(text);
  assert.equal(r.schemaVersion,'2.0.0');assert.equal(r.sentences.length,1,text);assert.equal(r.sentences[0].frame?.id,frame,text);
  assert.ok(r.sentences[0].frame.roles.some(x=>x.surface===surface&&x.role===role),text);
  verify(text,r.sentences[0]);assert.deepEqual(kb.contextRequest(text,[]),before);assert.deepEqual(before.conceptIds,[]);
  assert.equal(kb.analyzeGrammar(text).schemaVersion,'1.0.0');assert.notEqual(kb.analyzeGrammar(text).sentences[0]?.frame?.id,frame,text);
 }
});
test('0.10 v2: intentional abstentions, quoted clauses and exact suffix boundary',()=>{
 for(const t of negative)assert.ok(kb.analyzeGrammarV2(t).sentences.every(x=>x.status!=='matched'&&x.frame===null),t);
 for(const [text,frame] of authored)for(const [l,r] of [['「','」'],['｢','｣'],['［','］'],['"','"']]){
  const t='𠮷。'+l+'例。'+text+'終'+r+'。'+text,rows=kb.analyzeGrammarV2(t).sentences;
  assert.equal(rows.filter(x=>x.status==='matched').length,1,t);assert.equal(rows.at(-1).frame?.id,frame,t);
  for(const row of rows)verify(t,row);
 }
});
test('0.10 v2: v1 matched frames remain unchanged, limits and fused/spaced boundaries agree',()=>{
 const legacy=['駅はどこですか。','これは私の自転車です。','図書館で本を読みます。','学校に行きました。','これは新しい時計です。','学校に机があります。','公園に猫がいます。','私は学生でした。','私は水を飲みません。','駅はここです。','これはきれいな花です。'];
 for(const text of legacy){const a=kb.analyzeGrammar(text),b=kb.analyzeGrammarV2(text);assert.deepEqual(b.sentences,a.sentences,text);assert.ok(a.sentences[0].frame,text);}
 for(const [a,b] of [['食べています。','食べて います。'],['学校で勉強しています。','学校で 勉強して います。'],['本を読んではいけませんか。','本を読んで はいけません か。']]){
  const x=kb.analyzeGrammarV2(a).sentences[0],y=kb.analyzeGrammarV2(b).sentences[0];assert.ok(x.frame&&y.frame);assert.deepEqual(x.frame.roles.map(r=>[r.role,r.surface]),y.frame.roles.map(r=>[r.role,r.surface]));verify(a,x);verify(b,y);
 }
 assert.throws(()=>kb.analyzeGrammarV2('あ'.repeat(4001)),TypeError);assert.throws(()=>kb.analyzeGrammarV2('\ud800'),TypeError);
 assert.ok(kb.analyzeGrammarV2('食べています。'.repeat(444)).sentences.every(r=>r.frame?.id==='te-iru'));
});
