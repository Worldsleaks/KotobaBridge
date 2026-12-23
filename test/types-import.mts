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
import {buildPassagePacket,passageHandoff,PASSAGE_LIMITS,type PassageSource,type PassagePacket} from '@worldsleaks/kotobabridge';
const passageSource:PassageSource={schemaVersion:'1.0.0',passageId:'studio.'+'a'.repeat(48),turns:[{id:'a',speaker:'a',text:'ここです。'}]};
const passagePacket:PassagePacket=buildPassagePacket(passageSource);
const turnLimit:8=PASSAGE_LIMITS.turns;
passageHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:passagePacket.packetDigest,selections:[{lineId:'a',matchIndex:0,candidateIndex:0}],requestId:'a',createdAt:0});
// @ts-expect-error a passage selection requires a line identifier
kb.passageHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:passagePacket.packetDigest,selections:[{matchIndex:0,candidateIndex:0}],requestId:'a',createdAt:0});
void turnLimit;
import {auditCorpus,CORPUS_LIMITS,type CorpusSource,type CorpusAudit} from '@worldsleaks/kotobabridge';
const corpusSource:CorpusSource={schemaVersion:'1.0.0',corpusId:'example',entries:[{id:'a',lesson:2,expectedConceptIds:['g1.l02.location'],source:passageSource}]};
const corpusAudit:CorpusAudit=auditCorpus(corpusSource);
const corpusLimit:16=CORPUS_LIMITS.entries;
// @ts-expect-error a report is not a source
kb.auditCorpus(corpusAudit);
void corpusLimit;
import {mapCorpusCoverage,type CorpusCoverage} from '@worldsleaks/kotobabridge';
const coverage:CorpusCoverage=mapCorpusCoverage(corpusSource);
void coverage;
// @ts-expect-error a coverage map cannot be substituted for source
mapCorpusCoverage(coverage);
import {mapEditorialCoverage,editorialCoverageMapping,type EditorialCorpusSource,type EditorialCorpusCoverage} from '@worldsleaks/kotobabridge';
const editorialCorpus:EditorialCorpusSource={...corpusSource,schemaVersion:'2.0.0'};
const editorialCoverage:EditorialCorpusCoverage=mapEditorialCoverage(editorialCorpus);
const editorialMapVersion:'2.0.0'=editorialCoverageMapping().mappingVersion;
void editorialCoverage;void editorialMapVersion;
// @ts-expect-error editorial coverage v2 cannot be used as portable v1 source
kb.mapCorpusCoverage(editorialCorpus);
import {analyzeEditorialContext,CONTEXT_REVIEW_LIMITS,type EditorialContextReview} from '@worldsleaks/kotobabridge';
const contextReview:EditorialContextReview=analyzeEditorialContext(passageSource);
const contextDefault:EditorialContextReview=kb.analyzeEditorialContext(passageSource);
const contextCap:128=CONTEXT_REVIEW_LIMITS.sentences;
void contextReview;void contextDefault;void contextCap;
// @ts-expect-error editorial coverage is not a passage source
analyzeEditorialContext(editorialCoverage);
import {disambiguateContext,DISAMBIGUATION_LIMITS,type ContextDisambiguation} from '@worldsleaks/kotobabridge';
const disambiguation:ContextDisambiguation=disambiguateContext(passageSource);
const disambiguationDefault:ContextDisambiguation=kb.disambiguateContext(passageSource);
const disambiguationLimit:256=DISAMBIGUATION_LIMITS.reviews;
void disambiguation;void disambiguationDefault;void disambiguationLimit;
// @ts-expect-error a context review is not a passage source
disambiguateContext(contextReview);
import {analyzeGrammarRegister,REGISTER_LIMITS,type GrammarRegisterReview} from '@worldsleaks/kotobabridge';
const registerReview:GrammarRegisterReview=analyzeGrammarRegister(passageSource);
const registerDefault:GrammarRegisterReview=kb.analyzeGrammarRegister(passageSource);
const registerLimit:128=REGISTER_LIMITS.sentences;
void registerReview;void registerDefault;void registerLimit;
// @ts-expect-error a context review is not a passage source
analyzeGrammarRegister(contextReview);

const learningPacket=kb.buildLearningPacket(passageSource);
const integratedPin:'3.0.0'=kb.integratedManifest().mappingVersion;
const integratedHandoff=kb.learningHandoff(passageSource,{schemaVersion:'1.0.0',packetDigest:learningPacket.packetDigest,candidateIndices:[0],requestId:'00000000-0000-4000-8000-000000000001',createdAt:0});
void [integratedPin,integratedHandoff];
// @ts-expect-error a learning packet is not the source passage
kb.buildLearningPacket(learningPacket);
