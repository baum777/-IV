import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { configuredProjectionBackend, MAX_PROJECTION_BYTES, readPublishedProjection, readUniteraProjection } from "@/lib/projection-store";
import { readHostedProjection, readPublic, type PublicReading } from "@/lib/public-v2";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Digest-paired static artifact. The documented alternative to the connected read, and the only
// other input this route has ever accepted. It is a local file, so it adds no network surface.
async function snapshot(): Promise<PublicReading> {
  try {
    const [bytes, digest] = await Promise.all([
      readFile("public/data/observatory-v2.json"),
      readFile("public/data/observatory-v2.sha256", "utf8"),
    ]);
    if (bytes.length > MAX_PROJECTION_BYTES || createHash("sha256").update(bytes).digest("hex") !== digest.trim()) {
      return { mode: "UNAVAILABLE", reason: "INVALID" };
    }
    return readPublic(JSON.parse(bytes.toString("utf8")), "SNAPSHOT", Date.now());
  } catch (error) {
    return { mode: "UNAVAILABLE", reason: (error as NodeJS.ErrnoException).code === "ENOENT" ? "MISSING" : "INVALID" };
  }
}

// The connected read is storage-bound: the object key and the store are fixed by the adapter, so
// this route cannot be pointed anywhere. The consumer contract is unchanged — a published
// projection is still validated, freshness-checked and classified by readHostedProjection, and a
// successful read never upgrades a lifecycle or a session state.
function observationHeaders(backend: string, result: PublicReading, sha256?: string): Headers {
  const headers = new Headers({ "Cache-Control": "no-store" });
  // Public operational evidence only; no keys, endpoints, or private paths.
  headers.set("X-IV-Projection-Backend", backend);
  const revision = process.env.VERCEL_GIT_COMMIT_SHA;
  if (revision && /^[a-f0-9]{40}$/.test(revision)) headers.set("X-IV-Deployment-Revision", revision);
  if (result.mode !== "UNAVAILABLE" && sha256 && /^[a-f0-9]{64}$/.test(sha256)) {
    headers.set("X-IV-Projection-SHA256", sha256);
  }
  return headers;
}

export async function GET() {
  // A configured store credential means the connected projection is the intended source. A failure
  // is then reported as a failure; it is never silently replaced by a historical artifact.
  const backend = configuredProjectionBackend();
  if (backend === "INVALID") {
    return Response.json({ mode: "UNAVAILABLE", reason: "INVALID" }, { headers: { "Cache-Control": "no-store" } });
  }
  if (backend !== "SNAPSHOT") {
    const read = backend === "UNITERA" ? await readUniteraProjection() : await readPublishedProjection();
    const result = read.ok
      ? readHostedProjection(read.value, Date.now())
      : { mode: "UNAVAILABLE" as const, reason: read.reason };
    if(result.mode==="UNAVAILABLE")console.warn("[iv-projection] "+result.reason);
    return Response.json(result, { headers: observationHeaders(backend, result, read.ok ? read.sha256 : undefined) });
  }
  const result = await snapshot();
  return Response.json(result, { headers: observationHeaders(backend, result) });
}
