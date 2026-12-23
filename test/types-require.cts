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

const editorialSource={schemaVersion:'1.0.0',packId:'studio.'+'a'.repeat(48),lines:[{id:'line',text:'駅はどこですか。'}]} as const;
const editorialPacket=kb.buildEditorialPacket(editorialSource);
kb.editorialHandoff(editorialSource,{schemaVersion:'1.0.0',packetDigest:editorialPacket.packetDigest,selections:[],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
// @ts-expect-error editorial source is exactly one line
kb.buildEditorialPacket({...editorialSource,lines:[]});
const passageSource:kb.PassageSource={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text:'ここです。'}]};
const passagePacket:kb.PassagePacket=kb.buildPassagePacket(passageSource);
const turnLimit:8=kb.PASSAGE_LIMITS.turns;
kb.passageHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:passagePacket.packetDigest,selections:[{lineId:'a',matchIndex:0,candidateIndex:0}],requestId:'a',createdAt:0});
// @ts-expect-error a passage selection requires a line identifier
kb.passageHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:passagePacket.packetDigest,selections:[{matchIndex:0,candidateIndex:0}],requestId:'a',createdAt:0});
void turnLimit;
const corpusSource:kb.CorpusSource={schemaVersion:'1.0.0',corpusId:'example',entries:[{id:'a',lesson:2,expectedConceptIds:['g1.l02.location'],source:passageSource}]};
const corpusAudit:kb.CorpusAudit=kb.auditCorpus(corpusSource);
const corpusLimit:16=kb.CORPUS_LIMITS.entries;
// @ts-expect-error a report is not a source
kb.auditCorpus(corpusAudit);
void corpusLimit;
const coverage:kb.CorpusCoverage=kb.mapCorpusCoverage(corpusSource);
void coverage;
// @ts-expect-error a coverage map cannot be substituted for source
kb.mapCorpusCoverage(coverage);
const editorialCorpus:kb.EditorialCorpusSource={...corpusSource,schemaVersion:'2.0.0'};
const editorialCoverage:kb.EditorialCorpusCoverage=kb.mapEditorialCoverage(editorialCorpus);
const editorialMapVersion:'2.0.0'=kb.editorialCoverageMapping().mappingVersion;
void editorialCoverage;void editorialMapVersion;
// @ts-expect-error editorial coverage v2 cannot be used as portable v1 source
kb.mapCorpusCoverage(editorialCorpus);
const contextReview:kb.EditorialContextReview=kb.analyzeEditorialContext(passageSource);
const contextCap:128=kb.CONTEXT_REVIEW_LIMITS.sentences;
void contextReview;void contextCap;
// @ts-expect-error editorial coverage is not a passage source
kb.analyzeEditorialContext(editorialCoverage);
const disambiguation:kb.ContextDisambiguation=kb.disambiguateContext(passageSource);
const disambiguationLimit:256=kb.DISAMBIGUATION_LIMITS.reviews;
void disambiguation;void disambiguationLimit;
// @ts-expect-error a context review is not a passage source
kb.disambiguateContext(contextReview);
const registerReview:kb.GrammarRegisterReview=kb.analyzeGrammarRegister(passageSource);
const registerLimit:128=kb.REGISTER_LIMITS.sentences;
void registerReview;void registerLimit;
// @ts-expect-error a disambiguation report is not a passage source
kb.analyzeGrammarRegister(disambiguation);

const learningPacket=kb.buildLearningPacket(passageSource);
const integratedPin:'3.0.0'=kb.integratedManifest().mappingVersion;
const integratedHandoff=kb.learningHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:learningPacket.packetDigest,candidateIndices:[0],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
void [integratedPin,integratedHandoff];
// @ts-expect-error a learning packet is not the source passage
kb.buildLearningPacket(learningPacket);
