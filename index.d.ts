export type ProfileState = 'known'|'learning'|'unspecified';
export type TokenKind = 'japanese-word'|'other-word'|'space'|'punctuation'|'symbol';
export type LexicalStatus = 'matched'|'ambiguous'|'unmatched'|'not-applicable';
export interface Profile { schemaVersion: '1.0.0'; knownLexemeIds?: string[]; learningLexemeIds?: string[]; }
export interface Options { profile?: Profile; }
export interface Candidate { id: string; reading: string; pos: string; glossEs: string; profileState: ProfileState; }
export interface Lexeme { id: string; form: string; reading: string; pos: string; glossEs: string; }
export interface Span { utf16Start: number; utf16End: number; codePointStart: number; codePointEnd: number; }
export interface Token { index: number; surface: string; lookupForm: string; kind: TokenKind; span: Span; lexicalStatus: LexicalStatus; profileState: ProfileState|'not-applicable'; candidates: Candidate[]; }
export interface Stats {total:number;japaneseWords:number;otherWords:number;spaces:number;punctuation:number;symbols:number;matched:number;ambiguous:number;unmatched:number;profileKnown:number;profileLearning:number;profileUnspecified:number;}
export interface Analysis {schemaVersion:'1.0.0';engineVersion:string;lexiconVersion:string;language:'ja';sourceText:string;segmentation:{method:'Intl.Segmenter';locale:string;granularity:'word';reproducibility:'runtime-dependent'};profileProvided:boolean;tokens:Token[];stats:Stats;limitations:string[];}
export const VERSION: string;
export const SCHEMA_VERSION: '1.0.0';
export const MAX_UTF16: number;
export function analyze(text:string, options?:Options):Analysis;
export function listLexemes():Lexeme[];


export type Inflection = 'dictionary'|'polite-nonpast'|'polite-negative'|'polite-past'|'polite-past-negative'|'plain-negative'|'plain-past-negative'|'plain-past'|'te';
export type ConjugationClass = 'none'|'godan'|'ichidan'|'suru'|'kuru'|'iku'|'aru'|'i-adjective'|'ii'|'unclassified';
export interface Gloss {lang:'spa'|'eng';text:string;}
export interface AuthoredSource {id:string;name:string;version:string;license:'MIT';sourceUrl:string;attribution:string;}
export interface DictionarySource {id:string;name:string;version:string;sourceSha256:string;sourceUrl:string;converterUrl:string;license:'CC-BY-SA-4.0';licenseUrl:string;licenseStatementUrl:string;attribution:string;}
export interface UsageTags {kanji:string[];kana:string[];misc:string[];field:string[];dialect:string[];}
export interface DictionaryEntry {entryId:string;senseIndex:number;form:string;reading:string;posTags:string[];glosses:Gloss[];usageTags:UsageTags;}
export interface DictionaryPack {schemaVersion:'1.0.0';source:DictionarySource;entries:DictionaryEntry[];}
export interface RichCandidate {id:string;sourceId:string;entryId:string;senseIndex:number|null;lemma:string;lemmaReading:string;surfaceReading:string;posTags:string[];conjugationClass:ConjugationClass;inflection:Inflection;glosses:Gloss[];usageTags:UsageTags;}
export interface RichMatch {index:number;surface:string;lookupForm:string;tokenStart:number;tokenEnd:number;span:Span;status:'candidate'|'ambiguous';overlapsOtherMatches:boolean;candidates:RichCandidate[];}
export interface RichAnalysis {schemaVersion:'2.0.0';engineVersion:string;base:Analysis;sources:(AuthoredSource|DictionarySource)[];matches:RichMatch[];stats:{matches:number;candidates:number;ambiguousMatches:number;overlappingMatches:number;tokensWithAnyMatch:number};limitations:string[];}
export interface RichLexiconInfo {source:AuthoredSource;entries:number;senseIds:number;lookupForms:number;indexedCandidates:number;}
export const RICH_SCHEMA_VERSION:'2.0.0';
export function analyzeRich(text:string,options?:Options):RichAnalysis;
export function createAnalyzer(options:{dictionaryPack:DictionaryPack}):{analyzeRich:typeof analyzeRich};
export function richLexiconInfo():RichLexiconInfo;

declare const bridge: {VERSION:typeof VERSION;SCHEMA_VERSION:typeof SCHEMA_VERSION;MAX_UTF16:typeof MAX_UTF16;analyze:typeof analyze;listLexemes:typeof listLexemes;RICH_SCHEMA_VERSION:typeof RICH_SCHEMA_VERSION;analyzeRich:typeof analyzeRich;createAnalyzer:typeof createAnalyzer;richLexiconInfo:typeof richLexiconInfo;COURSE_SCHEMA_VERSION:typeof COURSE_SCHEMA_VERSION;analyzeCourse:typeof analyzeCourse;courseMapping:typeof courseMapping;contextRequest:typeof contextRequest;READER_SCHEMA_VERSION:typeof READER_SCHEMA_VERSION;importText:typeof importText;analyzeReader:typeof analyzeReader;SUBTITLE_SCHEMA_VERSION:typeof SUBTITLE_SCHEMA_VERSION;SUBTITLE_LIMITS:typeof SUBTITLE_LIMITS;importSubtitles:typeof importSubtitles;analyzeSubtitleCue:typeof analyzeSubtitleCue;subtitleCuesAt:typeof subtitleCuesAt;GAME_PACK_SCHEMA_VERSION:typeof GAME_PACK_SCHEMA_VERSION;GAME_PACK_LIMITS:typeof GAME_PACK_LIMITS;buildGamePack:typeof buildGamePack;HANDOFF_SCHEMA_VERSION:typeof HANDOFF_SCHEMA_VERSION;contextHandoff:typeof contextHandoff;HANDOFF_MAX_BYTES:typeof HANDOFF_MAX_BYTES;parsePracticeHandoff:typeof parsePracticeHandoff;GRAMMAR_SCHEMA_VERSION:typeof GRAMMAR_SCHEMA_VERSION;GRAMMAR_MAX_UTF16:typeof GRAMMAR_MAX_UTF16;analyzeGrammar:typeof analyzeGrammar;GRAMMAR_V2_SCHEMA_VERSION:typeof GRAMMAR_V2_SCHEMA_VERSION;analyzeGrammarV2:typeof analyzeGrammarV2;DIALOGUE_SCHEMA_VERSION:typeof DIALOGUE_SCHEMA_VERSION;DIALOGUE_LIMITS:typeof DIALOGUE_LIMITS;analyzeDialogue:typeof analyzeDialogue;CONSUMER_MANIFEST_VERSION:typeof CONSUMER_MANIFEST_VERSION;consumerManifest:typeof consumerManifest;CONSUMER_MANIFEST_MAX_BYTES:typeof CONSUMER_MANIFEST_MAX_BYTES;parseConsumerManifest:typeof parseConsumerManifest;READER_SESSION_VERSION:typeof READER_SESSION_VERSION;createReaderSession:typeof createReaderSession;EDITORIAL_SCHEMA_VERSION:typeof EDITORIAL_SCHEMA_VERSION;EDITORIAL_INPUT_MAX_BYTES:typeof EDITORIAL_INPUT_MAX_BYTES;buildEditorialPacket:typeof buildEditorialPacket;editorialHandoff:typeof editorialHandoff;CONTEXT_REVIEW_LIMITS:typeof CONTEXT_REVIEW_LIMITS;analyzeEditorialContext:typeof analyzeEditorialContext;DISAMBIGUATION_LIMITS:typeof DISAMBIGUATION_LIMITS;disambiguateContext:typeof disambiguateContext;REGISTER_LIMITS:typeof REGISTER_LIMITS;analyzeGrammarRegister:typeof analyzeGrammarRegister;SYNTAX_LIMITS:typeof SYNTAX_LIMITS;analyzeCompoundSyntax:typeof analyzeCompoundSyntax;SEMANTIC_LIMITS:typeof SEMANTIC_LIMITS;analyzeSemanticScope:typeof analyzeSemanticScope;analyzePredicateHypotheses:typeof analyzePredicateHypotheses;analyzeDiscourseContext:typeof analyzeDiscourseContext;analyzeDiscourseVariants:typeof analyzeDiscourseVariants;INTEGRATED_LEARNING_LIMITS:typeof INTEGRATED_LEARNING_LIMITS;integratedManifest:typeof integratedManifest;buildLearningPacket:typeof buildLearningPacket;learningHandoff:typeof learningHandoff};
export default bridge;

export interface CourseLink {matchIndex:number;candidateIndex:number;conceptIds:string[];}
export interface CourseAnalysis {schemaVersion:'1.0.0';mappingVersion:'1.0.0';analysis:RichAnalysis;links:CourseLink[];limitations:string[];}
export const COURSE_SCHEMA_VERSION:'1.0.0';
export function analyzeCourse(text:string,options?:Options):CourseAnalysis;
export function courseMapping():{mappingVersion:'1.0.0';curriculum:'kanaforge-genki-aligned-g1';conceptIds:string[]};

export interface ContextSelection {matchIndex:number;candidateIndex:number;}
export interface ContextRequest {schemaVersion:'1.0.0';mappingVersion:'1.0.0';selectionCount:number;conceptIds:string[];limitations:string[];}
export function contextRequest(text:string,selections:ContextSelection[]):ContextRequest;

export type FuriganaMode = 'off'|'unambiguous'|'selected';
export type ReaderOptions = {profile?:Profile} & ({furigana?:'off'|'unambiguous';selections?:never}|{furigana:'selected';selections:ContextSelection[]});
export interface ReaderAnnotation {matchIndex:number;candidateIndex:number;reading:string|null;provenance:'explicit'|'single-nonoverlapping-candidate';}
export interface ReaderSegment {surface:string;span:Span;annotation:ReaderAnnotation|null;}
export interface ReaderAnalysis {schemaVersion:'1.0.0';furigana:FuriganaMode;course:CourseAnalysis;segments:ReaderSegment[];limitations:string[];}
export const READER_SCHEMA_VERSION:'1.0.0';
export function importText(input:string|Uint8Array):string;
export function analyzeReader(input:string|Uint8Array,options?:ReaderOptions):ReaderAnalysis;

export type SubtitleFormat = 'srt'|'vtt';
export type SubtitleCompatibility = 'strict'|'common';
export interface SubtitleCue {index:number;identifier:string|null;startMs:number;endMs:number;text:string;span:Span;}
export interface SubtitleTrack {schemaVersion:'1.0.0';format:SubtitleFormat;sourceLengthUtf16:number;sourceLengthCodePoints:number;ignoredNotes:number;cues:SubtitleCue[];limitations:string[];}
export interface SubtitleCueAnalysis {schemaVersion:'1.0.0';format:SubtitleFormat;cue:SubtitleCue;analysis:ReaderAnalysis;}
export const SUBTITLE_SCHEMA_VERSION:'1.0.0';
export const SUBTITLE_LIMITS:Readonly<{utf16:number;lines:number;cues:number;cueUtf16:number;identifierUtf16:number;timeMs:number}>;
export function importSubtitles(input:string|Uint8Array,options:{format:SubtitleFormat;compatibility?:SubtitleCompatibility}):SubtitleTrack;
export function analyzeSubtitleCue(input:string|Uint8Array,options:{format:SubtitleFormat;compatibility?:SubtitleCompatibility;cueIndex:number;readerOptions?:ReaderOptions}):SubtitleCueAnalysis;
export function subtitleCuesAt(input:string|Uint8Array,options:{format:SubtitleFormat;compatibility?:SubtitleCompatibility;timeMs:number}):SubtitleCue[];

export interface GamePackSource {schemaVersion:'1.0.0';packId:string;lines:{id:string;text:string}[];}
export interface GameCandidate {id:string;lemma:string;lemmaReading:string;reading:string;pos:string;inflection:Inflection;glossEs:string;conceptIds:string[];}
export interface GameHint {index:number;surface:string;span:Span;overlaps:boolean;candidates:GameCandidate[];}
export interface GameLine {id:string;text:string;hints:GameHint[];}
export interface GamePack {schemaVersion:'1.0.0';packId:string;engineVersion:string;lexiconVersion:string;mappingVersion:'1.0.0';curriculum:'kanaforge-genki-aligned-g1';language:'ja';runtime:{node:string;icu:string;unicode:string};lines:GameLine[];stats:{lines:number;sourceUtf16:number;hints:number;candidates:number};limitations:string[];}
export const GAME_PACK_SCHEMA_VERSION:'1.0.0';
export const GAME_PACK_LIMITS:Readonly<{inputBytes:number;outputBytes:number;lines:number;lineUtf16:number;totalUtf16:number;hintsPerLine:number;candidatesPerLine:number;hints:number;candidates:number;candidatesPerHint:number;idLength:number}>;
export function buildGamePack(input:GamePackSource):GamePack;

export const HANDOFF_SCHEMA_VERSION:'1.0.0';
export interface PracticeHandoff {schemaVersion:'1.0.0';kind:'practice-context';requestId:string;createdAt:number;source:'reader'|'game';curriculum:'kanaforge-genki-aligned-g1';curriculumVersion:'1.0.0';context:ContextRequest;}
export function contextHandoff(text:string,selections:ContextSelection[],metadata:{requestId:string;createdAt:number;source:'reader'}):PracticeHandoff;

export const HANDOFF_MAX_BYTES:4096;
export function parsePracticeHandoff(input:string|Uint8Array):PracticeHandoff;

export const GRAMMAR_SCHEMA_VERSION:'1.0.0';
export const GRAMMAR_MAX_UTF16:4000;
export interface GrammarRole {role:string;surface:string;span:Span;}
export interface GrammarSentence {span:Span;status:'matched'|'ambiguous'|'unrecognized';frame:{id:string;roles:GrammarRole[]}|null;}
export interface GrammarAnalysis {schemaVersion:'1.0.0';engineVersion:string;sourceText:string;sentences:GrammarSentence[];limitations:string[];}
export function analyzeGrammar(text:string):GrammarAnalysis;

export const GRAMMAR_V2_SCHEMA_VERSION:'2.0.0';
export interface GrammarAnalysisV2 extends Omit<GrammarAnalysis,'schemaVersion'> {schemaVersion:'2.0.0';}
export function analyzeGrammarV2(text:string):GrammarAnalysisV2;

export const DIALOGUE_SCHEMA_VERSION:'1.0.0';
export const DIALOGUE_LIMITS:Readonly<{turns:32;turnUtf16:1000;totalUtf16:4000;sentenceUtf16:160}>;
export interface DialogueTurnInput {speaker:string;text:string;}
export interface DialogueClause {span:Span;frame:{id:string;roles:GrammarRole[]};}
export type DialogueConnectorKind='reason-marker'|'contrast-marker'|'additive-marker'|'sequence-marker'|'contrast-discourse-marker'|'te-link'|'affirmative-reply-marker'|'negative-reply-marker';
export interface DialogueSentence {span:Span;status:'simple'|'compound'|'linked'|'reply'|'ambiguous'|'unrecognized';clauses:DialogueClause[];connector:{kind:DialogueConnectorKind;surface:string;span:Span}|null;}
export interface DialogueAnalysis {schemaVersion:'1.0.0';engineVersion:string;turns:{speaker:string;text:string;sentences:DialogueSentence[]}[];exchanges:{questionTurn:number;questionSentence:number;replyTurn:number;replySentence:number;kind:'location-topic-reply'|'explicit-reply-marker'}[];limitations:string[];}
export function analyzeDialogue(turns:DialogueTurnInput[]):DialogueAnalysis;

export const CONSUMER_MANIFEST_VERSION:'1.0.0';
export interface ConsumerManifest {
 schemaVersion:'1.0.0';kind:'bridge-consumer-manifest';engine:'kotobabridge';engineVersion:string;
 curriculumVersion:'1.0.0';mapping:ReturnType<typeof courseMapping>;
 contracts:{course:'1.0.0';contextRequest:'1.0.0';practiceHandoff:'1.0.0';reader:'1.0.0';gamePack:'1.0.0';grammarV1:'1.0.0';grammarV2:'2.0.0';dialogue:'1.0.0'};
 limits:{handoffBytes:number};
}
export function consumerManifest():ConsumerManifest;

export const CONSUMER_MANIFEST_MAX_BYTES:8192;
export interface ConsumerManifestWire {
 schemaVersion:'1.0.0';kind:'bridge-consumer-manifest';engine:'kotobabridge';engineVersion:string;
 curriculumVersion:string;mapping:{mappingVersion:string;curriculum:string;conceptIds:string[]};
 contracts:{[K in keyof ConsumerManifest['contracts']]:string};limits:{handoffBytes:number};
}
export function parseConsumerManifest(input:string|Uint8Array):ConsumerManifestWire;

export const READER_SESSION_VERSION:'1.0.0';
declare const readerChoiceBrand:unique symbol;
export interface ReaderSessionChoice {
 readonly [readerChoiceBrand]:true;
 readonly matchIndex:number;readonly candidateIndex:number;readonly surface:string;readonly span:Readonly<Span>;
 readonly candidateId:string;readonly sourceId:string;readonly reading:string;readonly conceptIds:readonly string[];
}
export type ReaderSessionView<T> = T extends readonly (infer U)[] ? readonly ReaderSessionView<U>[] : T extends object ? {readonly [K in keyof T]:ReaderSessionView<T[K]>}:T;
export interface ReaderSession {
 readonly apiVersion:'1.0.0';readonly view:ReaderSessionView<ReaderAnalysis>;readonly choices:readonly ReaderSessionChoice[];
 close():void;
 annotate(handles:readonly ReaderSessionChoice[]):ReaderSessionView<ReaderAnalysis>;
 handoff(handles:readonly ReaderSessionChoice[],metadata:{requestId:string;createdAt:number;source:'reader'}):PracticeHandoff;
}
export function createReaderSession(input:string|Uint8Array):ReaderSession;

export const EDITORIAL_SCHEMA_VERSION:'1.0.0';
export const EDITORIAL_INPUT_MAX_BYTES:16384;
export interface EditorialSource {schemaVersion:'1.0.0';packId:string;lines:readonly [{id:'line';text:string}]}
export interface EditorialConfirmation {schemaVersion:'1.0.0';packetDigest:string;selections:readonly {matchIndex:number;candidateIndex:number}[];requestId:string;createdAt:number}
export interface EditorialPacket {schemaVersion:'1.0.0';kind:'editorial-candidate-packet';packetDigest:string;pack:ReturnType<typeof buildGamePack>}
export function buildEditorialPacket(source:EditorialSource):EditorialPacket;
export function editorialHandoff(source:EditorialSource,confirmation:EditorialConfirmation):PracticeHandoff;

export const PASSAGE_SCHEMA_VERSION:'1.0.0';
export const PASSAGE_LIMITS:Readonly<{inputBytes:32768;outputBytes:2097152;turns:8;turnUtf16:512;totalUtf16:3072;selections:12}>;
export interface PassageSource {schemaVersion:'1.0.0';passageId:string;turns:readonly {id:string;speaker:string;text:string}[]}
export interface PassageConfirmation {schemaVersion:'1.0.0';packetDigest:string;selections:readonly {lineId:string;matchIndex:number;candidateIndex:number}[];requestId:string;createdAt:number}
export interface PassagePacket {schemaVersion:'1.0.0';kind:'editorial-passage-packet';packetDigest:string;pack:ReturnType<typeof buildGamePack>;dialogue:ReturnType<typeof analyzeDialogue>;review:{lineId:string;linkedHints:number;ambiguousHints:number;overlappingHints:number;unmatchedSentences:number}[]}
export function buildPassagePacket(source:PassageSource):PassagePacket;
export function passageHandoff(source:PassageSource,confirmation:PassageConfirmation):PracticeHandoff;

export const CORPUS_SCHEMA_VERSION:'1.0.0';
export const CORPUS_LIMITS:Readonly<{inputBytes:131072;outputBytes:131072;entries:16;turns:32;totalUtf16:8192;expectedConcepts:13}>;
export interface CorpusSource {schemaVersion:'1.0.0';corpusId:string;entries:readonly {id:string;lesson:number;expectedConceptIds:readonly string[];source:PassageSource}[]}
export type CorpusReviewFlag='no-linked-hints'|'lexical-ambiguity'|'overlapping-hints'|'unmatched-sentences'|'no-analyzed-sentences'|'expected-concept-not-candidate'|'later-lesson-candidate'|'repeated-passage';
export interface CorpusCounts {turns:number;sourceUtf16:number;hints:number;candidates:number;linkedHints:number;ambiguousHints:number;overlappingHints:number;sentences:number;unmatchedSentences:number;exchanges:number}
export interface CorpusEntryAudit {entryId:string;lesson:number;counts:CorpusCounts;expectedConceptIds:string[];candidateConceptIds:string[];absentExpectedConceptIds:string[];laterLessonCandidateIds:string[];duplicateOf:string|null;flags:CorpusReviewFlag[]}
export interface CorpusAudit {schemaVersion:'1.0.0';kind:'editorial-corpus-audit';corpusId:string;totals:CorpusCounts & {entries:number;entriesWithReviewFlags:number};candidateConceptIds:string[];entries:CorpusEntryAudit[];limitations:string[]}
export function auditCorpus(source:CorpusSource):CorpusAudit;

export interface CorpusConceptCoverage {conceptId:string;expectedEntries:number;candidateEntries:number;distinctCandidatePassages:number;matchedExpectedEntries:number;missingExpectedEntries:number;otherLessonExpectedEntries:number;otherLessonCandidateEntries:number}
export interface CorpusLessonCoverage {lesson:number;mappingStatus:'mapped'|'unmapped';entries:number;distinctPassages:number;entriesWithReviewFlags:number;unmatchedSentences:number;concepts:CorpusConceptCoverage[]}
export interface CorpusCoverage {schemaVersion:'1.0.0';kind:'editorial-corpus-coverage';corpusId:string;mappingVersion:string;curriculum:string;entries:number;distinctPassages:number;lessons:CorpusLessonCoverage[];limitations:string[]}
export function mapCorpusCoverage(source:CorpusSource):CorpusCoverage;

export type EditorialCorpusSource=Omit<CorpusSource,'schemaVersion'>&{schemaVersion:'2.0.0'};
export type EditorialCorpusCoverage=Omit<CorpusCoverage,'schemaVersion'|'kind'|'mappingVersion'>&{schemaVersion:'2.0.0';kind:'editorial-corpus-coverage-v2';mappingVersion:'2.0.0'};
export function editorialCoverageMapping():{mappingVersion:'2.0.0';curriculum:string;conceptIds:string[]};
export function mapEditorialCoverage(source:EditorialCorpusSource):EditorialCorpusCoverage;

export const CONTEXT_REVIEW_LIMITS:Readonly<{sentences:128;perTurn:64;sentenceUtf16:160;outputBytes:524288}>;
export interface EditorialContextSentence {span:Span;status:'quarantined'|'ambiguous'|'supported'|'unrecognized';act:'unknown'|'reply-marker'|'question'|'request'|'statement';legacyStatus:string;frames:string[];lexicalConceptIds:string[];patternConceptIds:string[];patternRules:string[];ambiguousLexicalHints:number}
export interface EditorialContextLink {fromTurn:number;fromSentence:number;toTurn:number;toSentence:number;kind:'additive-marker'|'sequence-marker'|'contrast-discourse-marker'|'question-reply-marker'|'location-topic-reply'|'adjacent-pattern-repeat';sharedConceptIds:string[]}
export interface EditorialContextReview {schemaVersion:'1.0.0';kind:'editorial-context-review';turns:{turnIndex:number;sentences:EditorialContextSentence[]}[];links:EditorialContextLink[];limitations:string[]}
export function analyzeEditorialContext(source:PassageSource):EditorialContextReview;

export const DISAMBIGUATION_LIMITS:Readonly<{reviews:256;outputBytes:524288}>;
export interface ContextDisambiguationHint {span:Span;candidateIds:string[];status:'preferred'|'overlapping'|'unresolved';preferredId:string|null;rule:string|null;construction:'object-verb'|'destination-verb'|'location-existence'|'subject-need'|'subject-adjective'|null}
export interface ContextDisambiguationSentence {sentenceIndex:number;span:Span;status:'quarantined'|'grammar-ambiguous'|'contextual-preference'|'unresolved'|'no-ambiguous-hints';reviews:ContextDisambiguationHint[]}
export interface ContextDisambiguation {schemaVersion:'1.0.0';kind:'editorial-context-disambiguation';turns:{turnIndex:number;sentences:ContextDisambiguationSentence[]}[];limitations:string[]}
export function disambiguateContext(source:PassageSource):ContextDisambiguation;

export const REGISTER_LIMITS:Readonly<{sentences:128;perTurn:64;sentenceUtf16:160;outputBytes:524288}>;
export type RegisterLabel='plain'|'polite'|'honorific-form'|'humble-form';
export interface RegisterForm {construction:'nominal'|'na-adjective'|'i-adjective'|'verb'|'te-iru'|'request'|'honorific'|'humble'|'question';tense:'nonpast'|'past'|'unspecified';polarity:'affirmative'|'negative';register:RegisterLabel;variant:'standard'|'contracted';questionMarked:boolean}
export interface RegisterAlternative {surface:string;register:RegisterLabel;variant:'standard'|'contracted'}
export interface GrammarRegisterReview {schemaVersion:'1.0.0';kind:'editorial-grammar-register-review';turns:{turnIndex:number;sentences:{span:Span;status:'matched'|'unrecognized'|'quarantined';form:RegisterForm|null;alternatives:RegisterAlternative[]}[]}[];limitations:string[]}
export function analyzeGrammarRegister(source:PassageSource):GrammarRegisterReview;

export const SYNTAX_LIMITS:Readonly<{sentences:128;perTurn:64;sentenceUtf16:192;outputBytes:524288}>;
export type SyntaxRelation='reason'|'condition'|'contrast'|'simultaneous'|'before'|'after'|'sequence'|'noun-modification';
export interface SyntaxStructure {kind:'subordination'|'coordination'|'relative';relation:SyntaxRelation;left:Span;marker:Span|null;separator:Span|null;right:Span}
export interface CompoundSyntaxReview {schemaVersion:'1.0.0';kind:'editorial-compound-syntax-review';turns:{turnIndex:number;sentences:{span:Span;status:'matched'|'unrecognized'|'quarantined';structure:SyntaxStructure|null}[]}[];limitations:string[]}
export function analyzeCompoundSyntax(source:PassageSource):CompoundSyntaxReview;

export const SEMANTIC_LIMITS:typeof SYNTAX_LIMITS;
export interface ScopedPredicate {role:'dependent-or-first'|'matrix-or-second';region:Span;predicate:Span;tense:'nonpast'|'past'|'dependent'|'conditional';polarity:'affirmative'|'negative';modality:'unmarked'|'permission'|'prohibition'|'obligation'|'desire'|'possibility';cue:Span|null}
export interface SemanticScopeReview {schemaVersion:'1.0.0';kind:'editorial-semantic-scope-review';turns:{turnIndex:number;sentences:{span:Span;status:'matched'|'unrecognized'|'quarantined';relation:SyntaxRelation|null;predicates:ScopedPredicate[]}[]}[];limitations:string[]}
export function analyzeSemanticScope(source:PassageSource):SemanticScopeReview;

export type HypothesisRelation=SyntaxRelation|'reported-content'|'coordination-unspecified';
export interface PredicateHypothesisReview {schemaVersion:'1.0.0';kind:'editorial-predicate-hypotheses-review';turns:{turnIndex:number;sentences:{span:Span;status:'single-reviewed'|'ambiguous'|'unrecognized'|'quarantined';predicates:Span[];ambiguity:'temporal-attachment'|'subject-attachment'|'connector-role'|null;cue:Span|null;hypotheses:{from:0;to:1;relation:HypothesisRelation;cueTarget:0|1|null}[]}[]}[];limitations:string[]}
export function analyzePredicateHypotheses(source:PassageSource):PredicateHypothesisReview;

export interface DiscourseSentenceRef {turnIndex:number;sentenceIndex:number;span:Span}
export interface DiscourseContextReview {schemaVersion:'1.0.0';kind:'editorial-discourse-context-review';pairs:{from:DiscourseSentenceRef;to:DiscourseSentenceRef;scope:'within-turn'|'between-turns';status:'reviewed'|'ambiguous'|'unrecognized'|'quarantined';relation:'reason'|'contrast'|'sequence'|'anaphoric-reference'|'explicit-reference'|'place-reference'|'reply-affirmation'|'reply-denial'|'answer-fragment'|'omitted-object'|null;cue:Span|null;candidates:Span[]}[];limitations:string[]}
export function analyzeDiscourseContext(source:PassageSource):DiscourseContextReview;

export interface DiscourseVariantFrame {kind:'i-adjective'|'na-adjective'|'preference'|'comparison'|'discourse-relation';topic:string;feature:string;polarity:'affirmative'|'negative';tense:'nonpast'|'past';direction:'a'|'b'|null;register:'plain'|'polite'|'mixed';construction:string}
export interface DiscourseVariantsReview {schemaVersion:'1.0.0';kind:'editorial-discourse-variants-review';units:{refs:DiscourseSentenceRef[];status:'reviewed'|'unrecognized'|'quarantined';frame:DiscourseVariantFrame|null}[];comparisons:{from:number;to:number;status:'same-reviewed-content'|'polarity-change'|'tense-change'|'reversed-direction'|'multiple-differences';differences:('polarity'|'tense'|'direction')[];formChanges:('register'|'construction')[]}[];limitations:string[]}
export function analyzeDiscourseVariants(source:PassageSource):DiscourseVariantsReview;

export interface IntegratedLearningManifest {schemaVersion:'1.0.0';kind:'integrated-learning-manifest';engine:'kotobabridge';engineVersion:string;curriculum:'kanaforge-genki-aligned-g1';curriculumVersion:'1.0.0';mappingVersion:'3.0.0';conceptIds:string[];limits:{selections:12;handoffBytes:4096}}
export interface IntegratedLearningCandidate {index:number;turnIndex:number;span:Span;source:'lexical'|'reviewed-clause'|'reviewed-variant';conceptId:string;rule:string;label:string}
export interface IntegratedLearningPacket {schemaVersion:'1.0.0';kind:'integrated-learning-packet';packetDigest:string;passageDigest:string;manifest:IntegratedLearningManifest;candidates:IntegratedLearningCandidate[];exposedConceptIds:string[]}
export interface IntegratedReadingContext {schemaVersion:'1.0.0';kind:'integrated-reading-context';engineVersion:string;curriculum:'kanaforge-genki-aligned-g1';curriculumVersion:'1.0.0';mappingVersion:'3.0.0';requestId:string;createdAt:number;focusConceptIds:string[];exposedConceptIds:string[]}
export const INTEGRATED_LEARNING_LIMITS:Readonly<{candidates:2048;selections:12;packetBytes:2097152;handoffBytes:4096}>;
export function integratedManifest():IntegratedLearningManifest;
export function buildLearningPacket(source:PassageSource):IntegratedLearningPacket;
export function learningHandoff(source:PassageSource,confirmation:{schemaVersion:'1.0.0';packetDigest:string;candidateIndices:readonly number[];requestId:string;createdAt:number}):IntegratedReadingContext;
