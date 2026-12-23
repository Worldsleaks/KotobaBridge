'use strict';
// Editorial alternatives, not a productive parser or a probability model.
const {snapshotPassage}=require('./passage.cjs');
const {analyzeSemanticScope,SEMANTIC_LIMITS}=require('./semantic-scope.cjs');
const inventory=new Map();
function add(surface,first,second,cue,ambiguity,alternatives){
 const position=value=>{
  const at=surface.indexOf(value);
  if(at<0||surface.lastIndexOf(value)!==at)throw Error('Nonunique hypothesis span: '+surface);
  return [at,at+value.length];
 };
 const predicates=[position(first),position(second)],cueSpan=position(cue);
 if(inventory.has(surface)||predicates[0][1]>predicates[1][0]||alternatives.length!==(ambiguity?2:1)||new Set(alternatives.map(q=>JSON.stringify(q))).size!==alternatives.length||alternatives.some(([relation,target])=>!['reason','condition','contrast','simultaneous','before','after','sequence','noun-modification','reported-content','coordination-unspecified'].includes(relation)||![0,1,null].includes(target))||ambiguity==='connector-role'&&alternatives.some(q=>q[1]!==null)||['subject-attachment','temporal-attachment'].includes(ambiguity)&&(!alternatives.every((q,i)=>q[0]==='noun-modification'&&q[1]===i)||cueSpan[1]>predicates[0][0]))throw Error('Invalid hypothesis example: '+surface);
 inventory.set(surface,{predicates,cueSpan,ambiguity,alternatives});
}
const attachment=(surface,first,second,cue,ambiguity)=>add(surface,first,second,cue,ambiguity,[['noun-modification',0],['noun-modification',1]]);
attachment('昨日買った本を読みました','買った','読みました','昨日','temporal-attachment');
attachment('昨日来た友達に会いました','来た','会いました','昨日','temporal-attachment');
attachment('明日来る人に電話します','来る','電話します','明日','temporal-attachment');
attachment('母が作った料理を食べました','作った','食べました','母が','subject-attachment');
attachment('先生が読んだ本を持ってきました','読んだ','持ってきました','先生が','subject-attachment');
attachment('太郎が買った本を読みました','買った','読みました','太郎が','subject-attachment');
add('先生が来ると母が言いました','来る','言いました','と','connector-role',[['reported-content',null],['condition',null]]);
add('父が来ると母が言った','来る','言った','と','connector-role',[['reported-content',null],['condition',null]]);
add('音楽を聞いて勉強しました','聞いて','勉強しました','て','connector-role',[['sequence',null],['simultaneous',null]]);
add('雨が降って出かけませんでした','降って','出かけませんでした','て','connector-role',[['reason',null],['coordination-unspecified',null]]);
// Explicitly contrast independently annotated disambiguating contexts.
// Single-reviewed is deliberately not a claim that every possible reading is excluded.
add('明日来る人に、今日電話します','来る','電話します','今日',null,[['noun-modification',1]]);
add('今日、明日来る人に電話します','来る','電話します','今日',null,[['noun-modification',1]]);
add('母が、私が作った料理を食べます','作った','食べます','母が',null,[['noun-modification',1]]);
add('私が、母が作った料理を食べます','作った','食べます','母が',null,[['noun-modification',0]]);
add('先生が来たと母が言いました','来た','言いました','と',null,[['reported-content',null]]);
add('先生が来るって母が言いました','来る','言いました','って',null,[['reported-content',null]]);
const limitations=[
 'Exact authored alternatives only; single-reviewed means one annotated reading, not unique natural-language meaning. No probability, ranking or exhaustive interpretation.',
 'Predicate indices identify the first/dependent and second/matrix surface spans, not causal direction, actual event order or truth. A cue target is a possible syntactic attachment, not a resolved subject or time.',
 'Quotation/soft-line quarantine and marked questions abstain. No automatic translation, practice handoff or learning credit. Native-speaker review and broader contextual evidence remain necessary.'
];
function analyzePredicateHypotheses(raw){
 const source=snapshotPassage(raw),semantic=analyzeSemanticScope(source);
 const turns=semantic.turns.map((t,ti)=>{
  const text=source.turns[ti].text,cp=new Uint32Array(text.length+1);let at=0,n=0;
  for(const ch of text){cp[at]=n;at+=ch.length;cp[at]=++n;}
  return {turnIndex:ti,sentences:t.sentences.map(s=>{
   const start=s.span.utf16Start,end=s.span.utf16End;
   const span=([a,b])=>({utf16Start:start+a,utf16End:start+b,codePointStart:cp[start+a],codePointEnd:cp[start+b]});
   const trailing=/^[ \t\u3000\r\n。！？!?]*/u.exec(text.slice(end))[0];
   const blank={span:s.span,status:s.status==='quarantined'?'quarantined':'unrecognized',predicates:[],ambiguity:null,cue:null,hypotheses:[]};
   if(s.status==='quarantined'||/[?？]/u.test(trailing))return blank;
   const e=inventory.get(text.slice(start,end));
   if(e)return {span:s.span,status:e.ambiguity?'ambiguous':'single-reviewed',predicates:e.predicates.map(span),ambiguity:e.ambiguity,cue:span(e.cueSpan),hypotheses:e.alternatives.map(([relation,cueTarget])=>({from:0,to:1,relation,cueTarget}))};
   if(s.status!=='matched')return blank;
   return {span:s.span,status:'single-reviewed',predicates:s.predicates.map(p=>p.predicate),ambiguity:null,cue:null,hypotheses:[{from:0,to:1,relation:s.relation,cueTarget:null}]};
  })};
 });
 const result={schemaVersion:'1.0.0',kind:'editorial-predicate-hypotheses-review',turns,limitations:[...limitations]};
 if(Buffer.byteLength(JSON.stringify(result),'utf8')+1>SEMANTIC_LIMITS.outputBytes)throw new RangeError('Hypothesis output budget exceeded');
 return result;
}
module.exports={analyzePredicateHypotheses};
