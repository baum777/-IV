import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const root = new URL("../../public/identity/v1/", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", root), "utf8"));
const read = file => readFileSync(new URL(file, root));
const gitBlob = bytes => createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");

test("all eleven original identity families are complete and byte-identical to both recovered archives", () => {
  assert.equal(manifest.schema, "iv.identity-art.v1");
  assert.deepEqual(manifest.records.map(r => r.id), ["M01","M02","M03","M04","incision","convergence","obsidian","veil","genesis","fourth","D03"]);
  assert.equal(readdirSync(root).filter(f => f.endsWith(".svg")).length, 44);
  for (const r of manifest.records) {
    assert.equal(r.approval, "PROPOSED_CONCEPT");
    assert.deepEqual(Object.keys(r.originals), ["dark","light","transparent"]);
    for (const [mode, source] of Object.entries(r.originals)) {
      assert.equal(source.file, r.slug + "-" + mode + ".svg");
      const bytes = read(source.file);
      assert.equal(gitBlob(bytes), source.gitBlobSha, source.file);
      const text = bytes.toString("utf8");
      assert.ok(text.includes('viewBox="0 0 160 160"'), source.file);
      assert.doesNotMatch(text, /<script\b|\bon\w+\s*=|<foreignObject\b/i);
    }
    assert.equal(read(r.derived.transparentLight).toString("utf8"),
      read(r.originals.transparent.file).toString("utf8").replace('color="#f4f4f4"', 'color="#090909"'));
  }
});

test("production identity registry is bound to the recovered asset families", () => {
  const registry = readFileSync(new URL("../../lib/identity-registry.ts", import.meta.url), "utf8");
  for (const r of manifest.records) {
    assert.ok(registry.includes('assetSlug: "' + r.slug + '", tagline: "' + r.tagline + '"'), r.id);
  }
  assert.ok(registry.includes("/identity/v1/"));
  const art = readFileSync(new URL("../../components/brand/identity-art.tsx", import.meta.url), "utf8");
  assert.ok(art.includes('identityAssetPath(identity, "transparent")'));
  assert.ok(art.includes('identityAssetPath(identity, "transparent-light")'));
});
