import bridge from './src/bridge.cjs';
export const { VERSION, SCHEMA_VERSION, MAX_UTF16, analyze, listLexemes, RICH_SCHEMA_VERSION, analyzeRich, createAnalyzer, richLexiconInfo } = bridge;
export default bridge;
