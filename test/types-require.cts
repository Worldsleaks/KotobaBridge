import kb = require('@worldsleaks/kotobabridge');
const result: kb.DialogueAnalysis = kb.analyzeDialogue([{ speaker: 'a', text: '駅はどこですか。' }]);
const limit: 1000 = kb.DIALOGUE_LIMITS.turnUtf16;
const version: '1.0.0' = result.schemaVersion;
// @ts-expect-error wrong input type
kb.analyzeDialogue('学生です。');
// @ts-expect-error internal dependent matcher is not exported
kb.analyzeDependent('待って');
void [version, limit];
const manifest: kb.ConsumerManifest = kb.consumerManifest();
const manifestVersion: '1.0.0' = kb.CONSUMER_MANIFEST_VERSION;
void [manifest, manifestVersion];

const wire: kb.ConsumerManifestWire = kb.parseConsumerManifest(JSON.stringify(manifest));
const bytes: 8192 = kb.CONSUMER_MANIFEST_MAX_BYTES;

// @ts-expect-error raw objects are not wire inputs
kb.parseConsumerManifest(manifest);
void [wire, bytes];
const session=kb.createReaderSession('学生です。');
const choice:kb.ReaderSessionChoice=session.choices[0];
session.annotate([choice]);
// @ts-expect-error arbitrary objects cannot masquerade as reader handles
session.handoff([{matchIndex:0,candidateIndex:0}],{requestId:'a',createdAt:0,source:'reader'});

session.close();
