import bridge from './src/bridge.cjs';
export const { VERSION, SCHEMA_VERSION, MAX_UTF16, analyze, listLexemes, RICH_SCHEMA_VERSION, analyzeRich, createAnalyzer, richLexiconInfo, COURSE_SCHEMA_VERSION, analyzeCourse, courseMapping, contextRequest } = bridge;
export default bridge;
