<div align="center">

# KotobaBridge · 言葉の橋

**Japanese text analysis for immersive learning · v0.1.0**

A small, local-first bridge between Japanese encountered in everyday life and learning software.

[![MIT](https://img.shields.io/badge/license-MIT-0d9488?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/version-0.1.0-2ea44f?style=flat-square)](CHANGELOG.md)
[![CI](https://github.com/Worldsleaks/KotobaBridge/actions/workflows/ci.yml/badge.svg)](https://github.com/Worldsleaks/KotobaBridge/actions/workflows/ci.yml)

</div>

## 0.1.0 — Text analysis foundation

- Japanese word segmentation via the platform's Japanese `Intl.Segmenter`; exact UTF-16 and Unicode code-point offsets.
- A small independently authored seed lexicon: 57 form entries, 51 sense IDs, kana readings and short Spanish glosses.
- Unicode NFKC used only for lexical lookup; original source text and spans remain intact.
- Multiple lexical senses remain candidates. Unmatched text is not declared unknown to the learner.
- Caller-supplied known/learning lexeme IDs; no proficiency estimate, grading, scheduling or persistence.
- Versioned analysis and profile schemas, CommonJS and ESM library entry points, TypeScript declarations and offline CLI.
- Example JSON interchange for the Godot project; no Node process needed inside a future game integration.

No network calls, telemetry, account, database, external dictionary download or AI API. Node.js 18+ with Japanese segmentation support. This early release is **not** a comprehensive dictionary, morphological parser, JLPT assessment or OCR tool. Browser usage requires a compatible runtime and bundler; native browser/iPad and in-game integration validation remain future gates. An independent Godot 4.8 headless smoke test accepts two valid fixtures and rejects four bad/missing fixtures.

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

**No existing project is modified by this release.** Consumers must pin a compatible version and explicitly review mappings between their own stable IDs and KotobaBridge's independent seed IDs. Analysis is not evidence of mastery.

[Integration contract](docs/INTEGRATION.md) · [Roadmap](docs/ROADMAP.md) · [Development and limitations](docs/VALIDATION.md) · [Changelog](CHANGELOG.md) · [Analysis schema](schemas/analysis-v1.schema.json) · [Profile schema](schemas/profile-v1.schema.json)

## En español

KotobaBridge («puente de palabras») transforma textos japoneses proporcionados por el estudiante en segmentos y posibles referencias léxicas, sin traducir automáticamente todo ni inventar conocimientos. La idea es conectar en el futuro lectura auténtica, refuerzo pedagógico y situaciones inmersivas de Hikari, KanaForge y Nihongo Life.

Las glosas del léxico inicial son breves, originales y orientativas; no se ha incorporado un corpus externo ni se ha realizado una revisión lingüística profesional. El código y el léxico original de este repositorio se distribuyen bajo MIT. Los contenidos aportados por usuarios conservan sus propios derechos.
