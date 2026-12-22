'use strict';
// Strict plain-text subset of SRT and WebVTT, not a media renderer.
const {strictText}=require('./text-input.cjs');
const {ownData}=require('./selection.cjs');
const SUBTITLE_SCHEMA_VERSION='1.0.0';
const SUBTITLE_LIMITS=Object.freeze({utf16:1024*1024,lines:32000,cues:2000,cueUtf16:2000,identifierUtf16:120,timeMs:359999999});
const LIMIT=SUBTITLE_LIMITS;
function scanLines(text){
 const result=[];let start=0,cp=0;
 const endings=/\r\n|\n|\r/g;let m;
 function add(end){
   if(result.length>=LIMIT.lines)throw new RangeError('subtitle line limit exceeded');
   const value=text.slice(start,end),cpEnd=cp+[...value].length;
   result.push({value,start,end,cp,cpEnd});cp=cpEnd;
 }
 while((m=endings.exec(text))!==null){add(m.index);start=endings.lastIndex;cp+=m[0].length;}
 add(text.length);return result;
}
const BLANK=/^[ \t]*$/;
const SRT=/^([0-9]{2}):([0-9]{2}):([0-9]{2}),([0-9]{3})$/;
const VTT=/^(?:([0-9]{2,3}):)?([0-9]{2}):([0-9]{2})\.([0-9]{3})$/;
function timestamp(value,format){
 const m=(format==='srt'?SRT:VTT).exec(value);
 if(!m||Number(m[2])>59||Number(m[3])>59)throw new TypeError('invalid subtitle timestamp');
 const ms=(((Number(m[1]||0)*60+Number(m[2]))*60+Number(m[3]))*1000)+Number(m[4]);
 if(ms>LIMIT.timeMs)throw new RangeError('subtitle timestamp exceeds limit');
 return ms;
}
function timing(s,format){
 const m=/^([^ \t]+)[ \t]+-->[ \t]+([^ \t]+)[ \t]*$/.exec(s);
 if(!m)throw new TypeError('expected plain subtitle timing line (cue settings unsupported)');
 const start=timestamp(m[1],format),end=timestamp(m[2],format);
 if(end<=start)throw new RangeError('subtitle end must follow start');
 return [start,end];
}
function createSubtitleAPI(analyzeReader,wellFormed){
 function importSubtitles(input,options){
   const {format}=ownData(options,['format']);
   if(format!=='srt'&&format!=='vtt')throw new TypeError('subtitle format must be srt or vtt');
   const source=strictText(input,LIMIT.utf16,wellFormed);
   const withoutBOM=source.replace(/^\uFEFF/,'');
   if(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFEFF]/u.test(withoutBOM))throw new TypeError('unsupported subtitle control character');
   const lines=scanLines(source);
   // Remove leading BOM only from header/index parsing, never from source offsets.
   lines[0].value=lines[0].value.replace(/^\uFEFF/,'');
   let i=0,prior=-1,ignoredNotes=0;
   if(format==='vtt'){
     if(!/^WEBVTT(?:[ \t][^\r\n]*)?$/.test(lines[0].value)||lines[0].value.includes('-->')||!lines[1]||!BLANK.test(lines[1].value))throw new TypeError('expected WEBVTT header followed by blank line (header metadata unsupported)');
     i=2;
   }
   const cues=[],ids=new Set();
   while(i<lines.length){
     if(BLANK.test(lines[i].value)){i++;continue;}
     const first=i;
     while(i<lines.length&&!BLANK.test(lines[i].value))i++;
     const end=i;
     const head=lines[first].value;
     if(format==='vtt'&&/^NOTE(?:[ \t]|$)/.test(head)){if(lines.slice(first,end).some(l=>l.value.includes('-->')))throw new TypeError('invalid WEBVTT NOTE block');ignoredNotes++;continue;}
     if(format==='vtt'&&/^(?:STYLE|REGION)(?:[ \t]|$)/.test(head))throw new TypeError('WEBVTT STYLE and REGION blocks unsupported');
     if(cues.length>=LIMIT.cues)throw new RangeError('subtitle cue limit exceeded');
     let identifier=null,t=first;
     if(format==='srt'){
       if(head!==String(cues.length+1))throw new TypeError('SRT requires consecutive counters starting at 1');
       identifier=head;t++;
     }else if(!head.includes('-->')){
       if(head.length>LIMIT.identifierUtf16||ids.has(head)||/[<>]/.test(head))throw new TypeError('invalid or duplicate WEBVTT cue identifier');
       identifier=head;t++;
     }
     if(t+1>=end)throw new TypeError('missing subtitle timing or text');
     const [startMs,endMs]=timing(lines[t].value,format);
     if(startMs<prior)throw new RangeError('subtitle start times must be nondecreasing');
     prior=startMs;
     const a=lines[t+1],b=lines[end-1];
     if(b.end-a.start>LIMIT.cueUtf16)throw new RangeError('subtitle cue text exceeds limit');
     const text=source.slice(a.start,b.end);
     // Refuse rendering syntax rather than strip or silently reinterpret it.
     if(/[<>]/.test(text)||/&(?:#[0-9]+|#x[0-9a-f]+|[a-z][a-z0-9]*);/i.test(text))throw new TypeError('subtitle markup/entities unsupported');
     if(identifier!==null)ids.add(identifier);
     cues.push({index:cues.length,identifier,startMs,endMs,text,span:{utf16Start:a.start,utf16End:b.end,codePointStart:a.cp,codePointEnd:b.cpEnd}});
   }
   if(!cues.length)throw new TypeError('subtitle track contains no cues');
   return {schemaVersion:SUBTITLE_SCHEMA_VERSION,format,sourceLengthUtf16:source.length,sourceLengthCodePoints:[...source].length,ignoredNotes,cues,limitations:['Strict plain-text subset; no styling, entities, cue settings, regions, media playback or encoding guesses.','Timings are milliseconds, overlapping cues are preserved in source order. Spans refer to the unmodified decoded input.']};
 }
 function analyzeSubtitleCue(input,options){
   const {format,cueIndex,readerOptions}=ownData(options,['format','cueIndex','readerOptions']);
   if(!Number.isSafeInteger(cueIndex)||cueIndex<0||cueIndex>=LIMIT.cues)throw new RangeError('invalid subtitle cue index');
   const track=importSubtitles(input,{format}),cue=track.cues[cueIndex];
   if(!cue)throw new RangeError('subtitle cue index outside track');
   return {schemaVersion:SUBTITLE_SCHEMA_VERSION,format,cue,analysis:analyzeReader(cue.text,readerOptions)};
 }
 function subtitleCuesAt(input,options){
   const {format,timeMs}=ownData(options,['format','timeMs']);
   if(!Number.isSafeInteger(timeMs)||timeMs<0||timeMs>LIMIT.timeMs)throw new RangeError('invalid subtitle time');
   return importSubtitles(input,{format}).cues.filter(c=>c.startMs<=timeMs&&timeMs<c.endMs);
 }
 return {SUBTITLE_SCHEMA_VERSION,SUBTITLE_LIMITS,importSubtitles,analyzeSubtitleCue,subtitleCuesAt};
}
module.exports={createSubtitleAPI};
