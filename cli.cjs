#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const {TextDecoder}=require('node:util');
const {analyze, analyzeCourse, analyzeReader, analyzeRich, createAnalyzer, richLexiconInfo, listLexemes, VERSION, MAX_UTF16, SUBTITLE_LIMITS, importSubtitles, analyzeSubtitleCue}=require('./src/bridge.cjs');
const HELP='Usage: kotobabridge [--text TEXT | --file PATH | --stdin] [--profile PATH] [--course | --rich [--dictionary PATH] | --reader [--furigana off|unambiguous|selected] [--selections PATH]]\n       kotobabridge --lexemes | --rich-info | --version | --help\n       kotobabridge --subtitles srt|vtt [--subtitle-compat strict|common] [--cue INDEX] [--file PATH | --stdin | --text TEXT]\nOutputs UTF-8 JSON. No automatic upload or storage.';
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
function main(args){
 if(args.length===1 && args[0]==='--help'){ console.log(HELP);return;}
 if(args.length===1 && args[0]==='--version'){console.log(VERSION);return;}
 if(args.length===1 && args[0]==='--lexemes'){console.log(JSON.stringify(listLexemes(),null,2));return;}
 if(args.length===1 && args[0]==='--rich-info'){console.log(JSON.stringify(richLexiconInfo(),null,2));return;}
 let source, inputValue, profilePath, dictionaryPath, rich=false, course=false, reader=false, subtitles, subtitleCompatibility, cueIndex, furigana, selectionsPath;
 for(let i=0;i<args.length;i++){
   const flag=args[i];
   if(flag==='--subtitles'){if(subtitles!==undefined||i+1>=args.length)throw new Error('invalid --subtitles');subtitles=args[++i];if(!['srt','vtt'].includes(subtitles))throw new Error('invalid subtitle format');continue;}
   if(flag==='--subtitle-compat'){if(subtitleCompatibility!==undefined||i+1>=args.length)throw new Error('invalid --subtitle-compat');subtitleCompatibility=args[++i];if(!['strict','common'].includes(subtitleCompatibility))throw new Error('invalid subtitle compatibility');continue;}
   if(flag==='--cue'){if(cueIndex!==undefined||i+1>=args.length||!/^(0|[1-9][0-9]*)$/.test(args[i+1]))throw new Error('invalid --cue');cueIndex=Number(args[++i]);if(!Number.isSafeInteger(cueIndex)||cueIndex>=SUBTITLE_LIMITS.cues)throw new Error('invalid --cue');continue;}
   if(flag==='--reader'){if(reader)throw new Error('duplicate --reader');reader=true;continue;}
   if(flag==='--furigana'){if(furigana!==undefined||i+1>=args.length)throw new Error('invalid --furigana');furigana=args[++i];continue;}
   if(flag==='--selections'){if(selectionsPath!==undefined||i+1>=args.length)throw new Error('invalid --selections');selectionsPath=args[++i];continue;}
   if(flag==='--course'){if(course)throw new Error('duplicate --course');course=true;continue;}
   if(flag==='--rich'){if(rich)throw new Error('duplicate --rich');rich=true;continue;}
   if(flag==='--dictionary'){
     if(dictionaryPath!==undefined||i+1>=args.length)throw new Error('invalid --dictionary');
     dictionaryPath=args[++i]; continue;
   }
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
 if(Number(course)+Number(rich)+Number(reader)+Number(subtitles!==undefined)>1)throw new Error('analysis modes are mutually exclusive');
 if(subtitleCompatibility!==undefined&&subtitles===undefined)throw new Error('--subtitle-compat requires --subtitles');
 if(cueIndex!==undefined&&subtitles===undefined)throw new Error('--cue requires --subtitles');
 const cueReader=subtitles!==undefined&&cueIndex!==undefined;
 if(subtitles!==undefined&&!cueReader&&profilePath!==undefined)throw new Error('--profile requires --cue with subtitles');
 if((furigana!==undefined||selectionsPath!==undefined)&&!reader&&!cueReader)throw new Error('--furigana and --selections require --reader or --cue');
 if(selectionsPath!==undefined&&furigana!=='selected')throw new Error('--selections requires --furigana selected');
 if(furigana==='selected'&&selectionsPath===undefined)throw new Error('--furigana selected requires --selections');
 if(dictionaryPath!==undefined&&!rich)throw new Error('--dictionary requires --rich');
 const options=profilePath===undefined?undefined:{profile:JSON.parse(readBounded(profilePath,512000))};
 const text=source==='--text'?inputValue:readBounded(source==='--stdin'?'-':inputValue,(subtitles===undefined?MAX_UTF16:SUBTITLE_LIMITS.utf16)*4);
 if(subtitles!==undefined&&!cueReader){console.log(JSON.stringify(importSubtitles(text,{format:subtitles,compatibility:subtitleCompatibility}),null,2));return;}
 if(reader||cueReader){
   const readerOptions={...options,...(furigana===undefined?{}:{furigana}),...(selectionsPath===undefined?{}:{selections:JSON.parse(readBounded(selectionsPath,8192))})};
   console.log(JSON.stringify(cueReader?analyzeSubtitleCue(text,{format:subtitles,compatibility:subtitleCompatibility,cueIndex,readerOptions}):analyzeReader(text,readerOptions),null,2));return;
 }
 const fn=course?analyzeCourse:rich?(dictionaryPath===undefined?analyzeRich:createAnalyzer({dictionaryPack:JSON.parse(readBounded(dictionaryPath,32*1024*1024))}).analyzeRich):analyze;
 console.log(JSON.stringify(fn(text,options),null,2));
}
try{main(process.argv.slice(2));}catch(e){console.error('kotobabridge: '+e.message);process.exitCode=2;}
