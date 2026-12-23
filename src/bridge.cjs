'use strict';
const lexicon = require('./lexicon.cjs');
const VERSION = '0.27.0';
const SCHEMA_VERSION = '1.0.0';
const MAX_UTF16 = 20000;
const MAX_PROFILE_IDS = 5000;
const JAPANESE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
const SPACE = /^\s+$/u;
const PUNCTUATION = /^\p{P}+$/u;
const ID = /^kb\.lex\.[a-z][a-z0-9-]{0,62}$/;
const byForm = new Map();
const knownIds = new Set(lexicon.entries.map(e => e.id));
for (const entry of lexicon.entries) {
 const key = entry.form.normalize('NFKC');
 const matches = byForm.get(key) || [];
 matches.push(entry);
 byForm.set(key, matches);
}
const {wellFormed}=require('./text-input.cjs');
function idSet(value, name) {
 if (value === undefined) return new Set();
 if (!Array.isArray(value) || value.length > MAX_PROFILE_IDS)
   throw new TypeError(name+' must be an array of at most '+MAX_PROFILE_IDS+' IDs');
 const result = new Set();
 for(const id of value){
   if(typeof id!=='string' || !ID.test(id) || !knownIds.has(id))
     throw new TypeError(name+' contains an invalid or unknown lexeme ID');
   if(result.has(id)) throw new TypeError(name+' contains a duplicated ID');
   result.add(id);
 }
 return result;
}
function parseOptions(options) {
 if (options === undefined) options = {};
 if (!options || typeof options !== 'object' || Array.isArray(options))
   throw new TypeError('options must be an object');
 for(const key of Object.keys(options)) if(!['profile'].includes(key))
   throw new TypeError('unsupported option: '+key);
 if(options.profile===undefined) return {provided:false, known:new Set(), learning:new Set()};
 const p=options.profile;
 if(!p||typeof p!=='object'||Array.isArray(p)) throw new TypeError('profile must be an object');
 for(const key of Object.keys(p)) if(!['schemaVersion','knownLexemeIds','learningLexemeIds'].includes(key))
   throw new TypeError('unsupported profile field: '+key);
 if(p.schemaVersion!==SCHEMA_VERSION) throw new TypeError('unsupported profile schemaVersion');
 const known=idSet(p.knownLexemeIds,'knownLexemeIds');
 const learning=idSet(p.learningLexemeIds,'learningLexemeIds');
 for(const id of known) if(learning.has(id)) throw new TypeError('profile contains contradictory states');
 return {provided:true,known,learning};
}
function classify(surface, wordLike) {
 if (SPACE.test(surface)) return 'space';
 if (PUNCTUATION.test(surface)) return 'punctuation';
 if (wordLike) return JAPANESE.test(surface) ? 'japanese-word' : 'other-word';
 return 'symbol';
}
/**
 * Segment exact original text. Lexical matches are candidates, not a
 * morphological parse, contextual sense resolution or proficiency assessment.
 */
function analyze(text, options) {
 if(typeof text !== 'string') throw new TypeError('text must be a string');
 if(text.length > MAX_UTF16) throw new RangeError('text exceeds '+MAX_UTF16+' UTF-16 code units');
 if(!wellFormed(text)) throw new TypeError('text contains unpaired UTF-16 surrogates');
 const profile=parseOptions(options);
 if (typeof Intl.Segmenter !== 'function' || Intl.Segmenter.supportedLocalesOf(['ja']).length!==1)
   throw new Error('Japanese Intl.Segmenter support is required; no silent fallback');
 const segmenter = new Intl.Segmenter('ja', {granularity:'word'});
 const tokens=[];
 const stats={total:0,japaneseWords:0,otherWords:0,spaces:0,punctuation:0,symbols:0,
              matched:0,ambiguous:0,unmatched:0,profileKnown:0,profileLearning:0,profileUnspecified:0};
 let cp=0;
 for(const part of segmenter.segment(text)){
   const surface=part.segment, start=part.index, end=start+surface.length;
   const cpEnd=cp+[...surface].length;
   const kind=classify(surface,part.isWordLike);
   const normalized=surface.normalize('NFKC');
   const matches=kind==='japanese-word' ? (byForm.get(normalized)||[]) : [];
   // Return fresh objects: no shared mutable state between calls.
   const candidates=matches.map(({id,reading,pos,glossEs})=>({
     id,reading,pos,glossEs,profileState:profile.known.has(id)?'known':profile.learning.has(id)?'learning':'unspecified'
   }));
   let lexicalStatus='not-applicable', profileState='not-applicable';
   stats.total++;
   if(kind==='japanese-word'){
     stats.japaneseWords++;
     if(!candidates.length){lexicalStatus='unmatched';stats.unmatched++;}
     else if(candidates.length>1){lexicalStatus='ambiguous';stats.ambiguous++;}
     else {lexicalStatus='matched';stats.matched++;profileState=candidates[0].profileState;
       stats[profileState==='known'?'profileKnown':profileState==='learning'?'profileLearning':'profileUnspecified']++;}
   } else stats[{ 'other-word':'otherWords',space:'spaces',punctuation:'punctuation',symbol:'symbols'}[kind]]++;
   tokens.push({index:tokens.length,surface,lookupForm:normalized,kind,
     span:{utf16Start:start,utf16End:end,codePointStart:cp,codePointEnd:cpEnd},
     lexicalStatus,profileState,candidates});
   cp=cpEnd;
 }
 return {
   schemaVersion:SCHEMA_VERSION, engineVersion:VERSION, lexiconVersion:lexicon.version,
   language:'ja', sourceText:text,
   segmentation:{method:'Intl.Segmenter', locale:segmenter.resolvedOptions().locale, granularity:'word',
     reproducibility:'runtime-dependent'},
   profileProvided:profile.provided, tokens, stats,
   limitations:[
     'Word boundaries depend on runtime ICU and Unicode data.',
     'Exact seed-lexicon matches are possible senses, not a contextual morphological parse.',
     'Profile states are supplied by the caller, not proficiency measurements.',
     'Unmatched tokens are outside this small lexicon or segmentation, not necessarily unknown to the learner.'
   ]
 };
}
function listLexemes(){
 return lexicon.entries.map(entry=>({...entry}));
}
const rich=require('./rich.cjs').createRichAPI(analyze);
const course=require('./course.cjs').createCourseAPI(rich.analyzeRich);
const reader=require('./reader.cjs').createReaderAPI(course.analyzeCourse,MAX_UTF16,wellFormed);
const subtitles=require('./subtitles.cjs').createSubtitleAPI(reader.analyzeReader,wellFormed);
const handoff=require('./handoff.cjs').createHandoffAPI(course.contextRequest,course.courseMapping,wellFormed);
const session=require('./reader-session.cjs').createReaderSessionAPI(reader);
const gamePack=require('./game-pack.cjs').createGamePackAPI(course.analyzeCourse,course.courseMapping,rich.richLexiconInfo,VERSION);
const editorial=require('./editorial.cjs').createEditorialAPI(gamePack.buildGamePack);
const grammar=require('./grammar.cjs').createGrammarAPI(rich.analyzeRich,VERSION,wellFormed);
const dialogue=require('./dialogue.cjs').createDialogueAPI(grammar,VERSION,wellFormed);
const passage=require('./passage.cjs').createPassageAPI(gamePack.buildGamePack,dialogue.analyzeDialogue);
const corpus=require('./corpus.cjs').createCorpusAPI(passage.buildPassagePacket,course.courseMapping);
const {EDITORIAL_PATTERN_CONCEPTS,editorialPatterns}=require('./editorial-patterns.cjs');
function editorialCoverageMapping(){const old=course.courseMapping();return {mappingVersion:'2.0.0',curriculum:old.curriculum,conceptIds:[...old.conceptIds,...EDITORIAL_PATTERN_CONCEPTS].sort()};}
const extendedCorpus=require('./corpus.cjs').createCorpusAPI(passage.buildPassagePacket,editorialCoverageMapping,editorialPatterns);
const mapEditorialCoverage=extendedCorpus.mapCorpusCoverage;
const editorialContext=require('./editorial-context.cjs').createEditorialContextAPI(passage.buildPassagePacket,grammar);
const consumer=require('./consumer.cjs').createConsumerAPI({version:VERSION,courseMapping:course.courseMapping,courseVersion:course.COURSE_SCHEMA_VERSION,contextVersion:'1.0.0',readerVersion:reader.READER_SCHEMA_VERSION,handoffVersion:handoff.HANDOFF_SCHEMA_VERSION,handoffBytes:handoff.HANDOFF_MAX_BYTES,packVersion:gamePack.GAME_PACK_SCHEMA_VERSION,grammarVersion:grammar.GRAMMAR_SCHEMA_VERSION,grammarV2Version:grammar.GRAMMAR_V2_SCHEMA_VERSION,dialogueVersion:dialogue.DIALOGUE_SCHEMA_VERSION,wellFormed});
const {analyzeDependent,...publicGrammar}=grammar;
const contextDisambiguation=require('./context-disambiguation.cjs').createContextDisambiguationAPI(passage.buildPassagePacket,editorialContext.analyzeEditorialContext);
const {REGISTER_LIMITS,analyzeGrammarRegister}=require('./grammar-register.cjs');
const {SYNTAX_LIMITS,analyzeCompoundSyntax}=require("./compound-syntax.cjs");
const {SEMANTIC_LIMITS,analyzeSemanticScope}=require("./semantic-scope.cjs");
const {analyzePredicateHypotheses}=require("./predicate-hypotheses.cjs");
const {analyzeDiscourseContext}=require("./discourse-context.cjs");
const {analyzeDiscourseVariants}=require("./discourse-variants.cjs");
const integrated=require("./integrated-learning.cjs").createIntegratedLearning(passage.buildPassagePacket,course.courseMapping,VERSION);
module.exports=Object.freeze({...integrated,VERSION,SCHEMA_VERSION,MAX_UTF16,analyze,listLexemes,...rich,...course,...reader,...subtitles,...gamePack,...handoff,...publicGrammar,...dialogue,...consumer,...session,...editorial,...passage,...corpus,editorialCoverageMapping,mapEditorialCoverage,...editorialContext,...contextDisambiguation,REGISTER_LIMITS,analyzeGrammarRegister,SYNTAX_LIMITS,analyzeCompoundSyntax,SEMANTIC_LIMITS,analyzeSemanticScope,analyzePredicateHypotheses,analyzeDiscourseContext,analyzeDiscourseVariants});
