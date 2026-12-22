import kb, { analyzeDialogue, DIALOGUE_SCHEMA_VERSION, DIALOGUE_LIMITS, type DialogueAnalysis, type DialogueTurnInput } from '@worldsleaks/kotobabridge';
const turns: DialogueTurnInput[] = [{ speaker: 'a', text: '学生ですか。' }, { speaker: 'b', text: 'はい。' }];
const result: DialogueAnalysis = analyzeDialogue(turns);
const same: DialogueAnalysis = kb.analyzeDialogue(turns);
const version: '1.0.0' = DIALOGUE_SCHEMA_VERSION;
const budget: 32 = DIALOGUE_LIMITS.turns;
const surface: string | undefined = result.turns[0]?.sentences[0]?.connector?.surface;
const grammar: '2.0.0' = kb.analyzeGrammarV2(turns[0].text).schemaVersion;
// @ts-expect-error a dialogue turn requires an explicit string speaker
analyzeDialogue([{ text: 'はい。' }]);
// @ts-expect-error connector kind is a closed union
const invented: NonNullable<DialogueAnalysis['turns'][number]['sentences'][number]['connector']>['kind'] = 'invented';
void [same, version, budget, surface, grammar, invented];
import { consumerManifest, type ConsumerManifest } from '@worldsleaks/kotobabridge';
const manifest: ConsumerManifest = consumerManifest();
const handoffContract: '1.0.0' = kb.consumerManifest().contracts.practiceHandoff;
void [manifest, handoffContract];

import { parseConsumerManifest, CONSUMER_MANIFEST_MAX_BYTES, type ConsumerManifestWire } from '@worldsleaks/kotobabridge';
const wire: ConsumerManifestWire = parseConsumerManifest(new Uint8Array());
const bytes: 8192 = CONSUMER_MANIFEST_MAX_BYTES;
// @ts-expect-error wire contracts must not be assumed to have locally supported versions
const pinned: '1.0.0' = wire.contracts.reader;
void [wire, bytes, pinned];
