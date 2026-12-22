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
declare const bridge: {VERSION:typeof VERSION;SCHEMA_VERSION:typeof SCHEMA_VERSION;MAX_UTF16:typeof MAX_UTF16;analyze:typeof analyze;listLexemes:typeof listLexemes};
export default bridge;
