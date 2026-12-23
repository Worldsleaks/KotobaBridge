<div align="center">

# KotobaBridge · 言葉の橋

<img src="assets/kotobabridge-logo.png" alt="KotobaBridge — illustrated Japanese bridge across a river" width="320">

**Japanese text analysis for immersive learning · v0.27.0**

A small, local-first bridge between Japanese encountered in everyday life and learning software.

[![MIT](https://img.shields.io/badge/license-MIT-0d9488?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.27.0-2ea44f?style=flat-square)](CHANGELOG.md)
[![CI](https://github.com/Worldsleaks/KotobaBridge/actions/workflows/ci.yml/badge.svg)](https://github.com/Worldsleaks/KotobaBridge/actions/workflows/ci.yml)

</div>

## 0.27.0 — Integrated Learning Engine

Integrated reading manifest (29 mapped concepts), local digest-bound learning packet, 91 exact reviewed clauses and existing reviewed variants, explicit concept selection, conservative possible-exposure set, and a private handoff for KanaForge 0.51.0. [Contract](docs/INTEGRATED-LEARNING.md).

## 0.26.0 — Closed-template discourse variants

1,550 generated closed-template single-sentence forms and four reviewed two-sentence structures; compare explicit predicate, polarity, tense, comparison direction and construction across bounded same-speaker discourse. [Contract](docs/DISCOURSE-VARIANTS.md).

## 0.25.1 — Discourse boundary and reference audit

Six additional explicit reference/ellipsis controls (18 reviewed pairs total). Reject orphan punctuation or ignored prefixes at adjacency boundaries; 228 negative mutations and 256 exact differential passages. [Contract](docs/DISCOURSE-CONTEXT.md) · [Audit](docs/AUDIT-0.25.1.md).

## 0.25.0 — Adjacent discourse context

Twelve authored adjacent sentence pairs covering explicit discourse connectors, anaphoric candidates, location references, question/reply fragments and omitted objects. Speaker-aware links and original offsets; no inferred truth or automatic handoff. [Contract](docs/DISCOURSE-CONTEXT.md).

## 0.24.1 — Uncertainty and alternative interpretation audit

Six explicit contrast controls; conservative abstention on orphan question punctuation across line breaks. Ten ambiguous surfaces retained; 502 negative mutations and 256 exact differential passages. [Contract](docs/PREDICATE-HYPOTHESES.md) · [Audit](docs/AUDIT-0.24.1.md).

## 0.24.0 — Alternative predicate hypotheses

Ten exact authored ambiguous surfaces with temporal/subject attachment and connector-role alternatives; 62 existing scoped examples project one reviewed reading. Original Unicode spans, no ranking or factual inference. [Contract](docs/PREDICATE-HYPOTHESES.md).

## 0.23.1 — Semantic contradiction audit

62 exact surfaces. Distinguish negative permission, positive prohibition/obligation and positive/negative possibility; abstain on explicitly marked questions and unsupported scope. 496 negative mutations and 256 exact differential passages. [Contract](docs/SEMANTIC-SCOPE.md) · [Audit](docs/AUDIT-0.23.1.md).

## 0.23.0 — Scoped compound semantics

45 exact reviewed surfaces with predicate-local polarity, surface tense and explicit modality (permission, prohibition, obligation, desire). Conditional and dependent forms do not entail actual past events; original spans and abstention. [Contract](docs/SEMANTIC-SCOPE.md).

## 0.22.1 — Syntax ambiguity and false-positive audit

96 authored surfaces; exact temporal てから distinguished from causal から, added relative and conditional examples, quarantine soft line breaks. 672 negative mutations and 256 exact differential passages. [Contract](docs/COMPOUND-SYNTAX.md) · [Audit](docs/AUDIT-0.22.1.md).

## 0.22.0 — Compound syntax review

74 authored surfaces over eight relations (reason, condition, contrast, simultaneous action, before, after, sequence and relative modification). Exact source partitions; unknown/nested/quoted clauses abstain. No legacy contract changes. [Contract](docs/COMPOUND-SYNTAX.md).

## 0.21.1 — Register variants and naturalness audit

249 authored exact forms; reviewed negative i-adjective polite forms, plain nominal and polite questions, selected honorific forms, and rejection of malformed suffixes. No automatic question rewrites. 996 negative mutations and 256 differential passages. [Contract](docs/GRAMMAR-REGISTER.md) · [Audit](docs/AUDIT-0.21.1.md).

## 0.21.0 — Grammatical register review

224 authored exact whole-clause forms, plain/polite contrasts, selected honorific/humble forms, tense/polarity-preserving alternatives and quoted-scope abstention; no legacy contract changes. [Contract](docs/GRAMMAR-REGISTER.md).

## 0.20.1 — Context ambiguity and false-positive audit

Quarantine incomplete quotation scope across turns using the existing scanner, retain unresolved lexical candidates under ambiguous grammar, and verify 256 exact differential passages plus systematic negative mutations.

## 0.20.0 — Contextual disambiguation

Opt-in local lexical preferences and construction hypotheses from nine reviewed collocation families; exact original candidate set and spans, explicit abstention, no legacy analysis or portable handoff changes. [Contract](docs/CONTEXT-DISAMBIGUATION.md).

## 0.19.1 — Context review audit

Recognize explicit compound reply markers followed by a reviewed late-lesson statement, not questions or unknown tails. Validate local link shape, 256 generated locality cases, 128 exact contextual differential sources and unchanged v1/v2 coverage.

## 0.19.0 — Editorial context review

Local sentence spans, explicit question/reply markers, bounded same-turn connectors and adjacent pattern repetition. Separate read-only report, CLI, ESM/CJS/types and JSON Schema; no semantic inference or portable contract changes. [Contract](docs/EDITORIAL-CONTEXT.md).

## 0.18.1 — Late-lesson association audit

Add reviewed paired-activity templates with separate authored arguments and reject malformed endings, embedded fragments, quoted and unknown slots. 64 deterministic v2 and 64 v1 exact differential corpora; unchanged mapping and portable handoff.

## 0.18.0 — Editorial coverage for lessons 10–12

Opt-in editorial v2 coverage of 22 associations across all 12 lessons, including nine late-lesson concepts through conservative whole-clause templates. Portable v1 candidate mapping and handoff remain unchanged. [Contract](docs/EDITORIAL-COVERAGE-V2.md).

## 0.17.1 — Coverage contract hardening

Reject impossible distinct-passage totals and cross-scope counts in coverage reports. 64 deterministic differential corpora preserve the complete v1 audit and coverage output.

## 0.17.0 — Corpus coverage by lesson

Map authored candidate coverage across all 12 lesson scopes. Separate declared expectations, matched/absent candidates, distinct exact passages and cross-lesson candidates; mark unmapped lessons explicitly. Source-only local API, CLI and schema. [Contract](docs/CORPUS-COVERAGE.md).

## 0.16.1 — Atomic corpus source preflight

Share passage validation and dialogue text checks across pack and corpus paths. Reject late malformed Unicode, controls, duplicate turn IDs and passage limits before any analysis. Add complex mixed-turn and 64 accepted-corpus exact differential regressions.

## 0.16.0 — Bounded pedagogical corpus audit

Audit authored multi-passage corpora locally for explicit candidate coverage, expected concepts not found, later-lesson candidates, unresolved structures and exact repeated passages. Descriptive flags for human review, never linguistic approval or learner credit. [Guide](docs/CORPUS-AUDIT.md) · [Audit](docs/AUDIT-0.16.0.md).

## 0.15.1 — Passage contract consistency

Tighten passage schema array/count consistency and budgets; reject impossible parallel lengths and duplicate records. Expanded mixed Unicode and contextual regression coverage; unchanged runtime packet and handoff shapes. [Audit](docs/AUDIT-0.15.1.md).

## 0.15.0 — Bounded editorial passage analysis

New opt-in multi-turn passage packets preserve exact source, stable line IDs, speaker attribution and bounded dialogue context. Explicit digest-bound candidate selections across turns project to the existing minimal reader handoff. Review counters describe candidate coverage and unresolved structures, not language errors. [Guide](docs/PASSAGE-EDITORIAL.md) · [Audit](docs/AUDIT-0.15.0.md).

## 0.14.1 — Editorial confirmation hardening

Confirmations now project directly from the regenerated digest-checked pack, validating metadata before analysis. The editorial CLI rejects rounded or noncanonical numeric tokens. Existing wire shapes and linguistic mappings are unchanged. [Audit](docs/AUDIT-0.14.1.md).

## 0.14.0 — Offline editorial packet and confirmation

Explicit one-line Studio source adapter, revision/runtime-bound packet digest, and verified candidate selection to the existing minimal reader handoff. No imported candidate claims, project mutation, learner evidence or newer-engine acceptance by Studio 0.4.0. [Editorial workflow](docs/EDITORIAL.md) · [Audit](docs/AUDIT-0.14.0.md).

## 0.13.1 — Reader lifecycle consolidation

Reader sessions reuse their immutable analysis for repeated annotations and v1 handoffs. Explicit, idempotent `session.close()` invalidates retained callbacks and selections. No new linguistic mappings or wire changes. [Audit](docs/AUDIT-0.13.1.md).

## 0.13.0 — Revision-safe reader sessions

`createReaderSession(textOrUtf8)` provides an immutable, local reader projection and opaque choices bound to that exact session. Copied or stale choices from another passage/session fail closed; explicit annotations and portable handoffs retain their existing wire shapes. [Reader session guide](docs/READER-SESSION.md) · [Audit](docs/AUDIT-0.13.0.md).

## 0.12.1 — Strict consumer manifest wire parsing

`parseConsumerManifest(textOrUtf8)` rejects malformed UTF-8/JSON, duplicate decoded fields and oversized inputs (8 KiB), preserves syntactically valid unsupported versions, and never grants practice credit. [Consumer guide](docs/CONSUMER-CONTRACT.md) · [Audit](docs/AUDIT-0.12.1.md).

## 0.12.0 — Consumer contract manifest

Read-only `consumerManifest()` / `--consumer-manifest` expose the exact engine release, curriculum mapping, supported wire versions and handoff byte limit for explicit host compatibility checks. Separate v1 schema, unchanged grammar and handoff contracts, no learner data or runtime authentication. [Consumer guide](docs/CONSUMER-CONTRACT.md) · [Deep scan](docs/AUDIT-0.12.0.md).

## 0.11.1 — Dialogue precision and contract consolidation

Suppress questionable reply punctuation, unsupported imperative/conjunction combinations and additive-topic location links. Tighten dialogue shapes, preserve existing grammar and handoff behavior, and test the ESM/CJS package and pinned previous engine. [Deep scan](docs/AUDIT-0.11.1.md).

## 0.11.0 — Bounded dialogue and combined grammar

`analyzeDialogue(turns)` identifies reviewed two-clause combinations, sentence-initial connectors and explicit adjacent exchange markers. Source spans remain local to each turn; the separate v1 dialogue schema preserves prior v1/v2 grammar, lexical mapping and portable handoffs. [Dialogue API](docs/DIALOGUE.md) · [Deep scan](docs/AUDIT-0.11.0.md).

## 0.10.1 — Grammar precision hotfix

The existing opt-in v2 frames now recognize the specifically reviewed kana aliases of いい (よくない, よかった, よくなかった), explicit topics in permission/prohibition and destination-marked motion ている. Rich candidate ambiguity and v1 are preserved. [Deep scan](docs/AUDIT-0.10.1.md).

## 0.10.0 — Opt-in extended grammar v2

`analyzeGrammarV2(text)` adds six conservative complete-clause frames: polite i-/na-adjective predicates, て requests, permission, prohibition and ている polite forms. Exact authored lexical candidates and original spans; ambiguous or unsupported clauses abstain. The original `analyzeGrammar` v1 API, schemas, mapping and native handoff remain unchanged. [Grammar guide](docs/GRAMMAR.md) · [Audit](docs/AUDIT-0.10.0.md).

## 0.9.2 — Reviewed grammar and delimiter hardening

Fix false independent grammar matches inside half-width, full-width and typographic quotations/brackets and escaped symmetric quotes. A new original everyday corpus checks 27 positive clauses, 14 intentional abstentions, 864 balanced/unclosed scope variants and exact spans. No new grammar frame, course mapping, portable contract or learning credit. [Audit](docs/AUDIT-0.9.2.md).

## 0.9.1 — Grammar regression and scope hardening

Quoted/bracketed fragments now abstain across sentence and newline boundaries. Reviewed alternate polite copula forms and locative topics are supported without changing the existing mapping. A 216-case generated quotation corpus checks recovery after scope and exact original offsets. [Audit](docs/AUDIT-0.9.1.md).

## 0.9.0 — Conservative N5 grammar frames

`analyzeGrammar(text)` identifies 11 bounded whole-clause grammar frame types using exact authored lexical slots and contextual particles. Each matched role carries original UTF-16/code-point spans; unsupported or ambiguous clauses abstain. No automatic course links, correction, grades or native pack changes. [Grammar guide](docs/GRAMMAR.md) · [Audit](docs/AUDIT-0.9.0.md).

## 0.8.1 — Strict portable wire boundary

`parsePracticeHandoff(textOrBytes)` validates a maximum 4,096-byte UTF-8/JSON handoff, rejects duplicate decoded keys and malformed or private fields, and canonicalizes concept order. Both reader and game envelopes are accepted; no authentication or credit is implied. [Audit](docs/AUDIT-0.8.1.md).

## 0.8.0 — Portable practice handoffs

The new versioned `contextHandoff(text, selections, metadata)` wraps an
explicit v1 context request in a minimal transferable envelope. Native
Godot `context_handoff` accepts the existing indexed pack handle.
A host-generated opaque UUID v4 and creation time support correlation;
the envelope includes no user identity, original text, grade or history.
Reader and game producers are distinguished. The original context v1 API,
course mapping, dialogue formats and lexical content remain unchanged.
[Contract and native examples](docs/PRACTICE-HANDOFF.md) · [Deep scan](docs/AUDIT-0.8.0.md).

## 0.7.2 — Bounded native lookup and load testing

Optional indexed snapshots validate once, isolate line data and avoid
whole-pack scans on every lookup. `open_pack(path)` and `index_pack(pack)`
return a handle accepted by the existing `get_line` / `context_request`.
The original dictionary API is unchanged. Build-time repeated dialogue
analysis is reused within one pack; every emitted line still pays all
resource limits and has detached hints. Max-budget stress fixtures
exercise 128 lines, 4,096 hints and 8,192 candidates in Node and Godot.
[Deep scan](docs/AUDIT-0.7.2.md).

## 0.7.1 — Native pack hardening

Strict bounded JSON preflight rejects duplicate decoded object keys, malformed
escapes, trailing commas, raw controls, and excessive nesting before Godot
parses the bundled asset. The source CLI also rejects duplicate decoded keys.
The native contract is still v1; valid 0.7.0 packs remain supported.
Five new original dialogue edge cases pin morphology, ambiguity, Unicode spans
and explicit cross-engine context requests. [Deep scan](docs/AUDIT-0.7.1.md).

## 0.7.0 — Native Godot dialogue packs

- Build versioned, bounded JSON packs from original/licensed Japanese
  dialogue at content-build time. Exact source, dual spans, overlapping
  authored candidates, Spanish glosses and existing course associations.
- Read-only Godot 4 adapter loads bundled `res://` assets, checks structure,
  offsets, overlaps, limits and identifiers, returns detached line hints
  and produces a minimal context request after an explicit selection.
- No Node subprocess in the game, external dictionary, learner state or
  automatic practice credit. No changes to Hikari or Nihongo Life.
- Native smoke tests compare actual JavaScript context envelopes and reject
  malformed files and selections.

```bash
node scripts/build-game-pack.cjs --file examples/game-dialogue.json > dialogue-pack.json
```

[Godot integration guide](docs/GODOT-PACK.md) · [Deep scan](docs/AUDIT-0.7.0.md)

## 0.6.1 — Subtitle compatibility and everyday expressions

- Optional `common` subtitle mode supports positive increasing (including
  zero-padded) SRT counters and validated WebVTT positioning settings. The
  default strict subset stays unchanged; positioning is not rendered.
- 12 new authored sense IDs covering everyday formulae and two vocabulary
  items, plus selected kana aliases. 286 form records, 197 IDs, 1,119 lookup
  forms and 1,174 candidates. No change to frozen v1.
- Course hints inside recognized fixed expressions are suppressed to avoid
  misleading grammar practice (e.g. います inside ありがとうございます).
  All rich matches remain visible; no automatic sense resolution.

```bash
node cli.cjs --subtitles vtt --subtitle-compat common --file examples/subtitles-common.vtt --cue 0
```

[Deep scan](docs/AUDIT-0.6.1.md) · [Subtitle API](docs/SUBTITLES.md)

## 0.6.0 — Subtitle reading

- Import local UTF-8 SRT and WebVTT plain-text tracks with exact source offsets, cue identifiers and integer millisecond timings. Overlapping cues are preserved.
- Select an individual cue for the existing evidence-aware reader and optional furigana; explicit context requests can carry concept IDs into KanaForge without including subtitle text or timing.
- Explicit format, strict bounds, no media downloads, no automatic translation, playback, markup evaluation or progress updates.

```bash
node cli.cjs --subtitles srt --file examples/subtitles.srt --cue 0 --furigana unambiguous
```

[Supported subtitle subset and API](docs/SUBTITLES.md) · [Deep scan](docs/AUDIT-0.6.0.md)

## 0.5.2 — Real-dictionary validation and data integrity

- Pin a separately licensed upstream Spanish JMdict-simplified release archive by exact size and SHA-256. A dedicated CI job checks a deterministic selection of beginner words, spelling/reading restrictions, Spanish gloss preservation and exact-form candidate lookup.
- Harden the dictionary pack boundary against sparse, accessor-backed and customized data arrays/records. Omit and report upstream blank translations; never invent a translation.
- No dictionary is bundled or distributed, no new runtime dependency or automatic downloads, and the original authored catalogue, course mapping, schema versions and v1 contract are unchanged.

[Deep scan and reproducible snapshot smoke](docs/AUDIT-0.5.2.md) · [Dictionary contract](docs/DICTIONARIES.md)

## 0.5.1 — Reading and morphology quality

- Separate **何** (なに / なん) and **日本** (にほん / にっぽん) readings as explicit candidates, not an asserted pronunciation.
- Preserve the 185 sense IDs and frozen v1 lexicon; no automatic furigana for these ambiguous spans.
- Independently specified verb-paradigm regression vectors and shared, bounded candidate selection validation.

[Focused linguistic audit](docs/AUDIT-0.5.1.md) · [Sources](docs/LINGUISTIC-SOURCES.md)

## 0.5.0 — Local reader projection

- Strict, bounded UTF-8 text import with exact BOM, line breaks, Unicode and dual spans; string and byte-array API, file/stdin CLI.
- `analyzeReader` returns a lossless source partition, possible readings and existing course candidate associations. Furigana is off by default, optionally single/non-overlapping candidate only, or explicitly selected; no contextual sense claim.
- Additive CJS/ESM/TypeScript and versioned reader schema. No HTML evaluation, storage, new dependencies or host changes. OCR and actual device-level reader UI validation are deferred.

```bash
node cli.cjs --reader --furigana unambiguous --text "これは私の新しい自転車です。"
```

[Reader API and safe rendering](docs/READER.md) · [Deep scan](docs/AUDIT-0.5.0.md)

## 0.4.0 — Explicit context practice requests

- Choose up to 12 non-overlapping authored candidates from a passage. The new `contextRequest(text, selections)` returns only versioned concept IDs and a selection count; no source text, glosses, spans, candidate IDs or history.
- KanaForge can propose existing, unreserved canonical practice that is new or due. Hikari requires explicit confirmation, revalidates the plan before starting and discards the reading. No automatic credit or scheduling changes.
- Preserve the v1 analysis, rich v2 and course v1 interfaces; no new dependencies.

[Context practice contract](docs/CONTEXT-PRACTICE.md) · [Deep scan](docs/AUDIT-0.4.0.md)

## 0.3.0 — Course bridge

- Candidate-level links to stable KanaForge curriculum topics; no automatic sense selection or learner credit.
- New additive API: `analyzeCourse`, `courseMapping` and CLI `--course`.
- Local Hikari reader integration using the separate KanaForge read-only evidence projection.

[Course bridge contract](docs/COURSE-BRIDGE.md) · [Deep scan](docs/AUDIT-0.3.0.md)

## 0.2.0 — Rich lexical and inflection candidates

- **265 original form records / 185 sense IDs**, 1,098 normalized lookup forms and 1,153 indexed candidates (including rule-generated forms).
- Independently authored Spanish glosses and explicit godan/ichidan, irregular verb and i-adjective patterns; no guess based on a る suffix alone.
- Full conjugation candidates across ICU word boundaries, exact source spans, all same-span alternatives and explicit overlap flags.
- Optional bounded **selected JMdict-simplified import** from a local verified-hash JSON snapshot, preserving restrictions, language and usage tags; separate CC BY-SA 4.0 pack attribution. No upstream dictionary is bundled.
- Opt in using `analyzeRich` / `--rich`; v2 output embeds the original v1 analysis. Existing `analyze`, v1 profile and CLI defaults remain compatible.

```bash
node cli.cjs --rich --text "昨日は学校に行きました。水を飲まなかった。"
node cli.cjs --rich-info
```

[Rich contract](docs/RICH-ANALYSIS.md) · [Dictionary importer](docs/DICTIONARIES.md) · [Linguistic methodology](docs/LINGUISTIC-SOURCES.md) · [Deep scan](docs/AUDIT-0.2.0.md)

Rich candidates are not a contextual parse or resolved meaning; overlapping candidates deliberately remain unresolved. The rich API itself does not map IDs to progress; the separate 0.3.0 course API provides topic associations. Importer covered by synthetic fixtures and a separate pinned Spanish snapshot smoke; only selected entries are imported, not the full dictionary.

## 0.1.0 — Text analysis foundation (preserved interface)

- Japanese word segmentation via the platform's Japanese `Intl.Segmenter`; exact UTF-16 and Unicode code-point offsets.
- A small independently authored seed lexicon: 57 form entries, 51 sense IDs, kana readings and short Spanish glosses.
- Unicode NFKC used only for lexical lookup; original source text and spans remain intact.
- Multiple lexical senses remain candidates. Unmatched text is not declared unknown to the learner.
- Caller-supplied known/learning lexeme IDs; no proficiency estimate, grading, scheduling or persistence.
- Versioned analysis and profile schemas, CommonJS and ESM library entry points, TypeScript declarations and offline CLI.
- Example JSON interchange for the Godot project; no Node process needed inside a future game integration.

No network calls, telemetry, account, database, external dictionary download or AI API. Node.js 18+ with Japanese segmentation support. This early release is **not** a comprehensive dictionary, morphological parser, JLPT assessment or OCR tool. Browser usage requires a compatible runtime and bundler; Hikari now bundles the course API locally. Physical iPad and in-game integration validation remain future gates. An independent Godot 4.8 headless smoke test accepts two valid fixtures and rejects four bad/missing fixtures.

## Quick start

```bash
git clone https://github.com/Worldsleaks/KotobaBridge.git
cd KotobaBridge
npm test
node cli.cjs --text "これは私の新しい自転車です。"
node cli.cjs --text "これは私の新しい自転車です。" --profile examples/profile.json
node cli.cjs --lexemes
```

Or install from a checked-out local path, rather than assuming an npm publication:

```bash
npm install /path/to/KotobaBridge
```

```js
import { analyze } from '@worldsleaks/kotobabridge';

const analysis = analyze('これは私の新しい自転車です。', {
  profile: {
    schemaVersion: '1.0.0',
    knownLexemeIds: ['kb.lex.jitensha'],
    learningLexemeIds: ['kb.lex.atarashii']
  }
});
const bicycle = analysis.tokens.find(t => t.surface === '自転車');
console.log(bicycle.candidates); // reading じてんしゃ; glossary candidate
```

CommonJS: `const { analyze } = require('@worldsleaks/kotobabridge');`

## CLI

| Command | Purpose |
| --- | --- |
| `--text TEXT` | Analyze the supplied text |
| `--file PATH` | Read a bounded UTF-8 file |
| `--stdin` | Read UTF-8 from standard input |
| `--profile PATH` | Optional versioned JSON profile |
| `--reader` | Lossless reader projection with candidate associations |
| `--furigana MODE` | `off`, `unambiguous` or `selected` (reader only) |
| `--selections PATH` | JSON array of explicit current-passage candidate pairs (selected mode) |
| `--lexemes` | Export seed entries |
| `--version` | Print engine version |
| `--help` | Usage |

The CLI emits a UTF-8 JSON result and exits with status 2 on invalid input. It deliberately includes original text: the caller must decide whether to save or share it. Text is limited to 20,000 UTF-16 code units; invalid Unicode is rejected. Do not treat user-provided text as HTML, script, or instructions.

## Ecosystem

| Project | Planned interface |
| --- | --- |
| [KanaForge](https://github.com/Worldsleaks/kanaforge) | Candidate-to-course mapping; explicit reinforcement selection |
| [Hikari Academy](https://hikari-academy.vercel.app) | Local browser analysis and optional study suggestions |
| Nihongo Life | Precomputed versioned JSON content packs used offline in Godot |

**No existing project is modified by either release.** Consumers must pin a compatible version and explicitly review mappings between their own stable IDs and KotobaBridge's independent seed IDs. Analysis is not evidence of mastery.

[Integration contract](docs/INTEGRATION.md) · [Roadmap](docs/ROADMAP.md) · [Development and limitations](docs/VALIDATION.md) · [Changelog](CHANGELOG.md) · [Analysis schema](schemas/analysis-v1.schema.json) · [Profile schema](schemas/profile-v1.schema.json)

## En español

KotobaBridge («puente de palabras») transforma textos japoneses proporcionados por el estudiante en segmentos y posibles referencias léxicas, sin traducir automáticamente todo ni inventar conocimientos. La idea es conectar en el futuro lectura auténtica, refuerzo pedagógico y situaciones inmersivas de Hikari, KanaForge y Nihongo Life.

Las glosas del léxico inicial son breves, originales y orientativas; no se ha incorporado un corpus externo ni se ha realizado una revisión lingüística profesional. El código y el léxico original de este repositorio se distribuyen bajo MIT. Los contenidos aportados por usuarios conservan sus propios derechos.
