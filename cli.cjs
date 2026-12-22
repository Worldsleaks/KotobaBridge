#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const {TextDecoder}=require('node:util');
const {analyze, listLexemes, VERSION, MAX_UTF16}=require('./src/bridge.cjs');
const HELP='Usage: kotobabridge [--text TEXT | --file PATH | --stdin] [--profile PATH]\n       kotobabridge --lexemes | --version | --help\nOutputs UTF-8 JSON. No automatic upload or storage.';
function readBounded(path, max){
 const fd=path==='-'?0:fs.openSync(path,'r');
 try{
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
 }finally{if(fd!==0)fs.closeSync(fd);}
}
function main(args){
 if(args.length===1 && args[0]==='--help'){ console.log(HELP);return;}
 if(args.length===1 && args[0]==='--version'){console.log(VERSION);return;}
 if(args.length===1 && args[0]==='--lexemes'){console.log(JSON.stringify(listLexemes(),null,2));return;}
 let source, inputValue, profilePath;
 for(let i=0;i<args.length;i++){
   const flag=args[i];
   if(flag==='--profile'){
     if(profilePath!==undefined||i+1>=args.length) throw new Error('invalid --profile');
     profilePath=args[++i]; continue;
   }
   if(!['--text','--file','--stdin'].includes(flag)||source!==undefined) throw new Error('choose exactly one input source');
   source=flag;
   if(flag!=='--stdin') {
     if(++i>=args.length) throw new Error('missing input value');
     inputValue=args[i];
   }
 }
 if(source===undefined) throw new Error('missing input source; use --help');
 const options=profilePath===undefined?undefined:{profile:JSON.parse(readBounded(profilePath,512000))};
 const text=source==='--text'?inputValue:readBounded(source==='--stdin'?'-':inputValue,MAX_UTF16*4);
 console.log(JSON.stringify(analyze(text,options),null,2));
}
try{main(process.argv.slice(2));}catch(e){console.error('kotobabridge: '+e.message);process.exitCode=2;}
