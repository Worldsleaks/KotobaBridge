import bridge from './src/bridge.cjs';
export const { VERSION, SCHEMA_VERSION, MAX_UTF16, analyze, listLexemes, RICH_SCHEMA_VERSION, analyzeRich, createAnalyzer, richLexiconInfo, COURSE_SCHEMA_VERSION, analyzeCourse, courseMapping, contextRequest, READER_SCHEMA_VERSION, importText, analyzeReader, SUBTITLE_SCHEMA_VERSION, SUBTITLE_LIMITS, importSubtitles, analyzeSubtitleCue, subtitleCuesAt, GAME_PACK_SCHEMA_VERSION, GAME_PACK_LIMITS, buildGamePack, HANDOFF_SCHEMA_VERSION, HANDOFF_MAX_BYTES, contextHandoff, parsePracticeHandoff } = bridge;
export default bridge;
