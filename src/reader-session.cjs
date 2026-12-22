'use strict';
// Local UI adapter. Handles are immutable object identities, not portable
// credentials or evidence. No global session registry or persistence.
const {denseSelections}=require('./selection.cjs');
const {projectReader}=require('./reader.cjs');
const {indexCourseLinks,requestFromCourse}=require('./course.cjs');
const {buildReaderHandoff}=require('./handoff.cjs');
const READER_SESSION_VERSION='1.0.0';
function freezeData(value){
 if(value!==null&&typeof value==='object'&&!Object.isFrozen(value)){
  for(const child of Object.values(value))freezeData(child);
  Object.freeze(value);
 }
 return value;
}
function createReaderSessionAPI(reader){
 function createReaderSession(input){
  const text=reader.importText(input),view=freezeData(structuredClone(reader.analyzeReader(text))),course=view.course;
  const byHandle=new WeakMap(),byPair=indexCourseLinks(course);
  let closed=false;
  const choices=course.links.map(link=>{
   const match=course.analysis.matches[link.matchIndex],c=match.candidates[link.candidateIndex];
   const handle=freezeData({matchIndex:link.matchIndex,candidateIndex:link.candidateIndex,surface:match.surface,span:{...match.span},
     candidateId:c.id,sourceId:c.sourceId,reading:c.surfaceReading,conceptIds:[...link.conceptIds]});
   byHandle.set(handle,{matchIndex:link.matchIndex,candidateIndex:link.candidateIndex});
   return handle;
  });
  function ensureOpen(){if(closed)throw new TypeError('Reader session is closed');}
  function selections(handles){
   ensureOpen();
   const pairs=denseSelections(handles).map(handle=>{
    const pair=byHandle.get(handle);
    if(!pair)throw new TypeError('Selection is not from this reader session');
    return pair;
   });
   ensureOpen();return pairs;
  }
  return Object.freeze({apiVersion:READER_SESSION_VERSION,view,choices:Object.freeze(choices),
   annotate(handles){return freezeData(projectReader(text,course,'selected',selections(handles)));},
   handoff(handles,metadata){const selected=selections(handles);return buildReaderHandoff(metadata,()=>{ensureOpen();return requestFromCourse(course,selected,byPair);});},
   close(){closed=true;byPair.clear();}
  });
 }
 return {READER_SESSION_VERSION,createReaderSession};
}
module.exports={createReaderSessionAPI};
