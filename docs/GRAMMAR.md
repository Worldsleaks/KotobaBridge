# Conservative grammar frames v1

`analyzeGrammar(text)` is an optional local teaching view, not an NLP
parser or grammar checker. It recognizes complete supported clauses using
an exact unambiguous authored rich match for each open lexical slot,
and curated literal function words only within that complete frame.

| Frame | Original example | Teaching cue |
|---|---|---|
| identity | 私は学生です。 | は topic, も addition, copula |
| location-identification | 駅はここです。 | location demonstrative |
| location-question | 駅はどこですか。 | どこ and か |
| nominal-link | これは私の電話です。 | の links nominals, not always possession |
| i-adjective-noun | これは新しい自転車です。 | dictionary い adjective modifies noun |
| na-adjective-noun | これはきれいな花です。 | な modifier |
| destination | 学校へ行きます。 | に/へ destination with motion verb |
| direct-object | お茶を飲みます。 | を with curated transitive verb |
| action-location | 図書館で本を読みます。 | で action location and を object |
| existence-animate | 公園に犬がいます。 | に and が with animate existence |
| existence-inanimate | 公園に机があります。 | に and が with inanimate existence |

The grammar API bounds input to 4,000 UTF-16 code units, requires well-formed
text, separates sentences only on explicit sentence punctuation/newlines,
requires exact coverage (horizontal whitespace may separate components),
and caps clause length and template search. It returns original spans, status,
and an optional frame with ordered role spans. Unknown or ambiguous terms,
unsupported constructions and multi-clause sentences abstain. For example,
はし may mean chopsticks/bridge/edge and is not resolved here; 学校を行きます
is not a supported destination template, but an unmatched clause is not a
general correctness verdict.

The examples are illustrative, not a JLPT-authorized syllabus. Rich tokenizer
boundaries depend on runtime; a full syntax parser, semantic disambiguation,
arbitrary proper names, question particles other than か, and many valid
Japanese clauses are intentionally beyond the initial templates. No grammar
frame automatically creates a context request, selection, learning credit or
new course mapping. Local source text and offsets must not be sent as progress.


## 0.9.1 review

The parser carries Japanese/ASCII quotation and bracket scope over
sentence punctuation and line breaks. It deliberately abstains from
any clause containing or inside delimiters; a separately delimited
sentence after balanced scope can be matched again. Malformed/unclosed
scope is handled conservatively. This is a safe limitation, not semantic
analysis of quoted content. Reviewed alternatives include じゃありません,
ではないです, じゃなかったです, ではなかったです and
じゃありませんでした; locative demonstratives can be topics
(ここは学校です), not arbitrary objects. Existing course links and
portable handoff mapping remain unchanged.

## 0.9.2 delimiter and corpus review

Additional common Japanese half-/full-width brackets, typographic quotation
marks, double-prime closers and symmetric ASCII/full-width quote characters
are tracked across sentence boundaries. Inside scope, an odd run of ASCII
backslashes before a symmetric quote is treated as an escape; an even run
does not escape it. A mismatched or unclosed scope may deliberately suppress
later matches. The analyzer is not a JSON, HTML or dialogue parser and does
not infer meaning from quotations. No normalization of input or offsets.
The new independent beginner corpus exercises the existing eleven frames
and abstentions; no new course associations or other runtime surface.

## 0.10.0: opt-in v2

`analyzeGrammarV2(text)` uses schema `2.0.0` and the separate package
export `./grammar-v2-schema`. The eleven v1 frames, strict v1 schema
and `analyzeGrammar(text)` remain unchanged. Both methods have the same
source, bounds, role spans and status semantics. Six added frames:

| Frame | Original example | Scope |
|---|---|---|
| i-adjective-predicate | 本はおもしろくないです。 | Authored dictionary, plain negative, past and past-negative + です |
| na-adjective-predicate | 公園は静かじゃありません。 | Authored dictionary adjective + reviewed polite copula |
| te-request | 本を読んでください。 | Authored て form + ください; no appended か |
| te-permission | 本を読んでもいいですか。 | て + もいいです, optional question |
| te-prohibition | ここで食べてはいけません。 | て + はいけません, optional question |
| te-iru | 学校で勉強しています。 | て + います / いません / いました / いませんでした |

The last frame identifies a construction, **not** whether it expresses an
ongoing action, a resulting state or another contextual meaning. Related
objects, places, movement verbs and 今 are allowed only in curated templates.
The v2 scanner analyzes one bounded lexical prefix only when a reviewed
fixed clause-final て ending is present, necessary for fused forms the normal
lexical view may not split. The prefix uses the existing authored analyzer
without arbitrary substring mining or source normalization. It must still
cover the entire supported clause and preserve ambiguity. Any quoted,
multi-clause, ambiguous or unsupported construction may abstain; e.g.
今、食べています。 is intentionally outside the current comma-free templates.
No new course links, practice outcomes, mapping, native grammar parser,
or pedagogical certification.

## 0.10.1: reviewed existing-frame variants

V2 adjective predicates alone accept kana inflections of the same authored いい/良い sense when source, grammar, surface reading and gloss agree; rich lexical output still preserves both aliases. This is not general sense resolution. Explicit topics are accepted for permission and prohibition, not added to requests; destination-marked motion ている uses the same form-only frame. Unsupported forms, ambiguous senses and comma-separated clauses still abstain. V1 and both schema IDs are unchanged.
