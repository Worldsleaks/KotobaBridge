'use strict';
// An editorial projection of bounded, explicitly observed constructions.
// No semantic resolution, generated content, speaker identity, or practice handoff.
const {snapshotPassage}=require('./passage.cjs'),{scanSentences}=require('./grammar.cjs'),{editorialPatterns}=require('./editorial-patterns.cjs');
const CONTEXT_REVIEW_LIMITS=Object.freeze({sentences:128,perTurn:64,sentenceUtf16:160,outputBytes:524288});
const spaces=/[ \t\u3000]/u,marks=/[ \t\u3000\r\n。！？!?]/u;
const connectors=[['そして','additive-marker'],['それから','sequence-marker'],['でも','contrast-discourse-marker']];
const ordered=set=>[...new Set(set)].sort();
function questionPunctuation(text,end){
 while(end<text.length&&marks.test(text[end])){if(text[end]==='?'||text[end]==='？')return true;end++;}
 return false;
}
function units(text){
 const result=[];
 scanSentences(text,(start,end,blocked)=>{
  while(start<end&&spaces.test(text[start]))start++;
  while(end>start&&spaces.test(text[end-1]))end--;
  if(start<end)result.push({start,end,blocked});
 });
 return result;
}
function createEditorialContextAPI(buildPassagePacket,grammar){
 function analyzeEditorialContext(raw){
  const source=snapshotPassage(raw);
  const scopes=source.turns.map(t=>units(t.text));
  if(scopes.some(s=>s.length>CONTEXT_REVIEW_LIMITS.perTurn)||scopes.reduce((n,s)=>n+s.length,0)>CONTEXT_REVIEW_LIMITS.sentences)throw new RangeError('Context sentence budget exceeded');
  const packet=buildPassagePacket(source),turns=[],links=[];
  for(const [ti,turn] of source.turns.entries()){
   const text=turn.text,legacy=packet.dialogue.turns[ti],line=packet.pack.lines[ti],out=[];
   const codepoints=new Uint32Array(text.length+1);let at=0,n=0;
   for(const ch of text){codepoints[at]=n;at+=ch.length;codepoints[at]=++n;}
   const span=(start,end)=>({utf16Start:start,utf16End:end,codePointStart:codepoints[start],codePointEnd:codepoints[end]});
   for(const [si,u] of scopes[ti].entries()){
    const s=legacy.sentences.find(s=>s.span.utf16Start===u.start&&s.span.utf16End===u.end);
    if(!s)throw Error('Context sentence alignment invariant');
    const invalid=u.blocked||u.end-u.start>CONTEXT_REVIEW_LIMITS.sentenceUtf16;
    const surface=text.slice(u.start,u.end),prior=out.at(-1),qmark=questionPunctuation(text,u.end);
    let matches=invalid?[]:editorialPatterns(surface),relation=null,frames=invalid?[]:s.clauses.map(c=>c.frame.id);
    let explicitQuestion=!invalid&&s.clauses.at(-1)?.frame.roles.some(r=>r.role==='question-particle');
    let reply=!invalid&&s.status==='reply'&&!qmark;
    // A reply marker followed by a reviewed late-lesson statement is still
    // an explicit marker, never an inferred affirmation or semantic answer.
    if(!invalid&&!qmark&&s.status==='unrecognized'&&!matches.length&&!surface.endsWith('か')){
     const marker=['はい、','いいえ、'].find(m=>surface.startsWith(m));
     if(marker){const tail=surface.slice(marker.length).trim(),late=editorialPatterns(tail);if(late.length){matches=late;reply=true;}}
    }
    // Extend sentence-initial connectors only after an independently
    // supported statement in the same turn; never interpret quoted clauses.
    if(!invalid&&s.status==='unrecognized'&&!matches.length&&prior?.act==='statement'){
     for(const [marker,kind] of connectors){
      if(!surface.startsWith(marker+'、'))continue;
      const tail=surface.slice(marker.length+1).trim(),late=editorialPatterns(tail);
      const early=grammar.analyzeGrammarV2(tail).sentences;
      if(late.length||(early.length===1&&early[0].status==='matched'&&early[0].span.utf16Start===0&&early[0].span.utf16End===tail.length)){
       matches=late;frames=early[0]?.frame?[early[0].frame.id]:[];explicitQuestion=!!early[0]?.frame?.roles.some(r=>r.role==='question-particle');relation=kind;
      }
     }
    }
    const supported=!invalid&&s.status!=='ambiguous'&&(frames.length>0||matches.length>0);
    const act=invalid?'unknown':reply?'reply-marker':supported?(explicitQuestion||qmark||matches.length&&surface.endsWith('か')?'question':frames.at(-1)==='te-request'?'request':'statement'):'unknown';
    const hints=invalid?[]:line.hints.filter(h=>h.span.utf16Start>=u.start&&h.span.utf16End<=u.end);
    const lexicalConceptIds=ordered(hints.flatMap(h=>h.candidates.flatMap(c=>c.conceptIds)));
    const patternConceptIds=ordered(matches.map(m=>m.conceptId)),patternRules=ordered(matches.map(m=>m.rule));
    const status=invalid?'quarantined':s.status==='ambiguous'?'ambiguous':supported||reply?'supported':'unrecognized';
    out.push({span:span(u.start,u.end),status,act,legacyStatus:s.status,frames:ordered(frames),lexicalConceptIds,patternConceptIds,patternRules,ambiguousLexicalHints:hints.filter(h=>h.candidates.length>1).length});
    if(relation)links.push({fromTurn:ti,fromSentence:si-1,toTurn:ti,toSentence:si,kind:relation,sharedConceptIds:[]});
    // Legacy explicit linked discourse only, no guessed coreference.
    else if(!invalid&&s.status==='linked'&&prior?.act==='statement'&&s.connector)links.push({fromTurn:ti,fromSentence:si-1,toTurn:ti,toSentence:si,kind:s.connector.kind,sharedConceptIds:[]});
   }
   turns.push({turnIndex:ti,sentences:out});
  }
  for(let i=1;i<turns.length;i++){
   if(source.turns[i-1].speaker===source.turns[i].speaker)continue;
   const a=turns[i-1].sentences.at(-1),b=turns[i].sentences[0];if(!a||!b)continue;
   const fromSentence=turns[i-1].sentences.length-1,base={fromTurn:i-1,fromSentence,toTurn:i,toSentence:0};
   const old=packet.dialogue.exchanges.find(e=>e.questionTurn===i-1&&e.replyTurn===i&&e.questionSentence===fromSentence&&e.replySentence===0);
   if(a.act==='question'&&b.act==='reply-marker')links.push({...base,kind:'question-reply-marker',sharedConceptIds:[]});
   else if(a.act==='question'&&b.act==='statement'&&old?.kind==='location-topic-reply')links.push({...base,kind:'location-topic-reply',sharedConceptIds:[]});
   const shared=a.status==='supported'&&b.status==='supported'?a.patternConceptIds.filter(id=>b.patternConceptIds.includes(id)):[];
   if(shared.length)links.push({...base,kind:'adjacent-pattern-repeat',sharedConceptIds:shared});
  }
  const result={schemaVersion:'1.0.0',kind:'editorial-context-review',turns,links,limitations:[
   'Only bounded explicit constructions, exact authored candidates and adjacent markers are reported; links are not semantic resolution, correct answers or proof of agreement.',
   'Lexical candidates remain ambiguous; repeated pattern concepts do not establish coreference, intent or a learner difficulty.',
   'Spans are local to the supplied source; no original text, speaker identifiers, handoffs, learner credit or persistence are returned.'
  ]};
  if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>CONTEXT_REVIEW_LIMITS.outputBytes)throw new RangeError('Context report byte budget exceeded');
  return result;
 }
 return {CONTEXT_REVIEW_LIMITS,analyzeEditorialContext};
}
module.exports={createEditorialContextAPI};
