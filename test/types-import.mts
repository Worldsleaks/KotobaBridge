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
import {createReaderSession,type ReaderSessionChoice,READER_SESSION_VERSION} from '@worldsleaks/kotobabridge';
const session= createReaderSession('駅はどこですか。');
const local:ReaderSessionChoice=session.choices[0];
const sessionVersion:'1.0.0'=READER_SESSION_VERSION;
session.annotate([local]);
kb.createReaderSession(new Uint8Array()).handoff([], {requestId:'a',createdAt:0,source:'reader'});
// @ts-expect-error a numeric pair is not an opaque session choice
session.annotate([{matchIndex:0,candidateIndex:0}]);
// @ts-expect-error session choices are immutable
local.candidateIndex=1;
// @ts-expect-error projection is deeply readonly
session.view.course.links.push(session.view.course.links[0]);
void sessionVersion;

session.close();

const editorialSource={schemaVersion:'1.0.0',packId:'studio.'+'a'.repeat(48),lines:[{id:'line',text:'駅はどこですか。'}]} as const;
const editorialPacket=kb.buildEditorialPacket(editorialSource);
kb.editorialHandoff(editorialSource,{schemaVersion:'1.0.0',packetDigest:editorialPacket.packetDigest,selections:[],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
// @ts-expect-error editorial source is exactly one line
kb.buildEditorialPacket({...editorialSource,lines:[]});
