import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { readProjection, type Reading } from "@/lib/observatory-v1";

export const dynamic = "force-dynamic";

// The v1 archive contract has no remote source. Its connected read was never configured in any
// deployment, and no v1 object exists in the projection store, so the arbitrary-destination fetch
// it used to carry has been removed rather than re-pointed: there is nothing to bind it to. This
// route now serves only the digest-paired local artifact, which keeps the archive surface and its
// evidence semantics intact while leaving no outbound request in the project outside the
// storage-bound projection adapter.
async function readSnapshot(): Promise<Reading> {
  try {
    const [bytes, digest] = await Promise.all([
      readFile("public/data/observatory-v1.json"),
      readFile("public/data/observatory-v1.sha256", "utf8"),
    ]);
    if (bytes.length > 128_000 || createHash("sha256").update(bytes).digest("hex") !== digest.trim()) {
      return { mode: "UNAVAILABLE", reason: "INVALID" };
    }
    return readProjection(JSON.parse(bytes.toString("utf8")), "SNAPSHOT", Date.now());
  } catch (error) {
    return { mode: "UNAVAILABLE", reason: (error as NodeJS.ErrnoException).code === "ENOENT" ? "MISSING" : "INVALID" };
  }
}

export async function GET() {
  const reading = await readSnapshot();
  return Response.json(reading, { headers: { "Cache-Control": "no-store" } });
}
