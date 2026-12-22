'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process'),k=require('../src/bridge.cjs');
const srt=(body='駅です。',start='00:00:00,000',end='00:00:01,000')=>'1\n'+start+' --> '+end+'\n'+body+'\n';
const vtt=(body='駅です。',start='00:00.000',end='00:01.000')=>'WEBVTT\n\n'+start+' --> '+end+'\n'+body+'\n';
const S={format:'srt'},V={format:'vtt'};
const fromExample=format=>fs.readFileSync(path.join(__dirname,'../examples/subtitles.'+format));
const cli=(...args)=>spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),...args],{encoding:'utf8'});
test('SRT and WebVTT samples, exact times, explicit format, notes and overlap',()=>{
 const s=k.importSubtitles(fromExample('srt'),S),v=k.importSubtitles(fromExample('vtt'),V);
 assert.equal(s.cues.length,3);assert.equal(v.cues.length,3);assert.equal(v.ignoredNotes,1);assert.equal(v.cues[0].identifier,'cafe-order');
 assert.deepEqual(k.subtitleCuesAt(fromExample('srt'),{...S,timeMs:2500}).map(c=>c.index),[0,1]);
 assert.deepEqual(k.subtitleCuesAt(fromExample('srt'),{...S,timeMs:3000}).map(c=>c.index),[1]);
 assert.deepEqual(k.subtitleCuesAt(fromExample('srt'),{...S,timeMs:5000}),[]);
 assert.equal(k.importSubtitles(vtt('駅','01:02:03.456','01:02:04.000'),V).cues[0].startMs,3723456);
});
test('spans are exact for BOM, CRLF/CR/LF, astral characters and multiline payload',()=>{
 for(const eol of ['\r\n','\r','\n'])for(const [format,source] of [['srt','\uFEFF'+srt('𠮷🍵\nガか\u3099')],['vtt','\uFEFF'+vtt('𠮷🍵\nガか\u3099')]]){
  const text=source.replaceAll('\n',eol),track=k.importSubtitles(Buffer.from(text),{format}),cue=track.cues[0],cp=[...text],span=cue.span;
  assert.equal(track.sourceLengthUtf16,text.length);assert.equal(track.sourceLengthCodePoints,cp.length);
  assert.equal(text.slice(span.utf16Start,span.utf16End),cue.text);assert.equal(cp.slice(span.codePointStart,span.codePointEnd).join(''),cue.text);
  assert.equal(cue.text,'𠮷🍵'+eol+'ガか\u3099');
 }
});
test('cue analysis uses reader-local offsets and privacy-preserving context request',()=>{
 const input=fromExample('srt'),r=k.analyzeSubtitleCue(input,{...S,cueIndex:0,readerOptions:{furigana:'unambiguous'}});
 assert.deepEqual(r.analysis,k.analyzeReader(r.cue.text,{furigana:'unambiguous'}));
 assert.equal(r.analysis.segments.map(s=>s.surface).join(''),r.cue.text);
 const link=r.analysis.course.links[0];assert.ok(link);
 const request=k.contextRequest(r.cue.text,[{matchIndex:link.matchIndex,candidateIndex:link.candidateIndex}]);
 assert.ok(request.conceptIds.length);assert.ok(!JSON.stringify(request).includes(r.cue.text));assert.ok(!('startMs' in request));
});
test('rejects invalid formats, encodings, controls and untrusted options',()=>{
 for(const input of [Buffer.from([0xc0,0x80]),'\ud800',new Uint16Array(3),null,{},srt('a\u0000'),srt('a\uFEFF')])assert.throws(()=>k.importSubtitles(input,S),TypeError);
 for(const opts of [undefined,null,{}, {format:'ass'}, {format:'SRT'}, {...S,extra:1}, {get format(){throw new Error('must not execute');}}])assert.throws(()=>k.importSubtitles(srt(),opts),TypeError);
 for(const idx of [-1,1.5,NaN,1,2000])assert.throws(()=>k.analyzeSubtitleCue(srt(),{...S,cueIndex:idx}),RangeError);
 for(const timeMs of [-1,0.5,NaN,Infinity,k.SUBTITLE_LIMITS.timeMs+1])assert.throws(()=>k.subtitleCuesAt(srt(),{...S,timeMs}),RangeError);
});
test('strict parsing rejects invalid timestamps, counters, descending starts, markup and unsupported WebVTT metadata',()=>{
 for(const input of [srt('駅','00:60:00,000'),srt('駅','00:00:00.000'),srt('駅','00:00:01,000'),srt('駅','00:00:01,000','00:00:00,000'),srt('<i>駅</i>'),srt('&amp;'),srt(''),srt().replace(/^1/,'2'),srt()+'2\n00:00:00,500 --> 00:00:01,000\n駅\n',srt('a','00:00:01,000','00:00:02,000')+'\n2\n00:00:00,000 --> 00:00:01,000\n駅'])assert.throws(()=>k.importSubtitles(input,S));
 for(const input of [vtt().replace('WEBVTT','WEBVTT\nX-TIMESTAMP-MAP=foo'),vtt().replace('WEBVTT\n\n','WEBVTT\n\nSTYLE\n::cue {}\n\n'),vtt().replace('WEBVTT\n\n','WEBVTT\n\nREGION\nfoo\n\n'),vtt().replace('00:01.000','00:01.000 align:start'),vtt('駅 &lt;'),vtt('駅 <00:00.200>'),vtt('駅','00:60.000'),vtt('駅','100:00:00.000','100:00:01.000'),'WEBVTT\n\nNOTE -->\n\n','WEBVTT\n\nx\n00:00.000 --> 00:01.000\n駅\n\nx\n00:01.000 --> 00:02.000\n駅'])assert.throws(()=>k.importSubtitles(input,V));
});
test('bounded input, cues, lines and per-cue payload; no eager per-cue analysis',()=>{
 const l=k.SUBTITLE_LIMITS;
 assert.throws(()=>k.importSubtitles('あ'.repeat(l.utf16+1),S),RangeError);
 assert.throws(()=>k.importSubtitles(new Uint8Array(l.utf16*4+1),S),RangeError);
 assert.throws(()=>k.importSubtitles(srt('あ'.repeat(l.cueUtf16+1)),S),RangeError);
 assert.throws(()=>k.importSubtitles('\n'.repeat(l.lines+1),S),RangeError);
 const large=Array.from({length:l.cues},(_,i)=>(i+1)+'\n00:00:00,000 --> 00:00:01,000\n駅').join('\n\n');
 assert.equal(k.importSubtitles(large,S).cues.length,l.cues);
 assert.throws(()=>k.importSubtitles(large+'\n\n'+(l.cues+1)+'\n00:00:00,000 --> 00:00:01,000\n駅',S),RangeError);
});
test('CLI track and selected cue modes, rejects incompatible flags',()=>{
 const file=path.join(__dirname,'../examples/subtitles.srt'),args=['--file',file,'--subtitles','srt'];
 let r=cli(...args);assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),k.importSubtitles(fromExample('srt'),S));
 r=cli(...args,'--cue','0','--furigana','unambiguous');assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).cue.index,0);
 for(const bad of [[...args,'--reader'],[...args,'--furigana','unambiguous'],[...args,'--cue','-1'],[...args,'--cue','99'],['--text','駅','--cue','0'],[...args,'--profile','nonexistent']])assert.equal(cli(...bad).status,2);
});
test('ESM/CJS subtitle interfaces agree',async()=>{
 const esm=await import('../index.js');for(const key of ['SUBTITLE_SCHEMA_VERSION','SUBTITLE_LIMITS','importSubtitles','analyzeSubtitleCue','subtitleCuesAt'])assert.equal(esm[key],k[key]);
});
test('deep scan: deterministic mixed Unicode tracks preserve spans across hundreds of cues',()=>{
 const glyphs=['駅','学校','🍵','𠮷','か\u3099','　','A','\t','。'],limit=180;
 let seed=270;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 const expected=[],blocks=[];
 for(let i=0;i<limit;i++){
   const line=()=>Array.from({length:5+next()%20},()=>glyphs[next()%glyphs.length]).join('');
   const payload='駅'+line()+'\r\n'+line()+'。';expected.push(payload);
   blocks.push('cue-'+i+'\r\n00:00.000 --> 00:01.000\r\n'+payload);
 }
 const source='\uFEFFWEBVTT\r\n\r\n'+blocks.join('\r\n\r\n')+'\r\n';
 const track=k.importSubtitles(Buffer.from(source),V),cp=[...source];
 assert.deepEqual(track.cues.map(c=>c.text),expected);
 for(const cue of track.cues){const s=cue.span;assert.equal(source.slice(s.utf16Start,s.utf16End),cue.text);assert.equal(cp.slice(s.codePointStart,s.codePointEnd).join(''),cue.text);}
 assert.equal(k.subtitleCuesAt(source,{...V,timeMs:0}).length,limit);
 assert.equal(k.subtitleCuesAt(source,{...V,timeMs:1000}).length,0);
});

test('0.6.1 common compatibility explicitly accepts increasing SRT counters and retains their exact spelling',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../examples/subtitles-common.srt'),'utf8'),options={format:'srt',compatibility:'common'};
 assert.throws(()=>k.importSubtitles(source,S));
 const track=k.importSubtitles(source,options);
 assert.deepEqual(track.cues.map(c=>c.identifier),['0007','0011','0015']);
 assert.deepEqual(track.cues.map(c=>c.index),[0,1,2]);
 assert.equal(k.subtitleCuesAt(source,{...options,timeMs:2500})[0].identifier,'0011');
 assert.equal(k.analyzeSubtitleCue(source,{...options,cueIndex:2}).cue.text,'ありがとうございます。');
 for(const counter of ['0000','-1','1.2','0000000001',' 1','1 ','0007','0006']){
   const bad=source.replace('0011',counter);
   assert.throws(()=>k.importSubtitles(bad,options));
 }
 assert.throws(()=>k.importSubtitles(source,{...options,compatibility:'guess'}),TypeError);
});

test('0.6.1 common WebVTT validates only bounded positioning settings and preserves cue payloads and spans',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../examples/subtitles-common.vtt'),'utf8'),options={format:'vtt',compatibility:'common'};
 assert.throws(()=>k.importSubtitles(source,V));
 const track=k.importSubtitles(source,options);
 assert.match(track.limitations[0],/ignored on 3 cue/);
 assert.equal(track.cues.length,3);
 for(const cue of track.cues){assert.equal(source.slice(cue.span.utf16Start,cue.span.utf16End),cue.text);assert.ok(!cue.text.includes('align:'));}
 assert.equal(k.subtitleCuesAt(source,{...options,timeMs:2500})[0].index,1);
 assert.equal(k.analyzeSubtitleCue(source,{...options,cueIndex:2}).analysis.course.analysis.base.sourceText,'ありがとうございます。');
 for(const setting of ['region:foo','align:wrong','align:center align:left','size:101%','size:100.000001%','size:-1%','size:NaN%','size:0x50%','position:50%,auto','position:50%,center,center','line:2,wrong','line:1000010','vertical:up','style:<x>','line:99.1','foo:bar','position:12.%','size:50% extra','position:20%,line-left\u2028weird']){
   assert.throws(()=>k.importSubtitles(vtt().replace('00:01.000','00:01.000 '+setting),options),undefined,setting);
 }
 assert.throws(()=>k.importSubtitles(srt().replace('00:00:01,000','00:00:01,000 align:center'),{...S,compatibility:'common'}));
 const long=vtt().replace('00:01.000','00:01.000'+' '.repeat(100000)+'\u2028x');
 assert.throws(()=>k.importSubtitles(long,options),/timing line exceeds limit/);
});
test('0.6.1 CLI common mode requires explicit subtitle format and supports selected cue analysis',()=>{
 const pathName=path.join(__dirname,'../examples/subtitles-common.vtt'),args=['--file',pathName,'--subtitles','vtt'];
 assert.equal(cli(...args).status,2);
 const r=cli(...args,'--subtitle-compat','common','--cue','1');
 assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).cue.text,'はい、どうぞ。');
 assert.equal(cli('--text','駅','--subtitle-compat','common').status,2);
 assert.equal(cli(...args,'--subtitle-compat','guess').status,2);
});
