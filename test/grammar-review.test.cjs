'use strict';
// Independently authored N5-sized examples. Unmatched does not mean incorrect.
const test=require('node:test'),assert=require('node:assert/strict'),kb=require('../src/bridge.cjs');
const reviewed=[
 ['私は医者です。','identity','は','topic-particle'],
 ['友達も学生です。','identity','も','additive-particle'],
 ['ここは図書館です。','identity','ここ','topic-nominal'],
 ['これは私の自転車です。','nominal-link','の','noun-link-particle'],
 ['駅はあそこです。','location-identification','あそこ','location-word'],
 ['そこは病院です。','identity','そこ','topic-nominal'],
 ['学校へ行きましたか。','destination','へ','destination-particle'],
 ['大学に行きません。','destination','行きません','motion-verb'],
 ['図書館で本を読みました。','action-location','で','action-location-particle'],
 ['私は水を飲みませんでした。','direct-object','飲みませんでした','transitive-verb'],
 ['お茶を飲みません。','direct-object','を','object-particle'],
 ['これは小さい犬です。','i-adjective-noun','小さい','i-adjective'],
 ['これは新しい時計です。','i-adjective-noun','新しい','i-adjective'],
 ['これは静かな公園です。','na-adjective-noun','な','adnominal-na'],
 ['これはきれいな花でした。','na-adjective-noun','でした','copula'],
 ['公園に猫がいます。','existence-animate','猫','existing-nominal'],
 ['学校に机がありません。','existence-inanimate','ありません','existence-verb'],
 ['公園に犬がいましたか。','existence-animate','か','question-particle'],
 ['家に電話があります。','existence-inanimate','電話','existing-nominal'],
 ['私は学生じゃありませんでした。','identity','じゃありませんでした','copula'],
 ['あれは病院ではないです。','identity','ではないです','copula'],
 ['これは私の本でした。','nominal-link','本','noun'],
 ['学校で本を読みます。','action-location','本','object-nominal'],
 ['私は学校へ帰ります。','destination','帰ります','motion-verb'],
 ['これも私の時計です。','nominal-link','も','additive-particle'],
 ['駅はどこですか？','location-question','どこ','location-word'],
 ['私は学生ではありませんか。','identity','か','question-particle']
];
const negatives=['これは高い時計です。','はしを食べます。','駅はどこです。','学校を行きます。','図書館に本を読みます。',
 '公園に犬があります。','公園に机がいます。','これは静かなです。','私は学生ですから。','バスで大学へ行きます。',
 '田中さんは医者ですか。','私は、学生です。','学校に行きますよ。','私は水を飲みますと書きます。'];
function spans(text,row){
 assert.equal(text.slice(row.span.utf16Start,row.span.utf16End),[...text].slice(row.span.codePointStart,row.span.codePointEnd).join(''));
 let end=row.span.utf16Start;
 for(const x of row.frame?.roles??[]){
  assert.ok(x.span.utf16Start>=end);assert.ok(x.span.utf16End<=row.span.utf16End);
  assert.equal(text.slice(x.span.utf16Start,x.span.utf16End),x.surface);
  assert.equal([...text].slice(x.span.codePointStart,x.span.codePointEnd).join(''),x.surface);
  end=x.span.utf16End;
 }
}
test('0.9.2 reviewed everyday grammar corpus: precise roles, spans, abstentions, no credit',()=>{
 for(const [text,frame,surface,role] of reviewed){
  const before=kb.contextRequest(text,[]);
  const rows=kb.analyzeGrammar(text).sentences;
  assert.equal(rows.length,1,text);assert.equal(rows[0].frame?.id,frame,text);
  assert.ok(rows[0].frame.roles.some(x=>x.surface===surface&&x.role===role),text);
  spans(text,rows[0]);assert.deepEqual(kb.contextRequest(text,[]),before);assert.deepEqual(before.conceptIds,[]);
 }
 for(const text of negatives){const rows=kb.analyzeGrammar(text).sentences;assert.ok(rows.every(x=>x.status!=='matched'&&x.frame===null),text);}
});
test('0.9.2 typography and width variants cannot expose quoted clauses, but recover after balance',()=>{
 const pairs=[['｢','｣'],['‘','’'],['〝','〞'],['〝','〟'],['«','»'],['‹','›'],['〖','〗'],['〘','〙'],['〚','〛'],
  ['［','］'],['｛','｝'],['＜','＞'],['｟','｠'],["'","'"],['＂','＂'],['＇','＇']];
 for(const [l,r] of pairs)for(const [phrase,frame] of reviewed){
  const t='𠮷。'+l+'例。'+phrase+'\n終'+r+'。'+phrase,rows=kb.analyzeGrammar(t).sentences;
  assert.equal(rows.filter(x=>x.status==='matched').length,1,t);
  assert.equal(rows.at(-1).frame?.id,frame,t);
  for(const row of rows)spans(t,row);
  const unclosed=l+'例。'+phrase+'\n'+phrase;
  assert.ok(kb.analyzeGrammar(unclosed).sentences.every(row=>row.status!=='matched'),unclosed);
 }
});
test('0.9.2 escaped symmetric quotes, nested width variants and malformed scopes remain conservative',()=>{
 const phrase='私は学生です。',after='駅はどこですか。';
 for(const quote of ['"',"'","＂","＇"]){
  for(const count of [1,3,5]){
   const t=quote+'例'+'\\'.repeat(count)+quote+'。'+phrase+'終'+quote+'。'+after;
   const rows=kb.analyzeGrammar(t).sentences;
   assert.equal(rows.filter(x=>x.status==='matched').length,1,t);
   assert.equal(rows.at(-1).frame?.id,'location-question',t);
  }
  for(const count of [2,4]){
   const t=quote+'例'+'\\'.repeat(count)+quote+'。'+after;
   assert.equal(kb.analyzeGrammar(t).sentences.at(-1).frame?.id,'location-question',t);
  }
 }
 for(const t of ['［例。｢説明。'+phrase+'終｣］。'+after,'“例。‘説明。'+phrase+'終’”。'+after]){
  const rows=kb.analyzeGrammar(t).sentences;assert.equal(rows.filter(x=>x.status==='matched').length,1,t);
  assert.equal(rows.at(-1).frame?.id,'location-question',t);
 }
 for(const t of ['［例。'+phrase+'｝。'+after,'｢例。'+phrase,'〝例。'+phrase+'」'+after]){
  assert.ok(kb.analyzeGrammar(t).sentences.every(x=>x.status!=='matched'),t);
 }
});
