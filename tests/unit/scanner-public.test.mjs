import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";
const compiled=ts.transpileModule(readFileSync(new URL("../../lib/public-v2.ts",import.meta.url),"utf8"),
  {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
const exports={};new Function("exports","require",compiled.outputText)(exports,createRequire(import.meta.url));
const {publicProjection,readPublic}=exports;
const now=Date.parse("2026-12-08T10:00:00Z");
const at=n=>new Date(now+n).toISOString();
const blank={version:"tatd.public-observatory.v2",publishedAt:at(0),sourceRevision:"a".repeat(40)};
const missing={schema:"tatd.montra.public-scanner.v1",classification:"ENDPOINT_OBSERVATION",scope:"RESEARCH_ONLY",
  chainId:99901,venue:"MONTRA",state:"UNAVAILABLE",sourceQualification:"NOT_QUALIFIED",
  globalUniverseComplete:false,decisionEligible:false,strategyPromotion:"BLOCKED",discovery:[],
  opportunities:null,monitoring:null,outcomes:null,reports:[]};
const scanner={...missing,state:"PARTIAL",discovery:[
  {finality:"FINALIZED",state:"PARTIAL",captures:1,events:1,assets:1,marketAt:at(-111000),
    observedAt:at(-11000),ageSeconds:111,truncated:false},
  {finality:"SEQUENCER_HEAD",state:"UNAVAILABLE",captures:null,events:null,assets:null,
    marketAt:null,observedAt:null,ageSeconds:null,truncated:false}],
  opportunities:{records:2,assets:2,frozenWatchlist:1,quarantined:0,expired:1,reassessmentRequired:1,
    unknownRiskAtFreeze:2,qualified:0,latestFrozenAt:at(-50000),truncated:false},
  monitoring:{required:1,quarantined:0,unavailable:1},
  outcomes:{state:"PARTIAL",horizons:[{horizonSeconds:300,recorded:1,referenceObserved:1,incomplete:0}],
    truncated:false,executableReturnsAvailable:false},
  reports:[{reportRef:"b".repeat(64),recordedAt:at(-1000),horizonSeconds:300,sampleSize:2,
    referenceObserved:1,primaryReferences:1,incomplete:0,unrecorded:1,minimumSampleMet:false}]};
test("old snapshots and explicit unknown scanner data remain readable",()=>{
 assert.equal(publicProjection.safeParse(blank).success,true);
 assert.equal(readPublic({...blank,scanner:missing},"SNAPSHOT",now).mode,"SNAPSHOT");
 assert.equal(readPublic({...blank,scanner},"SNAPSHOT",now).mode,"SNAPSHOT");
});
test("reject fixture publication, authority, unknown keys and private data",()=>{
 for(const bad of [{classification:"FIXTURE"},{decisionEligible:true},{strategyPromotion:"ALLOWED"},
   {globalUniverseComplete:true},{privateMemory:"secret"},{sourceQualification:"QUALIFIED"}]){
  assert.equal(publicProjection.safeParse({...blank,scanner:{...scanner,...bad}}).success,false);
 }
});
test("reject stale claims, missing-as-zero, contradictory counts and future observations",()=>{
 for(const change of [
  s=>s.discovery[0].ageSeconds=1,s=>s.discovery[0].state="STALE",
  s=>s.discovery[1].captures=0,s=>s.reports[0].unrecorded=0,
  s=>s.reports[0].recordedAt=at(1000),s=>s.outcomes.horizons[0].incomplete=1,
  s=>s.monitoring.quarantined=2,s=>s.opportunities.qualified=1]){
   const bad=structuredClone(scanner);change(bad);
   assert.equal(publicProjection.safeParse({...blank,scanner:bad}).success,false);
 }
});
