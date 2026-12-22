'use strict';
const fs=require('node:fs');
const {TextDecoder}=require('node:util');
function readBounded(path, max){
 const ownsFd=path!=='-';
 const fd=ownsFd?fs.openSync(path,fs.constants.O_RDONLY|(fs.constants.O_NONBLOCK||0)):0;
 try{
   if(ownsFd&&(!fs.fstatSync(fd).isFile()||fs.fstatSync(fd).size>max))throw new RangeError('expected a bounded regular input file');
   const chunks=[];let total=0;
   while(true){
     const chunk=Buffer.alloc(Math.min(8192,max+1-total));
     const n=fs.readSync(fd,chunk,0,chunk.length,null);
     if(!n) break;
     total+=n;
     if(total>max) throw new RangeError('input file exceeds byte limit');
     chunks.push(chunk.subarray(0,n));
   }
   return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Buffer.concat(chunks));
 }finally{if(ownsFd)fs.closeSync(fd);}
}
module.exports={readBounded};
