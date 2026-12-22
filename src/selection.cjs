'use strict';
const {plainObject}=require('./dictionary.cjs');
const MAX_SELECTIONS=12;
function ownData(value,allowed){
 if(!plainObject(value))throw new TypeError('Expected plain data object');
 const result=Object.create(null);
 for(const k of Reflect.ownKeys(value)){
   const d=Object.getOwnPropertyDescriptor(value,k);
   if(typeof k!=='string'||!allowed.includes(k)||!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Invalid data field');
   result[k]=d.value;
 }
 return result;
}
function denseSelections(value){
 if(!Array.isArray(value)||value.length>MAX_SELECTIONS||Reflect.ownKeys(value).length!==value.length+1)throw new TypeError('Expected bounded dense selection array');
 const result=[];
 for(let i=0;i<value.length;i++){
   const d=Object.getOwnPropertyDescriptor(value,String(i));
   if(!d?.enumerable||!Object.hasOwn(d,'value'))throw new TypeError('Expected selection data properties');
   result.push(d.value);
 }
 return result;
}
function readSelections(value){
 return denseSelections(value).map(raw=>{
   const s=ownData(raw,['matchIndex','candidateIndex']);
   if(Object.keys(s).length!==2||!Number.isInteger(s.matchIndex)||s.matchIndex<0||
      !Number.isInteger(s.candidateIndex)||s.candidateIndex<0)
     throw new TypeError('Invalid candidate selection');
   return s;
 });
}
module.exports={ownData,denseSelections,readSelections};
