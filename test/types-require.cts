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
