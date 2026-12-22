'use strict';
// Exact authored semantic annotations; no inferred real-world truth, tense
// anchoring, subject or free-form interpretation. Reuse syntax quarantine.
const {snapshotPassage}=require('./passage.cjs'),{analyzeCompoundSyntax,SYNTAX_LIMITS}=require('./compound-syntax.cjs');
const SEMANTIC_LIMITS=SYNTAX_LIMITS,inventory=new Map();
const p=(prefix,predicate,tense,polarity='affirmative',modality='unmarked',cue=null)=>({prefix,predicate,tense,polarity,modality,cue});
function add(relation,left,link,right,comma=true){
 for(const separator of comma?['','、']:['']){
  const surface=left.prefix+left.predicate+link+separator+right.prefix+right.predicate;
  if(inventory.has(surface))throw Error('Duplicate semantic example');
  for(const x of [left,right]){
   if((x.modality==='unmarked'&&x.polarity==='affirmative')!==(x.cue===null)||x.cue!==null&&!x.predicate.endsWith(x.cue))throw Error('Invalid scoped cue '+x.predicate);
   if(x.polarity==='negative'&&!['unmarked','permission','possibility'].includes(x.modality))throw Error('Unsupported modal negation scope '+x.predicate);
  }
  inventory.set(surface,Object.freeze({surface,relation,left:Object.freeze(left),link,separator,right:Object.freeze(right)}));
 }
}
const n=(prefix,predicate,tense,cue)=>p(prefix,predicate,tense,'negative','unmarked',cue);
const m=(prefix,predicate,tense,modality,cue)=>p(prefix,predicate,tense,'affirmative',modality,cue);
add('reason',n('時間が','ない','nonpast','ない'),'から',p('','急ぎます','nonpast'));
add('reason',n('雨が','降らなかった','past','なかった'),'ので',p('','出かけました','past'));
add('reason',p('雨が','降っている','nonpast'),'ので',n('','出かけません','nonpast','ません'));
add('reason',p('電車が','遅れた','past'),'ので',p('','遅刻しました','past'));
add('reason',n('お金が','ありません','nonpast','ありません'),'から',n('','買いません','nonpast','ません'));
add('reason',p('明日は','休みだ','nonpast'),'から',m('遅くまで','寝てもいいです','nonpast','permission','てもいいです'));
add('reason',p('ここは','病院だ','nonpast'),'から',m('大きな声で','話してはいけません','nonpast','prohibition','てはいけません'));
add('reason',p('明日は','試験だ','nonpast'),'から',m('','勉強しなければなりません','nonpast','obligation','なければなりません'));
add('reason',p('日本語が','好きだ','nonpast'),'から',m('日本へ','行きたいです','nonpast','desire','たいです'));
add('condition',p('雨が','降ったら','conditional'),'',p('家に','います','nonpast'));
add('condition',n('雨が','降らなかったら','conditional','なかったら'),'',p('公園に','行きます','nonpast'));
add('condition',p('時間が','あったら','conditional'),'',m('本を','読みたいです','nonpast','desire','たいです'));
add('condition',p('このボタンを','押す','nonpast'),'と',p('ドアが','開きます','nonpast'));
add('contrast',p('','高いです','nonpast'),'が',n('','買いません','nonpast','ません'));
add('contrast',n('','忙しくない','nonpast','ない'),'けれど',n('','行きません','nonpast','ません'));
add('contrast',p('昨日は','寒かった','past'),'けれど',p('今日は','暖かいです','nonpast'));
add('simultaneous',p('音楽を','聞き','dependent'),'ながら',p('','勉強します','nonpast'));
add('before',p('学校に','行く','nonpast'),'前に',p('朝ご飯を','食べました','past'));
add('after',p('宿題を','した','past'),'後で',p('テレビを','見ました','past'));
add('after',p('手を','洗っ','dependent'),'てから',p('ご飯を','食べます','nonpast'));
add('sequence',p('本を','読ん','dependent'),'で',p('','寝ました','past'));
add('noun-modification',p('昨日','買った','past'),'',p('本を','読みます','nonpast'),false);
add('noun-modification',n('昨日は','来なかった','past','なかった'),'',p('人が今日は','来ました','past'),false);
add('noun-modification',p('明日','来る','nonpast'),'',p('人は田中さん','です','nonpast'),false);
// Distinguish inability to assert, permission not to perform an action,
// and prohibition of a positive action. No productive negative conversion.
add('reason',p('明日は','休みだ','nonpast'),'から',p('早く','起きなくてもいいです','nonpast','negative','permission','なくてもいいです'));
add('reason',p('まだ時間が','ある','nonpast'),'ので',p('','急がなくてもいいです','nonpast','negative','permission','なくてもいいです'));
add('reason',p('空が','曇っている','nonpast'),'ので',m('明日は雨が','降るかもしれません','nonpast','possibility','かもしれません'));
add('reason',p('電車が','遅れている','nonpast'),'ので',p('','間に合わないかもしれません','nonpast','negative','possibility','ないかもしれません'));
add('reason',p('明日','早い','nonpast'),'ので',m('早く','寝ないといけません','nonpast','obligation','ないといけません'));
add('contrast',p('昨日は','忙しかった','past'),'けれど',n('今日は','忙しくありません','nonpast','ありません'));
add('condition',p('天気が','よかったら','conditional'),'',m('','散歩したいです','nonpast','desire','たいです'));
add('condition',n('時間が','なかったら','conditional','なかったら'),'',n('本を','読みません','nonpast','ません'));
add('noun-modification',n('まだ','読んでいない','nonpast','いない'),'',p('本を','買いました','past'),false);
const limitations=[
 'Only exact authored compound examples: predicate-local polarity, surface tense and explicit modality; not a general semantic parser.',
 'Nonpast, past, dependent and conditional are form labels, not absolute occurrence times or truth assertions. Conditional and modifying predicates do not entail actual events.',
 'Prohibition and obligation are modal labels rather than negation of the embedded lexical action; cue spans are reviewed surface suffixes, not compositional proofs.',
 'No inferred speaker intent, translation, real-world truth, automatic credit or learning handoff. Unsupported or quarantined text remains uninterpreted.'
];
function analyzeSemanticScope(raw){
 const source=snapshotPassage(raw),syntax=analyzeCompoundSyntax(source);
 const turns=syntax.turns.map((t,ti)=>{
  const text=source.turns[ti].text,cp=new Uint32Array(text.length+1);let at=0,n=0;
  for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
  const span=(a,b)=>({utf16Start:a,utf16End:b,codePointStart:cp[a],codePointEnd:cp[b]});
  return {turnIndex:ti,sentences:t.sentences.map(s=>{
   const start=s.span.utf16Start,end=s.span.utf16End;
   // A marked question requests/queries an interpretation rather than
   // asserting the modal relation. Abstain instead of assigning force.
   const trailing=/^[ \t\u3000。！？!?]*/u.exec(text.slice(end))[0],question=/[?？]/u.test(trailing);
   const e=s.status==='quarantined'||question?null:inventory.get(text.slice(start,end));
   if(!e)return {span:s.span,status:s.status==='quarantined'?'quarantined':'unrecognized',relation:null,predicates:[]};
   const leftEnd=start+e.left.prefix.length+e.left.predicate.length,rightStart=leftEnd+e.link.length+e.separator.length;
   const annotate=(x,segmentStart,segmentEnd,role)=>{
    const a=segmentStart+x.prefix.length,b=a+x.predicate.length;
    return {role,region:span(segmentStart,segmentEnd),predicate:span(a,b),tense:x.tense,polarity:x.polarity,modality:x.modality,cue:x.cue===null?null:span(b-x.cue.length,b)};
   };
   return {span:s.span,status:'matched',relation:e.relation,predicates:[annotate(e.left,start,leftEnd,'dependent-or-first'),annotate(e.right,rightStart,end,'matrix-or-second')]};
  })};
 });
 const result={schemaVersion:'1.0.0',kind:'editorial-semantic-scope-review',turns,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>SEMANTIC_LIMITS.outputBytes)throw new RangeError('Semantic output budget exceeded');
 return result;
}
module.exports={SEMANTIC_LIMITS,analyzeSemanticScope,semanticInventory:()=>[...inventory.values()].map(e=>({...e,left:{...e.left},right:{...e.right}}))};
