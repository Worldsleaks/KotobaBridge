'use strict';
// Exact editorial adjacent-context annotations, not open-ended coreference.
const {snapshotPassage}=require('./passage.cjs');
const {analyzeCompoundSyntax,SYNTAX_LIMITS}=require('./compound-syntax.cjs');
const inventory=new Map();
function add(left,right,relation,cue,candidates,exchange=false){
 const locate=(s,x)=>{
  const at=s.indexOf(x);if(at<0||s.lastIndexOf(x)!==at)throw Error('Nonunique discourse span: '+x);
  return [at,at+x.length];
 };
 const key=left+'\0'+right;
 if(inventory.has(key)||!candidates.length||candidates.length>2||new Set(candidates).size!==candidates.length)throw Error('Invalid discourse annotation');
 inventory.set(key,{relation,cue:locate(right,cue),candidates:candidates.map(x=>locate(left,x)),exchange});
}
add('雨が降っています','だから、家にいます','reason','だから',['雨が降っています']);
add('この店は高いです','でも、便利です','contrast','でも',['この店は高いです']);
add('駅に着きました','それから、切符を買いました','sequence','それから',['駅に着きました']);
add('昨日、本を買いました','その本を読みました','anaphoric-reference','その本',['本']);
add('昨日、田中さんに会いました','その人は先生です','anaphoric-reference','その人',['田中さん']);
add('昨日、田中さんと山田さんに会いました','その人は先生です','anaphoric-reference','その人',['田中さん','山田さん']);
add('私は図書館に行きました','そこで本を読みました','place-reference','そこで',['図書館']);
add('田中さんは学生ですか','はい、そうです','reply-affirmation','はい',['田中さんは学生ですか'],true);
add('田中さんは学生ですか','いいえ、違います','reply-denial','いいえ',['田中さんは学生ですか'],true);
add('田中さんはどこですか','図書館です','answer-fragment','図書館',['どこ'],true);
add('何を飲みましたか','お茶です','answer-fragment','お茶',['何'],true);
add('どこで昼ご飯を食べましたか','学校で食べました','omitted-object','食べました',['昼ご飯'],true);
// Contrasts: references explicitly repeated rather than resolved by guesswork.
add('昨日、田中さんと山田さんに会いました','田中さんは先生です','explicit-reference','田中さん',['田中さん']);
add('昨日、田中さんと山田さんに会いました','山田さんは先生です','explicit-reference','山田さん',['山田さん']);
add('赤い傘と青い傘を買いました','赤い傘を使いました','explicit-reference','赤い傘',['赤い傘']);
add('どこで晩ご飯を食べましたか','家で食べました','omitted-object','食べました',['晩ご飯'],true);
add('何時に起きましたか','七時です','answer-fragment','七時',['何時'],true);
add('今日は寒いです','だから、窓を閉めます','reason','だから',['今日は寒いです']);
const limitations=[
 'Only exact adjacent authored sentence pairs; same-speaker continuation and distinct-speaker question/reply are different reviewed contexts. No skipped utterances or free-form discourse resolution.',
 'A reviewed relation or antecedent candidate is editorial support, not a truth assertion, answer correctness, causal proof or exhaustively resolved reference. Ambiguous candidates are unordered.',
 'Spans are half-open offsets in the original turns; omitted words are never fabricated as text. No automatic translation, practice handoff, or learning credit.'
];
function analyzeDiscourseContext(raw){
 const source=snapshotPassage(raw),syntax=analyzeCompoundSyntax(source),pairs=[];
 const rows=syntax.turns.map((t,ti)=>{
  const text=source.turns[ti].text,cp=new Uint32Array(text.length+1);let at=0,n=0;
  for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
  return t.sentences.map((s,si)=>({turnIndex:ti,sentenceIndex:si,span:s.span,status:s.status,speaker:source.turns[ti].speaker,text,
    surface:text.slice(s.span.utf16Start,s.span.utf16End),spanAt:([a,b])=>({utf16Start:s.span.utf16Start+a,utf16End:s.span.utf16Start+b,codePointStart:cp[s.span.utf16Start+a],codePointEnd:cp[s.span.utf16Start+b]})}));
 });
 const locator=r=>({turnIndex:r.turnIndex,sentenceIndex:r.sentenceIndex,span:r.span});
 // Inspect the entire contiguous terminator run, not the first mark.
 // Never infer adjacency through orphan marks or an ignored prefix.
 const punctuation=text=>/^[ \t\u3000\r\n。！？!?]*/u.exec(text)[0].replace(/[ \t\u3000\r\n]/gu,'');
 const trailing=r=>punctuation(r.text.slice(r.span.utf16End));
 const cleanBoundary=(a,b,scope)=>{
  if(scope==='within-turn')return /^[ \t\u3000\r\n]*[。！？!?][ \t\u3000\r\n]*$/u.test(a.text.slice(a.span.utf16End,b.span.utf16Start));
  return /^[ \t\u3000\r\n。！？!?]*$/u.test(a.text.slice(a.span.utf16End))&&/^[ \t\u3000\r\n]*$/u.test(b.text.slice(0,b.span.utf16Start));
 };
 function pair(a,b){
  const scope=a.turnIndex===b.turnIndex?'within-turn':'between-turns',blank={from:locator(a),to:locator(b),scope,status:'unrecognized',relation:null,cue:null,candidates:[]};
  if(a.status==='quarantined'||b.status==='quarantined'||!cleanBoundary(a,b,scope)){pairs.push({...blank,status:'quarantined'});return;}
  const entry=inventory.get(a.surface+'\0'+b.surface),same=a.speaker===b.speaker;
  if(!entry||entry.exchange!==(scope==='between-turns'&&!same)||(!entry.exchange&&!same)||
     (entry.exchange?!['','。','？','?'].includes(trailing(a)):trailing(a)!=='。')||!['','。'].includes(trailing(b))){pairs.push(blank);return;}
  pairs.push({...blank,status:entry.candidates.length===2?'ambiguous':'reviewed',relation:entry.relation,cue:b.spanAt(entry.cue),candidates:entry.candidates.map(a.spanAt)});
 }
 for(let i=0;i<rows.length;i++){
  const r=rows[i];if(i>0&&rows[i-1].length&&r.length)pair(rows[i-1].at(-1),r[0]);
  for(let j=1;j<r.length;j++)pair(r[j-1],r[j]);
 }
 const result={schemaVersion:'1.0.0',kind:'editorial-discourse-context-review',pairs,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>SYNTAX_LIMITS.outputBytes)throw new RangeError('Discourse output budget exceeded');
 return result;
}
module.exports={analyzeDiscourseContext};
