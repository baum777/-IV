import { publicProjection } from "../lib/public-v2.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
const at="2026-12-16T00:00:00Z";
const base={version:"tatd.public-observatory.v2",publishedAt:at,sourceRevision:"a".repeat(40)};
const lane={lotId:"b".repeat(64),lane:"treasury",state:"COMPLETE",plannedAtomic:"10",filledAtomic:"10",remainderAtomic:"0",attempts:1};
const poll={pollId:"c".repeat(64),window:345600,options:["HYPE"],verdict:{tally:{HYPE:1},winner:"HYPE",votes:1,executionAuthority:"NONE",recommendationOnly:true}};
const holders={observedAt:at,qualifiedAssets:1,assetPolicies:1,conversionState:"COMPLETE",laneCount:1,lanes:[lane],pollCount:1,polls:[poll],challengeCount:1,boundHolderCount:1,boundHolders:["0x1234…abcd"],executionAuthority:"NONE"};
test("legacy and holder projections",()=>{assert(publicProjection.safeParse(base).success);assert(publicProjection.safeParse({...base,holders}).success);});
test("reject malformed or authoritative holder evidence",()=>{
 for(const broken of [{executionAuthority:"OWNER"},{boundHolders:["0x"+"a".repeat(40)]},{laneCount:0},{lanes:[{...lane,filledAtomic:"9"}]},{polls:[{...poll,verdict:{...poll.verdict,winner:null}}]},{observedAt:"2026-12-17T00:00:00Z"},{privateKey:"secret"},{polls:[{...poll,verdict:{...poll.verdict,recommendationOnly:false}}]}]) assert(!publicProjection.safeParse({...base,holders:{...holders,...broken}}).success);
});
