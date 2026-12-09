import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import test from "node:test";
import ts from "typescript";
const require=createRequire(import.meta.url);
const compiled=ts.transpileModule(readFileSync(new URL("../../lib/data.ts",import.meta.url),"utf8"),
 {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
function load(readFile){
 const exports={};
 new Function("exports","require",compiled.outputText)(exports,name=>name==="node:fs/promises"?{readFile}:require(name));
 return exports;
}
const runtime={schema_version:"1.0",snapshot_id:"test-only",data_mode:"SNAPSHOT",data_quality:"RUNTIME",execution_mode:"PAPER",generated_at:"2026-01-01T00:00:00Z",system:{},overview:{data_quality:"RUNTIME"},events:[{mode:"PAPER",source_class:"RUNTIME"}]};
test("legacy snapshot rejects demo, unknown, mixed provenance and nonpaper scope",async()=>{
 for(const bad of [{...runtime,data_quality:"SYNTHETIC_DEMO"},{...runtime,data_quality:"UNKNOWN"},{...runtime,overview:{data_quality:"SYNTHETIC_DEMO"}},{...runtime,events:[{mode:"PAPER",source_class:"SYNTHETIC_DEMO"}]},{...runtime,events:[{mode:"REAL",source_class:"RUNTIME"}]},{...runtime,data_mode:"CONNECTED"},{...runtime,events:null}]){
  const v=await load(async()=>JSON.stringify(bad)).loadSnapshot();
  assert.equal(v.snapshot.data_quality,"UNAVAILABLE");assert.deepEqual(v.snapshot.events,[]);assert.equal(v.snapshot.overview.realized_pnl_cents,null);
  assert.equal(v.error,"Legacy snapshot rejected");
 }
});
test("legacy runtime-class paper archive remains readable; missing or corrupt input is sanitized",async()=>{
 const v=await load(async()=>JSON.stringify(runtime)).loadSnapshot();assert.equal(v.error,null);assert.equal(v.snapshot.data_quality,"RUNTIME");
 for(const err of [Object.assign(new Error("/private/secret/path"),{code:"ENOENT"}),new Error("/private/secret/path")]){
  const missing=await load(async()=>{throw err}).loadSnapshot();
  assert.equal(missing.snapshot.data_mode,"UNAVAILABLE");assert.ok(!JSON.stringify(missing).includes("/private/secret/path"));
 }
});
