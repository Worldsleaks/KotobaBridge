'use strict';
const {scanSentences}=require('./grammar.cjs');
const DIALOGUE_SCHEMA_VERSION='1.0.0',DIALOGUE_LIMITS=Object.freeze({turns:32,turnUtf16:1000,totalUtf16:4000,sentenceUtf16:160});
const whitespace=/[ \t\u3000]/u;
// A punctuation run belongs to the preceding unit until the next actual
// content. Do not treat !?, 。？ or whitespace-separated question punctuation
// as an affirmative/statement simply because the first delimiter was not ?.
function questionMarkAfter(text,end){
 while(end<text.length&&/[ \t\u3000\r\n。！？!?]/u.test(text[end])){
  if(text[end]==='?'||text[end]==='？')return true;
  end++;
 }
 return false;
}
const literalConnectors=[['から','reason-marker'],['が','contrast-marker']];
const discourseConnectors=[['そして','additive-marker'],['それから','sequence-marker'],['でも','contrast-discourse-marker']];
function exactRecord(raw,keys){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||![Object.prototype,null].includes(Object.getPrototypeOf(raw))||Reflect.ownKeys(raw).length!==keys.length)throw new TypeError('Expected dialogue turn data record');
 const result=Object.create(null);for(const key of keys){const d=Object.getOwnPropertyDescriptor(raw,key);if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected dialogue turn data properties');result[key]=d.value;}return result;
}
function snapshot(input,wellFormed){
 if(!Array.isArray(input)||input.length<1||input.length>DIALOGUE_LIMITS.turns||Reflect.ownKeys(input).length!==input.length+1)throw new TypeError('Expected 1–32 dense dialogue turns');
 const result=[];let total=0;
 for(let i=0;i<input.length;i++){
  const d=Object.getOwnPropertyDescriptor(input,String(i));if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected dense dialogue data');
  const {speaker,text}=exactRecord(d.value,['speaker','text']);
  if(typeof speaker!=='string'||speaker.length<1||speaker.length>24||/[^A-Za-z0-9_-]/u.test(speaker)||typeof text!=='string'||!text.trim()||text.length>DIALOGUE_LIMITS.turnUtf16||!wellFormed(text))throw new TypeError('Invalid dialogue speaker or text');
  total+=text.length;if(total>DIALOGUE_LIMITS.totalUtf16)throw new RangeError('Dialogue text budget exceeded');
  result.push({speaker,text});
 }
 return result;
}
function createDialogueAPI(grammar,version,wellFormed){
 function analyzeDialogue(input){
  const source=snapshot(input,wellFormed);
  const turns=source.map(({speaker,text})=>{
   const cp=new Uint32Array(text.length+1);let at=0,n=0;for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
   const span=(start,end)=>({utf16Start:start,utf16End:end,codePointStart:cp[start],codePointEnd:cp[end]});
   const trim=(start,end)=>{while(start<end&&whitespace.test(text[start]))start++;while(end>start&&whitespace.test(text[end-1]))end--;return [start,end];};
   function parse(start,end,dependent=false){
    [start,end]=trim(start,end);if(start===end)return null;
    const result=(dependent?grammar.analyzeDependent:grammar.analyzeGrammarV2)(text.slice(start,end)).sentences;
    if(result.length!==1||result[0].status!=='matched'||result[0].span.utf16Start!==0||result[0].span.utf16End!==end-start)return null;
    const frame=result[0].frame;
    return {span:span(start,end),frame:{id:frame.id,roles:frame.roles.map(r=>({...r,span:span(start+r.span.utf16Start,start+r.span.utf16End)}))}};
   }
   const original=grammar.analyzeGrammarV2(text).sentences,units=[];let idx=0;
   const question=c=>c.frame.roles.some(r=>r.role==='question-particle');
   const statement=c=>!question(c)&&c.frame.id!=='te-request';
   function connector(kind,start,end){return {kind,surface:text.slice(start,end),span:span(start,end)};}
   scanSentences(text,(start,end,blocked)=>{
    [start,end]=trim(start,end);if(start===end)return;
    const legacy=original[idx++],base={span:span(start,end),status:legacy.status==='matched'?'simple':legacy.status,clauses:legacy.frame?[{span:legacy.span,frame:legacy.frame}]:[],connector:null};
    // Never re-run a quarantined, ambiguous, or overlong sentence as a subfragment.
    if(blocked||end-start>DIALOGUE_LIMITS.sentenceUtf16||legacy.status!=='unrecognized'){units.push(base);return;}
    const surface=text.slice(start,end),commas=[...surface.matchAll(/、/gu)];
    // Explicit standalone reply marker or marker + one recognized statement.
    for(const [marker,kind] of [['はい','affirmative-reply-marker'],['いいえ','negative-reply-marker']]){
     if(questionMarkAfter(text,end))continue;
     if(surface===marker){units.push({...base,status:'reply',connector:connector(kind,start,end)});return;}
     if(surface.startsWith(marker+'、')&&commas.length===1){const right=parse(start+marker.length+1,end);if(right&&statement(right)){units.push({...base,status:'reply',clauses:[right],connector:connector(kind,start,start+marker.length+1)});return;}}
    }
    if(commas.length!==1){units.push(base);return;}
    // Natural sentence-initial connectors are linked only to a previously
    // recognized statement in this turn, never to an arbitrary quoted or
    // unrecognized fragment or a different speaker's words.
    const previous=units.at(-1),prior=previous?.clauses.at(-1);
    if(prior&&['simple','compound','linked'].includes(previous.status)&&statement(prior)&&!questionMarkAfter(text,previous.span.utf16End)){
     for(const [marker,kind] of discourseConnectors){
      if(surface.startsWith(marker+'、')){
       const right=parse(start+marker.length+1,end);if(right){units.push({...base,status:'linked',clauses:[right],connector:connector(kind,start,start+marker.length+1)});return;}
      }
     }
    }
    const comma=start+commas[0].index;let matches=[];
    function add(kind,leftEnd,rightStart,cs,ce,dependent=false){
     const left=parse(start,leftEnd,dependent),right=parse(rightStart,end);
     if(left&&right&&statement(left))matches.push({...base,status:'compound',clauses:[left,right],connector:connector(kind,cs,ce)});
    }
    for(const [surface,kind] of literalConnectors){
     const before=comma-surface.length;if(before>start&&text.slice(before,comma)===surface)add(kind,before,comma+1,before,comma+1);
    }
    const r=trim(comma+1,end)[0];for(const [surface,kind] of discourseConnectors){
     if(text.startsWith(surface,r))add(kind,comma,r+surface.length,comma,r+surface.length);
    }
    add('te-link',comma,comma+1,comma,comma+1,true);
    if(matches.length===1)units.push(matches[0]);else units.push(matches.length>1?{...base,status:'ambiguous'}:base);
   });
   return {speaker,text,sentences:units};
  });
  const exchanges=[];
  for(let i=1;i<turns.length;i++){
   const previous=turns[i-1],next=turns[i];if(previous.speaker===next.speaker)continue;
   const a=previous.sentences.at(-1),b=next.sentences[0];if(!a||!b||!['simple','compound','linked'].includes(a.status))continue;
   const q=a.clauses.at(-1).frame;if(!q.roles.some(r=>r.role==='question-particle'))continue;
   const f=b.clauses[0]?.frame,topic=x=>x?.roles.find(r=>r.role==='topic-nominal')?.surface;
   const topical=x=>x.roles.some(r=>r.role==='topic-particle'&&r.surface==='は');
   let kind=null;
   if(q.id==='location-question'){
    if(b.status==='simple'&&f.id==='location-identification'&&!questionMarkAfter(next.text,b.span.utf16End)&&!f.roles.some(r=>r.role==='question-particle')&&topical(q)&&topical(f)&&topic(q)&&topic(q)===topic(f))kind='location-topic-reply';
   }else if(b.status==='reply')kind='explicit-reply-marker';
   if(kind)exchanges.push({questionTurn:i-1,questionSentence:previous.sentences.length-1,replyTurn:i,replySentence:0,kind});
  }
  return {schemaVersion:DIALOGUE_SCHEMA_VERSION,engineVersion:version,turns,exchanges,limitations:[
   'Bounded explicit two-clause combinations; connectors identify surface constructions, not inferred semantic relations.',
   'Adjacent exchange markers are not proof of correct answers, agreement, discourse resolution or learner ability.',
   'Spans are local to each original turn; no automatic course mappings, handoffs, learner credit or persistence.'
  ]};
 }
 return {DIALOGUE_SCHEMA_VERSION,DIALOGUE_LIMITS,analyzeDialogue};
}
module.exports={createDialogueAPI};
