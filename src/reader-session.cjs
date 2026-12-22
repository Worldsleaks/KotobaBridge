'use strict';
// Local UI adapter. Handles are immutable object identities, not portable
// credentials or evidence. No global session registry or persistence.
const {denseSelections}=require('./selection.cjs');
const READER_SESSION_VERSION='1.0.0';
function freezeData(value){
 if(value!==null&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freezeData(child);
  Object.freeze(value);
 }
 return value;
}
function createReaderSessionAPI(reader,handoff){
 function createReaderSession(input){
  const text=reader.importText(input),view=freezeData(structuredClone(reader.analyzeReader(text))),course=view.course;
  const byHandle=new WeakMap();
  const choices=course.links.map(link=>{
   const match=course.analysis.matches[link.matchIndex],c=match.candidates[link.candidateIndex];
   const handle=freezeData({matchIndex:link.matchIndex,candidateIndex:link.candidateIndex,surface:match.surface,span:{...match.span},
     candidateId:c.id,sourceId:c.sourceId,reading:c.surfaceReading,conceptIds:[...link.conceptIds]});
   byHandle.set(handle,{matchIndex:link.matchIndex,candidateIndex:link.candidateIndex});
   return handle;
  });
  function selections(handles){
   return denseSelections(handles).map(handle=>{
    const pair=byHandle.get(handle);
    if(!pair)throw new TypeError('Selection is not from this reader session');
    return pair;
   });
  }
  return Object.freeze({apiVersion:READER_SESSION_VERSION,view,choices:Object.freeze(choices),
   annotate(handles){return freezeData(structuredClone(reader.analyzeReader(text,{furigana:'selected',selections:selections(handles)})));},
   handoff(handles,metadata){return handoff.contextHandoff(text,selections(handles),metadata);}
  });
 }
 return {READER_SESSION_VERSION,createReaderSession};
}
module.exports={createReaderSessionAPI};
